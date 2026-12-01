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

  const totalMinutes = Math.floor(diff / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${Math.max(minutes, 1)}m`;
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
