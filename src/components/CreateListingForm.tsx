"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Platform } from "@prisma/client";
import { getPlatformLabel, getPlatformColor, getPlatformDot } from "@/lib/utils";
import { DollarSign, Info, Loader2 } from "lucide-react";

const TRANSFER_METHODS = [
  "API key transfer",
  "Organization invite",
  "Google Cloud billing transfer",
  "Direct account transfer",
  "Other (specify in description)",
];

export function CreateListingForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [platform, setPlatform] = useState<Platform>(Platform.OPENAI);
  const [creditAmount, setCreditAmount] = useState("");
  const [askingPrice, setAskingPrice] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [transferMethod, setTransferMethod] = useState(TRANSFER_METHODS[0]);
  const [description, setDescription] = useState("");

  const discount =
    creditAmount && askingPrice
      ? Math.round(((+creditAmount - +askingPrice) / +creditAmount) * 100)
      : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform,
          creditAmount: parseFloat(creditAmount),
          askingPrice: parseFloat(askingPrice),
          expiryDate,
          transferMethod,
          description: description.trim() || null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Failed to create listing.");
        return;
      }

      router.push(`/listings/${data.id}`);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Platform */}
      <div className="card p-5">
        <h2 className="text-sm font-semibold text-gray-200 mb-4">Platform</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {Object.values(Platform).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPlatform(p)}
              className={`flex flex-col items-center gap-2 p-3 rounded-lg border text-sm font-medium transition-all duration-150 ${
                platform === p
                  ? "border-indigo-500/50 bg-indigo-500/10 text-white"
                  : "border-white/[0.08] bg-white/[0.02] text-gray-400 hover:border-white/[0.15] hover:text-gray-200"
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${getPlatformDot(p)}`} />
              {getPlatformLabel(p)}
            </button>
          ))}
        </div>
      </div>

      {/* Pricing */}
      <div className="card p-5">
        <h2 className="text-sm font-semibold text-gray-200 mb-4">Credits & pricing</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1.5">
              Credit amount (face value $)
            </label>
            <div className="relative">
              <DollarSign
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
              />
              <input
                type="number"
                value={creditAmount}
                onChange={(e) => setCreditAmount(e.target.value)}
                placeholder="500"
                min={1}
                step="0.01"
                required
                className="input pl-8"
              />
            </div>
            <p className="text-xs text-gray-600 mt-1">The face value of the credits you&apos;re selling</p>
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1.5">Asking price ($)</label>
            <div className="relative">
              <DollarSign
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
              />
              <input
                type="number"
                value={askingPrice}
                onChange={(e) => setAskingPrice(e.target.value)}
                placeholder="420"
                min={1}
                step="0.01"
                required
                className="input pl-8"
              />
            </div>
            <p className="text-xs text-gray-600 mt-1">What you want to receive (before 5% fee)</p>
          </div>
        </div>

        {discount !== null && creditAmount && askingPrice && (
          <div
            className={`mt-3 flex items-center gap-2 text-sm ${discount > 0 ? "text-emerald-400" : discount < 0 ? "text-red-400" : "text-gray-400"}`}
          >
            <Info size={13} />
            {discount > 0
              ? `Buyers save ${discount}% — good for attracting buyers`
              : discount < 0
                ? "Asking price is above face value — unlikely to sell"
                : "At face value — consider offering a small discount"}
          </div>
        )}
      </div>

      {/* Transfer details */}
      <div className="card p-5">
        <h2 className="text-sm font-semibold text-gray-200 mb-4">Transfer details</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1.5">Expiry date</label>
            <input
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              min={new Date().toISOString().split("T")[0]}
              required
              className="input"
            />
            <p className="text-xs text-gray-600 mt-1">When do the credits expire on the platform?</p>
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1.5">Transfer method</label>
            <select
              value={transferMethod}
              onChange={(e) => setTransferMethod(e.target.value)}
              className="input"
              required
            >
              {TRANSFER_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1.5">
              Description{" "}
              <span className="text-gray-600 font-normal">(optional)</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide context about the credits — how they were acquired, any usage restrictions, transfer timeline, etc."
              rows={3}
              maxLength={500}
              className="input resize-none"
            />
            <p className="text-xs text-gray-600 mt-1">{description.length}/500</p>
          </div>
        </div>
      </div>

      {/* Fee note */}
      <div className="flex items-start gap-2 text-xs text-gray-500 px-1">
        <Info size={12} className="mt-0.5 flex-shrink-0 text-gray-600" />
        TokenFlow charges a 5% platform fee on completed sales, deducted from your payout.
        {askingPrice && (
          <span className="text-gray-400">
            You&apos;ll receive{" "}
            <span className="text-white font-mono">
              ${(+askingPrice * 0.95).toFixed(2)}
            </span>{" "}
            after fees.
          </span>
        )}
      </div>

      {error && (
        <div className="text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-4 py-3">
          {error}
        </div>
      )}

      <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base">
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <Loader2 size={16} className="animate-spin" />
            Creating listing…
          </span>
        ) : (
          "Publish listing"
        )}
      </button>
    </form>
  );
}
