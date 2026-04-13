import { prisma } from "@/lib/prisma";
import { ListingCard } from "@/components/ListingCard";
import { Platform, ListingStatus } from "@prisma/client";
import { getPlatformLabel } from "@/lib/utils";
import { SlidersHorizontal, Search } from "lucide-react";

interface SearchParams {
  platform?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  q?: string;
}

export default async function ListingsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const platformFilter =
    searchParams.platform && Object.values(Platform).includes(searchParams.platform as Platform)
      ? (searchParams.platform as Platform)
      : undefined;

  const minPrice = searchParams.minPrice ? parseFloat(searchParams.minPrice) : undefined;
  const maxPrice = searchParams.maxPrice ? parseFloat(searchParams.maxPrice) : undefined;

  const listings = await prisma.listing.findMany({
    where: {
      status: ListingStatus.ACTIVE,
      ...(platformFilter && { platform: platformFilter }),
      ...(minPrice !== undefined && { askingPrice: { gte: minPrice } }),
      ...(maxPrice !== undefined && { askingPrice: { lte: maxPrice } }),
    },
    include: {
      seller: {
        select: {
          id: true,
          name: true,
          image: true,
          rating: true,
          totalSales: true,
          verified: true,
        },
      },
    },
    orderBy:
      searchParams.sort === "price_asc"
        ? { askingPrice: "asc" }
        : searchParams.sort === "price_desc"
          ? { askingPrice: "desc" }
          : searchParams.sort === "expiry"
            ? { expiryDate: "asc" }
            : { createdAt: "desc" },
  });

  const platforms = Object.values(Platform);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">Browse Listings</h1>
        <p className="text-gray-400 text-sm">
          {listings.length} active listing{listings.length !== 1 ? "s" : ""} available
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar filters */}
        <aside className="lg:w-56 flex-shrink-0">
          <form>
            <div className="card p-4 space-y-5">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-300 pb-1 border-b border-white/[0.06]">
                <SlidersHorizontal size={14} />
                Filters
              </div>

              {/* Platform */}
              <div>
                <label className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2 block">
                  Platform
                </label>
                <div className="space-y-1">
                  <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer hover:text-white py-0.5">
                    <input
                      type="radio"
                      name="platform"
                      value=""
                      defaultChecked={!platformFilter}
                      className="accent-indigo-500"
                    />
                    All platforms
                  </label>
                  {platforms.map((p) => (
                    <label
                      key={p}
                      className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer hover:text-white py-0.5"
                    >
                      <input
                        type="radio"
                        name="platform"
                        value={p}
                        defaultChecked={platformFilter === p}
                        className="accent-indigo-500"
                      />
                      {getPlatformLabel(p)}
                    </label>
                  ))}
                </div>
              </div>

              {/* Price range */}
              <div>
                <label className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2 block">
                  Asking price ($)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    name="minPrice"
                    placeholder="Min"
                    defaultValue={searchParams.minPrice}
                    className="input text-sm py-1.5"
                    min={0}
                  />
                  <span className="text-gray-600 flex-shrink-0">–</span>
                  <input
                    type="number"
                    name="maxPrice"
                    placeholder="Max"
                    defaultValue={searchParams.maxPrice}
                    className="input text-sm py-1.5"
                    min={0}
                  />
                </div>
              </div>

              {/* Sort */}
              <div>
                <label className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2 block">
                  Sort by
                </label>
                <select
                  name="sort"
                  defaultValue={searchParams.sort ?? "newest"}
                  className="input text-sm py-1.5"
                >
                  <option value="newest">Newest first</option>
                  <option value="price_asc">Price: low to high</option>
                  <option value="price_desc">Price: high to low</option>
                  <option value="expiry">Expiring soon</option>
                </select>
              </div>

              <button type="submit" className="btn-primary w-full text-sm py-2">
                Apply filters
              </button>

              {(platformFilter || minPrice !== undefined || maxPrice !== undefined) && (
                <a
                  href="/listings"
                  className="block text-center text-xs text-gray-500 hover:text-gray-300 transition-colors"
                >
                  Clear filters
                </a>
              )}
            </div>
          </form>
        </aside>

        {/* Listings grid */}
        <div className="flex-1 min-w-0">
          {listings.length === 0 ? (
            <div className="card p-16 text-center">
              <Search size={32} className="text-gray-600 mx-auto mb-3" />
              <h3 className="text-gray-300 font-medium mb-1">No listings found</h3>
              <p className="text-gray-500 text-sm">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {listings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
