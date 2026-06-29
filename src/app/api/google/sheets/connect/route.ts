import { auth } from "@/auth";
import { NextResponse } from "next/server";
import { getAppOrigin } from "@/lib/sheets/oauth-config";
import { createOAuthState, getGoogleAuthUrl } from "@/lib/sheets/oauth";
import { isGoogleOAuthConfigured } from "@/lib/sheets/oauth-config";

export async function GET() {
  const session = await auth();
  const origin = getAppOrigin();

  if (!session?.user) {
    return NextResponse.redirect(new URL("/login", origin));
  }

  if (!isGoogleOAuthConfigured()) {
    return NextResponse.redirect(
      new URL("/reports?error=google_oauth_not_configured", origin),
    );
  }

  const state = createOAuthState();
  const url = getGoogleAuthUrl(state);
  return NextResponse.redirect(url);
}
