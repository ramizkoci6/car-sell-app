"use server";

import { revalidatePath } from "next/cache";
import { placeBid } from "@/lib/bids";

export type BidActionState =
  | { status: "idle" }
  | { status: "success"; amount: number; outbid: boolean }
  | { status: "error"; error: string; minBid?: number };

export async function placeBidAction(
  _prev: BidActionState,
  formData: FormData,
): Promise<BidActionState> {
  const auctionId = String(formData.get("auctionId") ?? "");
  const amount = Number(formData.get("amount"));
  const bidderName = String(formData.get("bidderName") ?? "");
  const bidderEmail = String(formData.get("bidderEmail") ?? "");

  const result = await placeBid({
    auctionId,
    amount,
    bidderName,
    bidderEmail,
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

  return {
    status: "success",
    amount: result.bid.amount,
    outbid: result.outbid,
  };
}
