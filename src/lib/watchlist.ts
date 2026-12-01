import { connection } from "next/server";
import { getDb } from "@/lib/db";
import type { Auction } from "@/lib/types";
import { listAuctions } from "@/lib/auctions";

async function readyDb() {
  await connection();
  return getDb();
}

export async function isWatching(
  userId: string,
  auctionId: string,
): Promise<boolean> {
  const db = await readyDb();
  const row = db
    .prepare(
      `SELECT 1 AS ok FROM watches WHERE user_id = ? AND auction_id = ?`,
    )
    .get(userId, auctionId) as { ok: number } | undefined;
  return Boolean(row);
}

export async function listWatchedAuctionIds(userId: string): Promise<string[]> {
  const db = await readyDb();
  const rows = db
    .prepare(
      `SELECT auction_id FROM watches WHERE user_id = ? ORDER BY created_at DESC`,
    )
    .all(userId) as Array<{ auction_id: string }>;
  return rows.map((row) => row.auction_id);
}

export async function listWatchedAuctions(userId: string): Promise<Auction[]> {
  const ids = await listWatchedAuctionIds(userId);
  if (ids.length === 0) return [];

  const auctions = await listAuctions({ sort: "ending" });
  const byId = new Map(auctions.map((auction) => [auction.id, auction]));
  return ids
    .map((id) => byId.get(id))
    .filter((auction): auction is Auction => Boolean(auction));
}

export type WatchToggleResult =
  | { ok: true; watching: boolean }
  | { ok: false; error: string };

export async function toggleWatch(
  userId: string,
  auctionId: string,
): Promise<WatchToggleResult> {
  const db = await readyDb();

  const auction = db
    .prepare(`SELECT id FROM auctions WHERE id = ?`)
    .get(auctionId) as { id: string } | undefined;
  if (!auction) {
    return { ok: false, error: "Auction not found." };
  }

  const existing = db
    .prepare(
      `SELECT 1 AS ok FROM watches WHERE user_id = ? AND auction_id = ?`,
    )
    .get(userId, auctionId) as { ok: number } | undefined;

  if (existing) {
    db.prepare(
      `DELETE FROM watches WHERE user_id = ? AND auction_id = ?`,
    ).run(userId, auctionId);
    return { ok: true, watching: false };
  }

  db.prepare(
    `INSERT INTO watches (user_id, auction_id, created_at) VALUES (?, ?, ?)`,
  ).run(userId, auctionId, new Date().toISOString());

  return { ok: true, watching: true };
}
