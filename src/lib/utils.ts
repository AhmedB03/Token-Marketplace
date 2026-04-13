import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { Platform } from "@prisma/client";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCredits(amount: number): string {
  if (amount >= 1000) {
    return `$${(amount / 1000).toFixed(1)}k`;
  }
  return `$${amount}`;
}

export function getPlatformLabel(platform: Platform): string {
  const labels: Record<Platform, string> = {
    OPENAI: "OpenAI",
    ANTHROPIC: "Anthropic",
    GEMINI: "Gemini",
    OTHER: "Other",
  };
  return labels[platform];
}

export function getPlatformColor(platform: Platform): string {
  const colors: Record<Platform, string> = {
    OPENAI: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
    ANTHROPIC: "text-amber-400 bg-amber-400/10 border-amber-400/20",
    GEMINI: "text-blue-400 bg-blue-400/10 border-blue-400/20",
    OTHER: "text-violet-400 bg-violet-400/10 border-violet-400/20",
  };
  return colors[platform];
}

export function getPlatformDot(platform: Platform): string {
  const dots: Record<Platform, string> = {
    OPENAI: "bg-emerald-400",
    ANTHROPIC: "bg-amber-400",
    GEMINI: "bg-blue-400",
    OTHER: "bg-violet-400",
  };
  return dots[platform];
}

export function getDiscountPercent(creditAmount: number, askingPrice: number): number {
  const discount = ((creditAmount - askingPrice) / creditAmount) * 100;
  return Math.round(discount);
}

export function calculatePlatformFee(amount: number): number {
  const feePercent = Number(process.env.PLATFORM_FEE_PERCENT ?? 5);
  return Math.round(amount * (feePercent / 100) * 100) / 100;
}
