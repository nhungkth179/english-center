import { syncAllSheetsToGoogle } from "@/lib/sheets/sync";
import { isSheetsReady } from "@/lib/sheets/client";
import { isGoogleOAuthConfigured } from "@/lib/sheets/oauth-config";

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isGoogleOAuthConfigured()) {
    return Response.json(
      { error: "Google OAuth is not configured" },
      { status: 503 },
    );
  }

  if (!(await isSheetsReady())) {
    return Response.json(
      { error: "Google Sheets is not connected" },
      { status: 503 },
    );
  }

  try {
    const result = await syncAllSheetsToGoogle();
    return Response.json({ ok: true, ...result });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Sync failed";
    return Response.json({ error: message }, { status: 500 });
  }
}
