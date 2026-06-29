/**
 * Đánh dấu migration hiện tại là đã chạy trên DB đã tồn tại (từ db:push / script cũ),
 * không thực thi lại SQL. Chỉ chạy một lần khi chuyển sang cơ chế migrate.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";
import { requireDatabaseUrl } from "./lib/load-env";

const MIGRATIONS_FOLDER = path.join(process.cwd(), "drizzle");
const MIGRATIONS_SCHEMA = "drizzle";
const MIGRATIONS_TABLE = "__drizzle_migrations";

type Journal = {
  entries: Array<{ tag: string; when: number }>;
};

async function main() {
  const connectionString = requireDatabaseUrl();
  const sql = neon(connectionString);

  const hasStudentsResult = await sql.query(
    `SELECT to_regclass('public.students') IS NOT NULL AS "exists"`,
  );
  const hasStudents = (hasStudentsResult as { exists: boolean }[])[0]?.exists;
  if (!hasStudents) {
    console.error(
      "Database trống — dùng npm run db:migrate thay vì db:baseline.",
    );
    process.exit(1);
  }

  const journalPath = path.join(MIGRATIONS_FOLDER, "meta", "_journal.json");
  const journal = JSON.parse(fs.readFileSync(journalPath, "utf-8")) as Journal;

  await sql.query(`CREATE SCHEMA IF NOT EXISTS ${MIGRATIONS_SCHEMA}`);
  await sql.query(`
    CREATE TABLE IF NOT EXISTS ${MIGRATIONS_SCHEMA}.${MIGRATIONS_TABLE} (
      id SERIAL PRIMARY KEY,
      hash text NOT NULL,
      created_at bigint
    )
  `);

  const applied = await sql.query(
    `SELECT created_at FROM ${MIGRATIONS_SCHEMA}.${MIGRATIONS_TABLE} ORDER BY created_at DESC LIMIT 1`,
  );
  const appliedRows = applied as { created_at: string | number }[];
  const lastApplied = appliedRows[0]?.created_at
    ? Number(appliedRows[0].created_at)
    : 0;

  let stamped = 0;

  for (const entry of journal.entries) {
    if (lastApplied >= entry.when) {
      continue;
    }

    const filePath = path.join(MIGRATIONS_FOLDER, `${entry.tag}.sql`);
    const contents = fs.readFileSync(filePath, "utf-8");
    const hash = crypto.createHash("sha256").update(contents).digest("hex");

    await sql.query(
      `INSERT INTO ${MIGRATIONS_SCHEMA}.${MIGRATIONS_TABLE} (hash, created_at) VALUES ($1, $2)`,
      [hash, entry.when],
    );
    stamped += 1;
    console.log(`Stamped: ${entry.tag}`);
  }

  if (stamped === 0) {
    console.log("Không có migration mới cần baseline — DB đã đồng bộ.");
  } else {
    console.log(`Đã baseline ${stamped} migration(s). Từ giờ dùng npm run db:migrate.`);
  }
}

main().catch((error) => {
  console.error("Baseline failed:", error);
  process.exit(1);
});
