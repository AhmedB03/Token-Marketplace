import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  formatCurrency,
  formatCredits,
  getPlatformLabel,
  getPlatformColor,
  getPlatformDot,
  getDiscountPercent,
  calculatePlatformFee,
} from "@/lib/utils";
import { BuyButton } from "@/components/BuyButton";
import {
  BadgeCheck,
  CalendarClock,
  Star,
  ArrowLeft,
  ShieldCheck,
  Repeat2,
  TrendingDown,
  Clock,
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";

export default async function ListingDetailPage({ params }: { params: { id: string } }) {
  const listing = await prisma.listing.findUnique({
    where: { id: params.id },
    include: {
      seller: {
        select: {
          id: true,
          name: true,
          image: true,
          rating: true,
          totalSales: true,
          verified: true,
          createdAt: true,
        },
      },
    },
  });

  if (!listing || listing.status !== "ACTIVE") notFound();

  const discount = getDiscountPercent(listing.creditAmount, listing.askingPrice);
  const platformFee = calculatePlatformFee(listing.askingPrice);
  const totalCharge = listing.askingPrice + platformFee;
  const expiryDate = new Date(listing.expiryDate);
  const daysUntilExpiry = Math.ceil((expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const isExpiringSoon = daysUntilExpiry <= 30;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Back */}
      <Link
        href="/listings"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-300 transition-colors mb-6"
      >
        <ArrowLeft size={14} />
        Back to listings
      </Link>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Title card */}
          <div className="card p-6">
            <div className="flex items-start justify-between mb-4">
              <span className={`badge ${getPlatformColor(listing.platform)}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${getPlatformDot(listing.platform)}`} />
                {getPlatformLabel(listing.platform)}
              </span>
              {discount > 0 && (
                <span className="text-sm font-semibold text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-2.5 py-1 rounded-full">
                  {discount}% below face value
                </span>
              )}
            </div>

            <div className="flex items-baseline gap-3 mb-2">
              <span className="text-4xl font-bold text-white font-mono">
                {formatCurrency(listing.askingPrice)}
              </span>
              <span className="text-lg text-gray-500 line-through font-mono">
                {formatCredits(listing.creditAmount)}
              </span>
            </div>
            <p className="text-gray-400">
              {formatCredits(listing.creditAmount)} in {getPlatformLabel(listing.platform)} API
              credits
            </p>

            {listing.description && (
              <div className="mt-5 pt-5 border-t border-white/[0.06]">
                <h3 className="text-sm font-medium text-gray-300 mb-2">About this listing</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{listing.description}</p>
              </div>
            )}
          </div>

          {/* Details */}
          <div className="card p-6">
            <h3 className="text-sm font-medium text-gray-300 mb-4">Listing details</h3>
            <dl className="space-y-3">
              {[
                {
                  icon: TrendingDown,
                  label: "Credit amount",
                  value: `${formatCredits(listing.creditAmount)} (face value)`,
                },
                {
                  icon: CalendarClock,
                  label: "Expiry date",
                  value: format(expiryDate, "MMMM d, yyyy"),
                  extra: isExpiringSoon ? (
                    <span className="text-xs text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full">
                      {daysUntilExpiry}d remaining
                    </span>
                  ) : (
                    <span className="text-xs text-gray-600">
                      {formatDistanceToNow(expiryDate, { addSuffix: true })}
                    </span>
                  ),
                },
                {
                  icon: Repeat2,
                  label: "Transfer method",
                  value: listing.transferMethod,
                },
                {
                  icon: Clock,
                  label: "Listed",
                  value: formatDistanceToNow(new Date(listing.createdAt), { addSuffix: true }),
                },
              ].map((item) => (
                <div key={item.label} className="flex items-start gap-3">
                  <item.icon size={15} className="text-gray-500 mt-0.5 flex-shrink-0" />
                  <div className="flex-1 flex items-center justify-between gap-4">
                    <span className="text-sm text-gray-500">{item.label}</span>
                    <div className="flex items-center gap-2 text-right">
                      <span className="text-sm text-gray-300">{item.value}</span>
                      {"extra" in item && item.extra}
                    </div>
                  </div>
                </div>
              ))}
            </dl>
          </div>

          {/* Trust & escrow info */}
          <div className="card p-5 border-indigo-500/20 bg-indigo-500/5">
            <div className="flex items-start gap-3">
              <ShieldCheck size={18} className="text-indigo-400 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="text-sm font-semibold text-indigo-300 mb-1">
                  Protected by TokenFlow Escrow
                </h3>
                <p className="text-sm text-gray-400 leading-relaxed">
                  Payment is held by Stripe until the seller completes the credit transfer. If the
                  transfer doesn&apos;t happen within 48 hours, you get a full refund.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right column — buy widget + seller */}
        <div className="space-y-4">
          {/* Buy widget */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-gray-200 mb-4">Order summary</h3>
            <div className="space-y-2.5 mb-5">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Credits</span>
                <span className="text-gray-200 font-mono">{formatCurrency(listing.askingPrice)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Platform fee (5%)</span>
                <span className="text-gray-200 font-mono">{formatCurrency(platformFee)}</span>
              </div>
              <div className="border-t border-white/[0.08] pt-2.5 flex justify-between">
                <span className="text-sm font-semibold text-white">Total</span>
                <span className="text-sm font-bold text-white font-mono">
                  {formatCurrency(totalCharge)}
                </span>
              </div>
            </div>

            <BuyButton listingId={listing.id} totalAmount={totalCharge} />

            <p className="text-xs text-gray-600 text-center mt-3">
              Held in escrow · Released after transfer confirmed
            </p>
          </div>

          {/* Seller card */}
          <div className="card p-5">
            <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-4">
              Seller
            </h3>
            <div className="flex items-center gap-3 mb-4">
              {listing.seller.image ? (
                <Image
                  src={listing.seller.image}
                  alt={listing.seller.name ?? "Seller"}
                  width={40}
                  height={40}
                  className="rounded-full"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-indigo-600/60 flex items-center justify-center text-sm font-medium text-white">
                  {listing.seller.name?.[0] ?? "?"}
                </div>
              )}
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-medium text-white">{listing.seller.name}</span>
                  {listing.seller.verified && (
                    <BadgeCheck size={14} className="text-indigo-400" />
                  )}
                </div>
                <span className="text-xs text-gray-500">
                  Member since {format(new Date(listing.seller.createdAt), "MMM yyyy")}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/[0.03] rounded-lg p-3 text-center">
                <div className="flex items-center justify-center gap-1 mb-0.5">
                  <Star size={13} className="text-amber-400 fill-amber-400" />
                  <span className="text-base font-bold text-white font-mono">
                    {listing.seller.rating.toFixed(1)}
                  </span>
                </div>
                <span className="text-xs text-gray-500">Rating</span>
              </div>
              <div className="bg-white/[0.03] rounded-lg p-3 text-center">
                <div className="text-base font-bold text-white font-mono mb-0.5">
                  {listing.seller.totalSales}
                </div>
                <span className="text-xs text-gray-500">Completed sales</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
