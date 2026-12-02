import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import Database from "better-sqlite3";
import { buildSeedRows } from "@/lib/seed-data";

declare global {
  var __carbidDb: Database.Database | undefined;
  var __carbidDbPath: string | undefined;
}

type DbLocation = { dataDir: string; dbPath: string };

function cwdDataDir(): string {
  return path.join(/*turbopackIgnore: true*/ process.cwd(), "data");
}

function candidateLocations(): DbLocation[] {
  const out: DbLocation[] = [];
  const seen = new Set<string>();

  const push = (loc: DbLocation) => {
    if (seen.has(loc.dbPath)) return;
    seen.add(loc.dbPath);
    out.push(loc);
  };

  const override = process.env.CARBID_DB_PATH?.trim();
  if (override) {
    if (path.isAbsolute(override)) {
      push({ dataDir: path.dirname(override), dbPath: override });
    } else {
      const dataDir = cwdDataDir();
      push({ dataDir, dbPath: path.join(dataDir, path.basename(override)) });
    }
  }

  const dataDir = cwdDataDir();
  push({ dataDir, dbPath: path.join(dataDir, "carbid.sqlite") });

  // Publish hosts often have a read-only project tree; /tmp is writable.
  push({ dataDir: "/tmp", dbPath: "/tmp/carbid.sqlite" });
  const tmp = os.tmpdir();
  push({ dataDir: tmp, dbPath: path.join(tmp, "carbid.sqlite") });

  return out;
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
  try {
    db.exec(`PRAGMA journal_mode = WAL;`);
  } catch {
    // Some hosts disallow WAL; DELETE mode is fine for the demo.
    db.exec(`PRAGMA journal_mode = DELETE;`);
  }
  db.exec(`PRAGMA foreign_keys = ON;`);

  db.exec(`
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
      // Persona rows for bid history only — no shared/hardcoded login password.
      insertUser.run({
        id: user.id,
        name: user.name,
        email: user.email,
        password_hash: null,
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

function shouldSeedEmptyDb(db: Database.Database): boolean {
  const row = db.prepare(`SELECT COUNT(*) AS count FROM auctions`).get() as {
    count: number;
  };
  // Only seed a brand-new empty DB. Never wipe users/bids when auctions end —
  // use `pnpm db:seed` (resetAndSeedDb) for an intentional demo refresh.
  return row.count === 0;
}

function clearLegacyDemoPasswords(db: Database.Database) {
  // Older deploys may still have the former shared demo password hashes.
  // Drop login capability for seeded persona emails so that credential is unusable.
  db.prepare(
    `UPDATE users
     SET password_hash = NULL
     WHERE email LIKE '%@demo.carbid' OR email = 'demo@carbid.local'`,
  ).run();
}

function openDatabase(loc: DbLocation): Database.Database {
  fs.mkdirSync(loc.dataDir, { recursive: true });
  fs.accessSync(loc.dataDir, fs.constants.W_OK);

  const db = new Database(loc.dbPath);
  createSchema(db);

  if (shouldSeedEmptyDb(db)) {
    seedDatabase(db);
  } else {
    clearLegacyDemoPasswords(db);
  }

  return db;
}

export function getDb(): Database.Database {
  if (global.__carbidDb) {
    return global.__carbidDb;
  }

  const errors: string[] = [];
  for (const loc of candidateLocations()) {
    try {
      const db = openDatabase(loc);
      global.__carbidDb = db;
      global.__carbidDbPath = loc.dbPath;
      return db;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      errors.push(`${loc.dbPath}: ${message}`);
    }
  }

  throw new Error(
    `Could not open CarBid SQLite database. Tried: ${errors.join(" | ")}`,
  );
}

export function resetAndSeedDb(): void {
  const db = getDb();
  seedDatabase(db);
}

export function getDbPath(): string {
  if (!global.__carbidDbPath) {
    getDb();
  }
  return global.__carbidDbPath ?? path.join(cwdDataDir(), "carbid.sqlite");
}
