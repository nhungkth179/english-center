import { eq } from "drizzle-orm";
import type { Credentials } from "google-auth-library";
import { google } from "googleapis";
import { getDb } from "@/lib/db";
import { googleSheetsConnections } from "@/lib/db/schema";
import { createOAuth2Client } from "@/lib/sheets/oauth";

const CONNECTION_ID = 1;

export type SheetsConnection = typeof googleSheetsConnections.$inferSelect;

export async function getSheetsConnection() {
  const db = getDb();
  const [row] = await db
    .select()
    .from(googleSheetsConnections)
    .where(eq(googleSheetsConnections.id, CONNECTION_ID))
    .limit(1);
  return row ?? null;
}

export async function isSheetsReady() {
  const connection = await getSheetsConnection();
  return Boolean(connection?.refreshToken && connection.spreadsheetId);
}

export async function saveOAuthTokens(input: {
  googleEmail?: string | null;
  accessToken?: string | null;
  refreshToken?: string | null;
  accessTokenExpiresAt?: Date | null;
}) {
  const db = getDb();
  const existing = await getSheetsConnection();
  const now = new Date();

  if (existing) {
    await db
      .update(googleSheetsConnections)
      .set({
        googleEmail: input.googleEmail ?? existing.googleEmail,
        accessToken: input.accessToken ?? existing.accessToken,
        refreshToken: input.refreshToken ?? existing.refreshToken,
        accessTokenExpiresAt:
          input.accessTokenExpiresAt ?? existing.accessTokenExpiresAt,
        connectedAt: existing.connectedAt ?? now,
        updatedAt: now,
      })
      .where(eq(googleSheetsConnections.id, CONNECTION_ID));
    return;
  }

  await db.insert(googleSheetsConnections).values({
    id: CONNECTION_ID,
    googleEmail: input.googleEmail ?? null,
    accessToken: input.accessToken ?? null,
    refreshToken: input.refreshToken ?? null,
    accessTokenExpiresAt: input.accessTokenExpiresAt ?? null,
    connectedAt: now,
    updatedAt: now,
  });
}

export async function saveSpreadsheetId(spreadsheetId: string) {
  const db = getDb();
  const existing = await getSheetsConnection();
  const now = new Date();

  if (existing) {
    await db
      .update(googleSheetsConnections)
      .set({ spreadsheetId, updatedAt: now })
      .where(eq(googleSheetsConnections.id, CONNECTION_ID));
    return;
  }

  await db.insert(googleSheetsConnections).values({
    id: CONNECTION_ID,
    spreadsheetId,
    updatedAt: now,
  });
}

export async function clearSheetsConnection() {
  const db = getDb();
  await db
    .delete(googleSheetsConnections)
    .where(eq(googleSheetsConnections.id, CONNECTION_ID));
}

function credentialsFromConnection(connection: SheetsConnection): Credentials {
  return {
    access_token: connection.accessToken ?? undefined,
    refresh_token: connection.refreshToken ?? undefined,
    expiry_date: connection.accessTokenExpiresAt?.getTime(),
  };
}

async function persistCredentials(credentials: Credentials) {
  await saveOAuthTokens({
    accessToken: credentials.access_token ?? null,
    refreshToken: credentials.refresh_token ?? null,
    accessTokenExpiresAt: credentials.expiry_date
      ? new Date(credentials.expiry_date)
      : null,
  });
}

export async function getAuthenticatedOAuth2Client() {
  const connection = await getSheetsConnection();
  if (!connection?.refreshToken) {
    throw new Error("Chưa liên kết tài khoản Google Sheets");
  }

  const oauth2 = createOAuth2Client();
  oauth2.setCredentials(credentialsFromConnection(connection));

  oauth2.on("tokens", (tokens) => {
    void persistCredentials({
      ...credentialsFromConnection(connection),
      access_token: tokens.access_token ?? connection.accessToken ?? undefined,
      refresh_token: tokens.refresh_token ?? connection.refreshToken ?? undefined,
      expiry_date: tokens.expiry_date,
    });
  });

  const expiresAt = connection.accessTokenExpiresAt?.getTime() ?? 0;
  const shouldRefresh =
    !connection.accessToken || expiresAt <= Date.now() + 60_000;

  if (shouldRefresh) {
    const { credentials } = await oauth2.refreshAccessToken();
    oauth2.setCredentials(credentials);
    await persistCredentials(credentials);
  }

  return oauth2;
}

export async function fetchGoogleAccountEmail(accessToken: string) {
  const oauth2 = createOAuth2Client();
  oauth2.setCredentials({ access_token: accessToken });
  const oauth2Api = google.oauth2({ version: "v2", auth: oauth2 });
  const profile = await oauth2Api.userinfo.get();
  return profile.data.email ?? null;
}
