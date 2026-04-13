import Link from "next/link";
import Image from "next/image";
import { Platform } from "@prisma/client";
import {
  formatCurrency,
  formatCredits,
  getPlatformLabel,
  getPlatformColor,
  getPlatformDot,
  getDiscountPercent,
} from "@/lib/utils";
import { Star, BadgeCheck, CalendarClock, ArrowUpRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface ListingCardProps {
  listing: {
    id: string;
    platform: Platform;
    creditAmount: number;
    askingPrice: number;
    expiryDate: Date | string;
    transferMethod: string;
    description?: string | null;
    createdAt: Date | string;
    seller: {
      id: string;
      name?: string | null;
      image?: string | null;
      rating: number;
      totalSales: number;
      verified: boolean;
    };
  };
}

export function ListingCard({ listing }: ListingCardProps) {
  const discount = getDiscountPercent(listing.creditAmount, listing.askingPrice);
  const expiryDate = new Date(listing.expiryDate);
  const daysUntilExpiry = Math.ceil((expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const isExpiringSoon = daysUntilExpiry <= 30;

  return (
    <Link href={`/listings/${listing.id}`} className="group block">
      <article className="card p-5 hover:border-white/[0.12] hover:bg-[#1a1a24] transition-all duration-200 h-full flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <span className={`badge ${getPlatformColor(listing.platform)}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${getPlatformDot(listing.platform)}`} />
            {getPlatformLabel(listing.platform)}
          </span>

          {discount > 0 && (
            <span className="text-xs font-semibold text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-2 py-0.5 rounded-full">
              {discount}% off
            </span>
          )}
        </div>

        {/* Credits + Price */}
        <div className="mb-4">
          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-3xl font-bold text-white font-mono">
              {formatCurrency(listing.askingPrice)}
            </span>
            {discount > 0 && (
              <span className="text-sm text-gray-500 line-through font-mono">
                {formatCredits(listing.creditAmount)}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-400">
            {formatCredits(listing.creditAmount)} in {getPlatformLabel(listing.platform)} credits
          </p>
        </div>

        {/* Description */}
        {listing.description && (
          <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-1">{listing.description}</p>
        )}

        {/* Meta */}
        <div className="flex items-center gap-3 mb-4 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <CalendarClock size={12} className={isExpiringSoon ? "text-amber-400" : ""} />
            <span className={isExpiringSoon ? "text-amber-400" : ""}>
              Expires {formatDistanceToNow(expiryDate, { addSuffix: true })}
            </span>
          </span>
          <span className="text-gray-700">·</span>
          <span>{listing.transferMethod}</span>
        </div>

        {/* Seller */}
        <div className="flex items-center justify-between pt-4 border-t border-white/[0.06]">
          <div className="flex items-center gap-2">
            {listing.seller.image ? (
              <Image
                src={listing.seller.image}
                alt={listing.seller.name ?? "Seller"}
                width={24}
                height={24}
                className="rounded-full"
              />
            ) : (
              <div className="w-6 h-6 rounded-full bg-indigo-600/60 flex items-center justify-center text-[10px] font-medium text-white">
                {listing.seller.name?.[0] ?? "?"}
              </div>
            )}
            <div className="flex items-center gap-1">
              <span className="text-xs text-gray-400">{listing.seller.name}</span>
              {listing.seller.verified && (
                <BadgeCheck size={12} className="text-indigo-400" />
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Star size={11} className="text-amber-400 fill-amber-400" />
              <span>{listing.seller.rating.toFixed(1)}</span>
              <span className="text-gray-600">({listing.seller.totalSales})</span>
            </div>
            <ArrowUpRight
              size={14}
              className="text-gray-600 group-hover:text-indigo-400 transition-colors"
            />
          </div>
        </div>
      </article>
    </Link>
  );
}
