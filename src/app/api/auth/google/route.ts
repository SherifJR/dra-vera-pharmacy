import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { COOKIE_SECURE } from "@/lib/session";
import { safeNextPath } from "@/lib/redirect";

export const dynamic = "force-dynamic";

function appOrigin(request: NextRequest): string {
  return (process.env.APP_URL || request.nextUrl.origin).replace(/\/+$/, "");
}

export async function GET(request: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      new URL("/account/login?error=google_not_configured", request.url),
    );
  }

  const next = safeNextPath(
    request.nextUrl.searchParams.get("next"),
    "/account",
  );
  const state = randomBytes(24).toString("base64url");
  const origin = appOrigin(request);

  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", `${origin}/api/auth/google/callback`);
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
  return response;
}
