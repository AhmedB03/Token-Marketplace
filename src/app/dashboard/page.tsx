import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  formatCurrency,
  formatCredits,
  getPlatformLabel,
  getPlatformColor,
  getPlatformDot,
} from "@/lib/utils";
import {
  PlusCircle,
  BadgeCheck,
  Star,
  TrendingUp,
  ShoppingBag,
  Package,
  Circle,
} from "lucide-react";
import { format } from "date-fns";
import { ListingStatus, TransactionStatus } from "@prisma/client";

const LISTING_STATUS_LABELS: Record<ListingStatus, { label: string; color: string }> = {
  ACTIVE: { label: "Active", color: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20" },
  PENDING_TRANSFER: { label: "Pending transfer", color: "text-amber-400 bg-amber-400/10 border-amber-400/20" },
  SOLD: { label: "Sold", color: "text-gray-400 bg-gray-400/10 border-gray-400/20" },
  EXPIRED: { label: "Expired", color: "text-red-400 bg-red-400/10 border-red-400/20" },
  CANCELLED: { label: "Cancelled", color: "text-gray-500 bg-gray-500/10 border-gray-500/20" },
};

const TX_STATUS_LABELS: Record<TransactionStatus, { label: string; color: string }> = {
  PENDING: { label: "Pending", color: "text-gray-400" },
  ESCROW: { label: "In escrow", color: "text-amber-400" },
  TRANSFER_INITIATED: { label: "Transfer initiated", color: "text-blue-400" },
  COMPLETED: { label: "Completed", color: "text-emerald-400" },
  DISPUTED: { label: "Disputed", color: "text-red-400" },
  REFUNDED: { label: "Refunded", color: "text-orange-400" },
  CANCELLED: { label: "Cancelled", color: "text-gray-500" },
};

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/api/auth/signin?callbackUrl=/dashboard");
  }

  const [user, myListings, myPurchases, mySales] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, name: true, image: true, rating: true, totalSales: true, verified: true },
    }),
    prisma.listing.findMany({
      where: { sellerId: session.user.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.transaction.findMany({
      where: { buyerId: session.user.id },
      include: {
        listing: { select: { platform: true, creditAmount: true } },
        seller: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.transaction.findMany({
      where: { sellerId: session.user.id },
      include: {
        listing: { select: { platform: true, creditAmount: true } },
        buyer: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const activeListings = myListings.filter((l) => l.status === "ACTIVE");
  const totalEarned = mySales
    .filter((t) => t.status === "COMPLETED")
    .reduce((sum, t) => sum + t.sellerPayout, 0);
  const totalSpent = myPurchases
    .filter((t) => t.status === "COMPLETED")
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div className="flex items-center gap-4">
          {user?.image ? (
            <Image
              src={user.image}
              alt={user.name ?? "User"}
              width={48}
              height={48}
              className="rounded-full"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-indigo-600 flex items-center justify-center text-lg font-semibold text-white">
              {user?.name?.[0] ?? "U"}
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-white">{user?.name}</h1>
              {user?.verified && <BadgeCheck size={16} className="text-indigo-400" />}
            </div>
            <div className="flex items-center gap-1 text-sm text-gray-500">
              <Star size={12} className="text-amber-400 fill-amber-400" />
              <span>{user?.rating.toFixed(1)}</span>
              <span>·</span>
              <span>{user?.totalSales} completed sales</span>
            </div>
          </div>
        </div>

        <Link href="/listings/new" className="btn-primary flex items-center gap-2 text-sm">
          <PlusCircle size={15} />
          New listing
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { icon: Package, label: "Active listings", value: activeListings.length.toString() },
          { icon: TrendingUp, label: "Total earned", value: formatCurrency(totalEarned) },
          { icon: ShoppingBag, label: "Total spent", value: formatCurrency(totalSpent) },
          { icon: Star, label: "Avg. rating", value: user?.rating.toFixed(1) ?? "—" },
        ].map((stat) => (
          <div key={stat.label} className="card p-4">
            <stat.icon size={16} className="text-gray-500 mb-2" />
            <div className="text-xl font-bold text-white font-mono">{stat.value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* My Listings */}
        <div>
          <h2 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
            <Package size={14} />
            My listings
            <span className="text-gray-600 font-normal">({myListings.length})</span>
          </h2>

          {myListings.length === 0 ? (
            <div className="card p-8 text-center">
              <p className="text-gray-500 text-sm mb-3">No listings yet</p>
              <Link href="/listings/new" className="btn-primary text-sm inline-flex items-center gap-2">
                <PlusCircle size={14} />
                Create your first listing
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {myListings.map((listing) => {
                const status = LISTING_STATUS_LABELS[listing.status];
                return (
                  <Link
                    key={listing.id}
                    href={`/listings/${listing.id}`}
                    className="card p-4 flex items-center justify-between hover:border-white/[0.1] transition-colors group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`badge ${getPlatformColor(listing.platform)} flex-shrink-0`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${getPlatformDot(listing.platform)}`} />
                        {getPlatformLabel(listing.platform)}
                      </span>
                      <div className="min-w-0">
                        <span className="text-sm text-gray-200 font-mono">
                          {formatCredits(listing.creditAmount)} credits
                        </span>
                        <div className="text-xs text-gray-500">
                          Listed {format(new Date(listing.createdAt), "MMM d")}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="text-sm font-mono text-white">
                        {formatCurrency(listing.askingPrice)}
                      </span>
                      <span className={`badge ${status.color} text-xs`}>
                        <Circle size={6} className="fill-current" />
                        {status.label}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Purchases & Payouts */}
        <div className="space-y-8">
          {/* Purchases */}
          <div>
            <h2 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
              <ShoppingBag size={14} />
              My purchases
              <span className="text-gray-600 font-normal">({myPurchases.length})</span>
            </h2>

            {myPurchases.length === 0 ? (
              <div className="card p-8 text-center">
                <p className="text-gray-500 text-sm mb-3">No purchases yet</p>
                <Link href="/listings" className="btn-secondary text-sm">
                  Browse listings
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {myPurchases.map((tx) => {
                  const status = TX_STATUS_LABELS[tx.status];
                  return (
                    <div key={tx.id} className="card p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className={`badge ${getPlatformColor(tx.listing.platform)} flex-shrink-0`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${getPlatformDot(tx.listing.platform)}`} />
                          {getPlatformLabel(tx.listing.platform)}
                        </span>
                        <div>
                          <span className="text-sm text-gray-200 font-mono">
                            {formatCredits(tx.listing.creditAmount)} credits
                          </span>
                          <div className="text-xs text-gray-500">
                            from {tx.seller.name} · {format(new Date(tx.createdAt), "MMM d")}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0 text-right">
                        <span className="text-sm font-mono text-white">
                          {formatCurrency(tx.amount)}
                        </span>
                        <span className={`text-xs ${status.color}`}>{status.label}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Payouts */}
          <div>
            <h2 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
              <TrendingUp size={14} />
              Sales & payouts
              <span className="text-gray-600 font-normal">({mySales.length})</span>
            </h2>

            {mySales.length === 0 ? (
              <div className="card p-6 text-center">
                <p className="text-gray-500 text-sm">No sales yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {mySales.map((tx) => {
                  const status = TX_STATUS_LABELS[tx.status];
                  return (
                    <div key={tx.id} className="card p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className={`badge ${getPlatformColor(tx.listing.platform)} flex-shrink-0`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${getPlatformDot(tx.listing.platform)}`} />
                          {getPlatformLabel(tx.listing.platform)}
                        </span>
                        <div>
                          <span className="text-sm text-gray-200 font-mono">
                            {formatCredits(tx.listing.creditAmount)} credits
                          </span>
                          <div className="text-xs text-gray-500">
                            to {tx.buyer.name} · {format(new Date(tx.createdAt), "MMM d")}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0 text-right">
                        <div>
                          <div className="text-sm font-mono text-white">
                            {formatCurrency(tx.sellerPayout)}
                          </div>
                          <div className="text-xs text-gray-600">after 5% fee</div>
                        </div>
                        <span className={`text-xs ${status.color}`}>{status.label}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
