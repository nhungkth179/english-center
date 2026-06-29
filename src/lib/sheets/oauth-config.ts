const SHEETS_SCOPE = "https://www.googleapis.com/auth/spreadsheets";
const USERINFO_SCOPE = "https://www.googleapis.com/auth/userinfo.email";
const OPENID_SCOPE = "openid";

export const GOOGLE_SHEETS_SCOPES = [SHEETS_SCOPE, USERINFO_SCOPE, OPENID_SCOPE];

export function isGoogleOAuthConfigured() {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
  );
}

export function getAppOrigin() {
  const url =
    process.env.AUTH_URL ??
    process.env.NEXTAUTH_URL ??
    "http://localhost:3000";
  return url.replace(/\/$/, "");
}

export function getGoogleOAuthRedirectUri() {
  return `${getAppOrigin()}/api/google/sheets/callback`;
}

export function parseSpreadsheetId(input: string): string | null {
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9-_]+$/.test(trimmed)) {
    return trimmed;
  }
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  return match?.[1] ?? null;
}

export function getSpreadsheetUrlFromId(spreadsheetId: string) {
  return `https://docs.google.com/spreadsheets/d/${spreadsheetId}`;
}
