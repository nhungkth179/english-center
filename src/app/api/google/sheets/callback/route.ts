import { NextResponse } from "next/server";
import {
  fetchGoogleAccountEmail,
  saveOAuthTokens,
} from "@/lib/sheets/connection";
import { createOAuth2Client, verifyOAuthState } from "@/lib/sheets/oauth";
import { getAppOrigin } from "@/lib/sheets/oauth-config";

export async function GET(request: Request) {
  const origin = getAppOrigin();
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const oauthError = searchParams.get("error");

  if (oauthError) {
    return NextResponse.redirect(
      new URL(`/reports?error=${encodeURIComponent(oauthError)}`, origin),
    );
  }

  if (!code || !verifyOAuthState(state)) {
    return NextResponse.redirect(
      new URL("/reports?error=invalid_oauth_state", origin),
    );
  }

  try {
    const oauth2 = createOAuth2Client();
    const { tokens } = await oauth2.getToken(code);

    if (!tokens.refresh_token) {
      return NextResponse.redirect(
        new URL("/reports?error=missing_refresh_token", origin),
      );
    }

    const googleEmail = tokens.access_token
      ? await fetchGoogleAccountEmail(tokens.access_token)
      : null;

    await saveOAuthTokens({
      googleEmail,
      accessToken: tokens.access_token ?? null,
      refreshToken: tokens.refresh_token,
      accessTokenExpiresAt: tokens.expiry_date
        ? new Date(tokens.expiry_date)
        : null,
    });

    return NextResponse.redirect(new URL("/reports?connected=1", origin));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "oauth_callback_failed";
    return NextResponse.redirect(
      new URL(`/reports?error=${encodeURIComponent(message)}`, origin),
    );
  }
}
