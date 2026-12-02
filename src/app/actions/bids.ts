"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { placeBid } from "@/lib/bids";
import { limitClient } from "@/lib/rate-limit";

export type BidActionState =
  | { status: "idle" }
  | { status: "success"; amount: number; outbid: boolean }
  | { status: "error"; error: string; minBid?: number };

export async function placeBidAction(
  _prev: BidActionState,
  formData: FormData,
): Promise<BidActionState> {
  const user = await getCurrentUser();
  if (!user) {
    return { status: "error", error: "Sign in to place a bid." };
  }

  const limited = await limitClient("bids:action", 30, 60_000, user.id);
  if (!limited.ok) {
    return {
      status: "error",
      error: `Too many bid attempts. Try again in ${limited.retryAfterSec}s.`,
    };
  }

  const auctionId = String(formData.get("auctionId") ?? "");
  const amount = Number(formData.get("amount"));

  const result = await placeBid({
    auctionId,
    amount,
    bidderName: user.name,
    bidderEmail: user.email,
  });

  if (!result.ok) {
    return {
      status: "error",
      error: result.error,
      minBid: result.minBid,
    };
  }

  revalidatePath("/");
  revalidatePath(`/auctions/${auctionId}`);
  revalidatePath("/watching");

  return {
    status: "success",
    amount: result.bid.amount,
    outbid: result.outbid,
  };
}
