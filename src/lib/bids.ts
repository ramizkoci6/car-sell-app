import { randomUUID } from "node:crypto";
import { getDb } from "@/lib/db";
import { getAuction } from "@/lib/auctions";
import { minNextBid } from "@/lib/format";
import type { PlaceBidInput, PlaceBidResult } from "@/lib/types";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function placeBid(input: PlaceBidInput): Promise<PlaceBidResult> {
  const bidderName = input.bidderName.trim();
  const bidderEmail = normalizeEmail(input.bidderEmail);
  const amount = Math.round(Number(input.amount));

  if (!bidderName || bidderName.length < 2) {
    return { ok: false, error: "Sign in to place a bid." };
  }

  if (!bidderEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(bidderEmail)) {
    return { ok: false, error: "Sign in to place a bid." };
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, error: "Enter a valid bid amount." };
  }

  const auction = await getAuction(input.auctionId);
  if (!auction) {
    return { ok: false, error: "Auction not found." };
  }

  if (auction.status === "ended" || Date.parse(auction.endsAt) <= Date.now()) {
    return { ok: false, error: "This auction has ended." };
  }

  const required = minNextBid(auction);
  if (amount < required) {
    return {
      ok: false,
      error: `Bid must be at least ${required} (€${auction.minIncrement} increment).`,
      minBid: required,
      currentBid: auction.currentBid,
    };
  }

  const db = getDb();
  const high = db
    .prepare(
      `SELECT bidder_email FROM bids WHERE auction_id = ? ORDER BY amount DESC LIMIT 1`,
    )
    .get(auction.id) as { bidder_email: string } | undefined;

  const outbid = Boolean(
    high && normalizeEmail(high.bidder_email) !== bidderEmail,
  );

  const bidId = randomUUID();
  const createdAt = new Date().toISOString();

  const tx = db.transaction(() => {
    // Re-check inside the transaction against the latest current bid.
    const fresh = db
      .prepare(
        `SELECT current_bid, min_increment, ends_at, status FROM auctions WHERE id = ?`,
      )
      .get(auction.id) as
      | {
          current_bid: number;
          min_increment: number;
          ends_at: string;
          status: string;
        }
      | undefined;

    if (!fresh) {
      throw new Error("Auction disappeared during bid.");
    }

    if (fresh.status === "ended" || Date.parse(fresh.ends_at) <= Date.now()) {
      throw new Error("ENDED");
    }

    const liveMin = fresh.current_bid + fresh.min_increment;
    if (amount < liveMin) {
      const err = new Error("LOW");
      (err as Error & { minBid: number; currentBid: number }).minBid = liveMin;
      (err as Error & { minBid: number; currentBid: number }).currentBid =
        fresh.current_bid;
      throw err;
    }

    db.prepare(
      `INSERT INTO bids (id, auction_id, bidder_name, bidder_email, amount, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(bidId, auction.id, bidderName, bidderEmail, amount, createdAt);

    db.prepare(`UPDATE auctions SET current_bid = ? WHERE id = ?`).run(
      amount,
      auction.id,
    );

    // Keep the signed-in user's display name in sync; never wipe password_hash.
    const existing = db
      .prepare(`SELECT id FROM users WHERE email = ?`)
      .get(bidderEmail) as { id: string } | undefined;
    if (!existing) {
      db.prepare(
        `INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, NULL, 'buyer')`,
      ).run(randomUUID(), bidderName, bidderEmail);
    } else {
      db.prepare(`UPDATE users SET name = ? WHERE email = ?`).run(
        bidderName,
        bidderEmail,
      );
    }
  });

  try {
    tx();
  } catch (error) {
    const message = error instanceof Error ? error.message : "Bid failed.";
    if (message === "ENDED") {
      return { ok: false, error: "This auction has ended." };
    }
    if (message === "LOW") {
      const typed = error as Error & { minBid?: number; currentBid?: number };
      return {
        ok: false,
        error: `Bid must be at least ${typed.minBid}.`,
        minBid: typed.minBid,
        currentBid: typed.currentBid,
      };
    }
    return { ok: false, error: message };
  }

  const updated = await getAuction(auction.id);
  if (!updated) {
    return { ok: false, error: "Auction not found after bid." };
  }

  return {
    ok: true,
    outbid,
    auction: updated,
    bid: {
      id: bidId,
      auctionId: auction.id,
      bidderName,
      bidderEmail,
      amount,
      createdAt,
    },
  };
}
