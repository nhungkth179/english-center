import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { google } from "googleapis";
import {
  getGoogleOAuthRedirectUri,
  GOOGLE_SHEETS_SCOPES,
  isGoogleOAuthConfigured,
} from "@/lib/sheets/oauth-config";

export function createOAuth2Client() {
  if (!isGoogleOAuthConfigured()) {
    throw new Error("GOOGLE_CLIENT_ID và GOOGLE_CLIENT_SECRET chưa được cấu hình");
  }

  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    getGoogleOAuthRedirectUri(),
  );
}

export function createOAuthState() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("AUTH_SECRET is not set");
  }

  const nonce = randomBytes(16).toString("hex");
  const signature = createHmac("sha256", secret).update(nonce).digest("hex");
  return `${nonce}.${signature}`;
}

export function verifyOAuthState(state: string | null) {
  if (!state) return false;

  const secret = process.env.AUTH_SECRET;
  if (!secret) return false;

  const [nonce, signature] = state.split(".");
  if (!nonce || !signature) return false;

  const expected = createHmac("sha256", secret).update(nonce).digest("hex");
  if (expected.length !== signature.length) return false;

  return timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

export function getGoogleAuthUrl(state: string) {
  const oauth2 = createOAuth2Client();
  return oauth2.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: GOOGLE_SHEETS_SCOPES,
    state,
  });
}
