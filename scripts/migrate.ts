import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { migrate } from "drizzle-orm/neon-http/migrator";
import { requireDatabaseUrl } from "./lib/load-env";

const MIGRATIONS_FOLDER = path.join(process.cwd(), "drizzle");

async function main() {
  const connectionString = requireDatabaseUrl();
  const sql = neon(connectionString);
  const db = drizzle(sql);

  console.log("Applying pending migrations from drizzle/ …");
  await migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
  console.log("Done.");
}

main().catch((error) => {
  console.error("Migration failed:", error);
  process.exit(1);
});
