"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { toggleWatch } from "@/lib/watchlist";

export type WatchActionState =
  | { status: "idle" }
  | { status: "success"; watching: boolean }
  | { status: "error"; error: string };

export async function toggleWatchAction(
  _prev: WatchActionState,
  formData: FormData,
): Promise<WatchActionState> {
  const user = await getCurrentUser();
  if (!user) {
    return { status: "error", error: "Sign in to watch auctions." };
  }

  const auctionId = String(formData.get("auctionId") ?? "");
  if (!auctionId) {
    return { status: "error", error: "Missing auction." };
  }

  const result = await toggleWatch(user.id, auctionId);
  if (!result.ok) {
    return { status: "error", error: result.error };
  }

  revalidatePath("/");
  revalidatePath("/watching");
  revalidatePath(`/auctions/${auctionId}`);

  return { status: "success", watching: result.watching };
}
