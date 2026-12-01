import { CURRENCY, MIN_INCREMENT } from "@/lib/seed-data";
import type { Auction } from "@/lib/types";

export function formatBid(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: CURRENCY,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatMileage(miles: number): string {
  return `${new Intl.NumberFormat("en-US").format(miles)} mi`;
}

export function formatTimeLeft(endsAt: string, now = Date.now()): string {
  const diff = Date.parse(endsAt) - now;
  if (diff <= 0) return "Ended";

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
  return `${seconds}s`;
}

export type UrgencyLevel = "ended" | "critical" | "soon" | "calm";

const ONE_HOUR_MS = 60 * 60 * 1000;
const SIX_HOURS_MS = 6 * ONE_HOUR_MS;

export function getUrgencyLevel(
  endsAt: string,
  status?: "active" | "ended",
  now = Date.now(),
): UrgencyLevel {
  if (status === "ended" || Date.parse(endsAt) <= now) return "ended";
  const remaining = Date.parse(endsAt) - now;
  if (remaining < ONE_HOUR_MS) return "critical";
  if (remaining < SIX_HOURS_MS) return "soon";
  return "calm";
}

export function minNextBid(
  auction: Pick<Auction, "currentBid" | "minIncrement">,
): number {
  return auction.currentBid + (auction.minIncrement || MIN_INCREMENT);
}

export function titleFor(
  auction: Pick<Auction, "year" | "make" | "model">,
): string {
  return `${auction.year} ${auction.make} ${auction.model}`;
}
