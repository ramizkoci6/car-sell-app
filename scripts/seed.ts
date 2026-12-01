import { resetAndSeedDb, getDbPath } from "../src/lib/db";

resetAndSeedDb();
console.log(`Seeded SQLite database at ${getDbPath()}`);
