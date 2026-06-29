import { config } from "dotenv";

config({ path: ".env.local" });
config({ path: ".env" });

async function main() {
  const { syncAllSheetsToGoogle } = await import("../src/lib/sheets/sync");
  const { isSheetsReady } = await import("../src/lib/sheets/client");
  const { isGoogleOAuthConfigured } = await import("../src/lib/sheets/oauth-config");

  if (!isGoogleOAuthConfigured()) {
    console.error("Google OAuth is not configured in .env.local");
    process.exit(1);
  }

  if (!(await isSheetsReady())) {
    console.error("Google Sheets is not connected. Link account in Reports page first.");
    process.exit(1);
  }

  const result = await syncAllSheetsToGoogle();
  console.log("Sync completed:", result);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
