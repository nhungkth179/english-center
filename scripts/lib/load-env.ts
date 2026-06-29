import { config } from "dotenv";

config({ path: ".env.local" });
config({ path: ".env" });

export function requireDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL is not set (.env.local)");
    process.exit(1);
  }
  return url;
}
