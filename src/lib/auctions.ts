import { connection } from "next/server";
import { getDb } from "@/lib/db";
import type { Auction, AuctionFilters, Bid } from "@/lib/types";

export {
  formatBid,
  formatMileage,
  formatTimeLeft,
  minNextBid,
  titleFor,
} from "@/lib/format";

type AuctionRow = {
  id: string;
  year: number;
  make: string;
  model: string;
  mileage: number;
  transmission: string;
  location: string;
  description: string;
  images_json: string;
  starting_bid: number;
  current_bid: number;
  min_increment: number;
  ends_at: string;
  status: string;
  created_at: string;
};

type BidRow = {
  id: string;
  auction_id: string;
  bidder_name: string;
  bidder_email: string;
  amount: number;
  created_at: string;
};

function mapAuction(row: AuctionRow): Auction {
  const now = Date.now();
  const endsAtMs = Date.parse(row.ends_at);
  const status = endsAtMs <= now ? "ended" : "active";

  return {
    id: row.id,
    year: row.year,
    make: row.make,
    model: row.model,
    mileage: row.mileage,
    transmission: row.transmission,
    location: row.location,
    description: row.description,
    images: JSON.parse(row.images_json) as string[],
    startingBid: row.starting_bid,
    currentBid: row.current_bid,
    minIncrement: row.min_increment,
    endsAt: row.ends_at,
    status,
    createdAt: row.created_at,
  };
}

function mapBid(row: BidRow): Bid {
  return {
    id: row.id,
    auctionId: row.auction_id,
    bidderName: row.bidder_name,
    bidderEmail: row.bidder_email,
    amount: row.amount,
    createdAt: row.created_at,
  };
}

async function readyDb() {
  await connection();
  return getDb();
}

export async function listAuctions(filters: AuctionFilters = {}): Promise<Auction[]> {
  const db = await readyDb();
  const clauses: string[] = [];
  const params: Record<string, string | number> = {};

  if (filters.q?.trim()) {
    clauses.push(
      `(make LIKE @q OR model LIKE @q OR location LIKE @q OR CAST(year AS TEXT) LIKE @q)`,
    );
    params.q = `%${filters.q.trim()}%`;
  }

  if (filters.make && filters.make !== "all") {
    clauses.push(`make = @make`);
    params.make = filters.make;
  }

  if (typeof filters.yearMin === "number" && !Number.isNaN(filters.yearMin)) {
    clauses.push(`year >= @yearMin`);
    params.yearMin = filters.yearMin;
  }

  if (typeof filters.yearMax === "number" && !Number.isNaN(filters.yearMax)) {
    clauses.push(`year <= @yearMax`);
    params.yearMax = filters.yearMax;
  }

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";

  let orderBy = `ORDER BY ends_at ASC`;
  if (filters.sort === "newest") orderBy = `ORDER BY created_at DESC`;
  if (filters.sort === "highest") orderBy = `ORDER BY current_bid DESC`;

  const rows = db
    .prepare(`SELECT * FROM auctions ${where} ${orderBy}`)
    .all(params) as AuctionRow[];

  return rows.map(mapAuction);
}

export async function listMakes(): Promise<string[]> {
  const db = await readyDb();
  const rows = db
    .prepare(`SELECT DISTINCT make FROM auctions ORDER BY make ASC`)
    .all() as Array<{ make: string }>;
  return rows.map((row) => row.make);
}

export async function getAuction(id: string): Promise<Auction | undefined> {
  const db = await readyDb();
  const row = db.prepare(`SELECT * FROM auctions WHERE id = ?`).get(id) as
    | AuctionRow
    | undefined;
  return row ? mapAuction(row) : undefined;
}

export async function listAuctionIds(): Promise<string[]> {
  const db = getDb();
  const rows = db.prepare(`SELECT id FROM auctions`).all() as Array<{ id: string }>;
  return rows.map((row) => row.id);
}

export async function listBids(auctionId: string): Promise<Bid[]> {
  const db = await readyDb();
  const rows = db
    .prepare(
      `SELECT * FROM bids WHERE auction_id = ? ORDER BY amount DESC, created_at DESC`,
    )
    .all(auctionId) as BidRow[];
  return rows.map(mapBid);
}

export async function getHighBid(auctionId: string): Promise<Bid | undefined> {
  const bids = await listBids(auctionId);
  return bids[0];
}
