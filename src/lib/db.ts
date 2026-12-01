import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { hashPassword } from "@/lib/password";
import { buildSeedRows, DEMO_PASSWORD } from "@/lib/seed-data";

function resolveDbPath(): { dataDir: string; dbPath: string } {
  const override = process.env.CARBID_DB_PATH?.trim();
  if (override) {
    // Absolute override (e.g. /tmp/carbid.sqlite for publish hosts).
    if (path.isAbsolute(override)) {
      return { dataDir: path.dirname(override), dbPath: override };
    }
    // Relative paths stay under cwd/data to keep Turbopack tracing scoped.
    const dataDir = path.join(/*turbopackIgnore: true*/ process.cwd(), "data");
    const dbPath = path.join(dataDir, path.basename(override));
    return { dataDir, dbPath };
  }

  const dataDir = path.join(/*turbopackIgnore: true*/ process.cwd(), "data");
  return { dataDir, dbPath: path.join(dataDir, "carbid.sqlite") };
}

const { dataDir: DATA_DIR, dbPath: DB_PATH } = resolveDbPath();

declare global {
  var __carbidDb: Database.Database | undefined;
}

function tableColumns(db: Database.Database, table: string): Set<string> {
  const rows = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{
    name: string;
  }>;
  return new Set(rows.map((row) => row.name));
}

function migrateSchema(db: Database.Database) {
  const userCols = tableColumns(db, "users");
  if (!userCols.has("password_hash")) {
    db.exec(`ALTER TABLE users ADD COLUMN password_hash TEXT`);
  }
  if (!userCols.has("role")) {
    db.exec(
      `ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'buyer'`,
    );
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS watches (
      user_id TEXT NOT NULL,
      auction_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (user_id, auction_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (auction_id) REFERENCES auctions(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_watches_user ON watches(user_id, created_at DESC);
  `);
}

function createSchema(db: Database.Database) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT,
      role TEXT NOT NULL DEFAULT 'buyer'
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

  migrateSchema(db);
}

function seedDatabase(db: Database.Database) {
  const { auctions, bids, users } = buildSeedRows();
  const passwordHash = hashPassword(DEMO_PASSWORD);

  const insertUser = db.prepare(
    `INSERT INTO users (id, name, email, password_hash, role)
     VALUES (@id, @name, @email, @password_hash, @role)`,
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
    db.exec(`DELETE FROM watches; DELETE FROM bids; DELETE FROM auctions; DELETE FROM users;`);

    for (const user of users) {
      insertUser.run({
        id: user.id,
        name: user.name,
        email: user.email,
        password_hash: passwordHash,
        role: "buyer",
      });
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

function ensureDemoPasswords(db: Database.Database) {
  const missing = db
    .prepare(
      `SELECT COUNT(*) AS count FROM users WHERE email LIKE '%@demo.carbid' OR email = 'demo@carbid.local'`,
    )
    .get() as { count: number };

  if (missing.count === 0) return;

  const withoutHash = db
    .prepare(
      `SELECT COUNT(*) AS count FROM users
       WHERE (email LIKE '%@demo.carbid' OR email = 'demo@carbid.local')
         AND (password_hash IS NULL OR password_hash = '')`,
    )
    .get() as { count: number };

  if (withoutHash.count === 0) return;

  const passwordHash = hashPassword(DEMO_PASSWORD);
  db.prepare(
    `UPDATE users
     SET password_hash = ?, role = COALESCE(NULLIF(role, ''), 'buyer')
     WHERE (email LIKE '%@demo.carbid' OR email = 'demo@carbid.local')
       AND (password_hash IS NULL OR password_hash = '')`,
  ).run(passwordHash);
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
  } else {
    ensureDemoPasswords(db);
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
