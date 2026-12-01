import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { buildSeedRows } from "@/lib/seed-data";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "carbid.sqlite");

declare global {
  var __carbidDb: Database.Database | undefined;
}

function createSchema(db: Database.Database) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS auctions (
      id TEXT PRIMARY KEY,
      year INTEGER NOT NULL,
      make TEXT NOT NULL,
      model TEXT NOT NULL,
      mileage INTEGER NOT NULL,
      transmission TEXT NOT NULL,
      location TEXT NOT NULL,
      description TEXT NOT NULL,
      images_json TEXT NOT NULL,
      starting_bid INTEGER NOT NULL,
      current_bid INTEGER NOT NULL,
      min_increment INTEGER NOT NULL,
      ends_at TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bids (
      id TEXT PRIMARY KEY,
      auction_id TEXT NOT NULL,
      bidder_name TEXT NOT NULL,
      bidder_email TEXT NOT NULL,
      amount INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (auction_id) REFERENCES auctions(id)
    );

    CREATE INDEX IF NOT EXISTS idx_bids_auction ON bids(auction_id, amount DESC);
    CREATE INDEX IF NOT EXISTS idx_auctions_make ON auctions(make);
    CREATE INDEX IF NOT EXISTS idx_auctions_ends ON auctions(ends_at);
  `);
}

function seedDatabase(db: Database.Database) {
  const { auctions, bids, users } = buildSeedRows();

  const insertUser = db.prepare(
    `INSERT INTO users (id, name, email) VALUES (@id, @name, @email)`,
  );
  const insertAuction = db.prepare(`
    INSERT INTO auctions (
      id, year, make, model, mileage, transmission, location, description,
      images_json, starting_bid, current_bid, min_increment, ends_at, status, created_at
    ) VALUES (
      @id, @year, @make, @model, @mileage, @transmission, @location, @description,
      @images_json, @starting_bid, @current_bid, @min_increment, @ends_at, @status, @created_at
    )
  `);
  const insertBid = db.prepare(`
    INSERT INTO bids (id, auction_id, bidder_name, bidder_email, amount, created_at)
    VALUES (@id, @auction_id, @bidder_name, @bidder_email, @amount, @created_at)
  `);

  const tx = db.transaction(() => {
    db.exec(`DELETE FROM bids; DELETE FROM auctions; DELETE FROM users;`);

    for (const user of users) {
      insertUser.run(user);
    }

    for (const auction of auctions) {
      insertAuction.run({
        id: auction.id,
        year: auction.year,
        make: auction.make,
        model: auction.model,
        mileage: auction.mileage,
        transmission: auction.transmission,
        location: auction.location,
        description: auction.description,
        images_json: JSON.stringify(auction.images),
        starting_bid: auction.startingBid,
        current_bid: auction.currentBid,
        min_increment: auction.minIncrement,
        ends_at: auction.endsAt,
        status: auction.status,
        created_at: auction.createdAt,
      });
    }

    for (const bid of bids) {
      insertBid.run({
        id: bid.id,
        auction_id: bid.auctionId,
        bidder_name: bid.bidderName,
        bidder_email: bid.bidderEmail,
        amount: bid.amount,
        created_at: bid.createdAt,
      });
    }
  });

  tx();
}

function shouldReseed(db: Database.Database): boolean {
  const row = db.prepare(`SELECT COUNT(*) AS count FROM auctions`).get() as {
    count: number;
  };
  if (row.count === 0) return true;

  const active = db
    .prepare(
      `SELECT COUNT(*) AS count FROM auctions WHERE ends_at > datetime('now')`,
    )
    .get() as { count: number };

  // Keep the demo loop usable: if everything has ended, refresh seed times.
  return active.count === 0;
}

export function getDb(): Database.Database {
  if (global.__carbidDb) {
    return global.__carbidDb;
  }

  fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new Database(DB_PATH);
  createSchema(db);

  if (shouldReseed(db)) {
    seedDatabase(db);
  }

  global.__carbidDb = db;
  return db;
}

export function resetAndSeedDb(): void {
  const db = getDb();
  seedDatabase(db);
}

export function getDbPath(): string {
  return DB_PATH;
}
