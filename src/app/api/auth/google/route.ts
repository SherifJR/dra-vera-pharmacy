import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { COOKIE_SECURE } from "@/lib/session";
import { safeNextPath } from "@/lib/redirect";
import {
  authRedirect,
  googleCallbackUrl,
  googleCredentials,
} from "@/lib/google-auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const credentials = googleCredentials();

  if (!credentials) {
    return NextResponse.redirect(
      authRedirect(request, "/account/login?error=google_not_configured"),
    );
  }

  const { clientId } = credentials;

  const next = safeNextPath(
    request.nextUrl.searchParams.get("next"),
    "/account",
  );
  const state = randomBytes(24).toString("base64url");
  const callbackUrl = googleCallbackUrl(request);

  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", callbackUrl);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "openid email profile");
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("prompt", "select_account");

  const response = NextResponse.redirect(authUrl);
  const cookieOptions = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: COOKIE_SECURE,
    path: "/",
    maxAge: 600,
  };
  response.cookies.set("pharmacy_oauth_state", state, cookieOptions);
  response.cookies.set("pharmacy_oauth_next", next, cookieOptions);
  response.cookies.set("pharmacy_oauth_redirect", callbackUrl, cookieOptions);
  return response;
}
