import { NextRequest, NextResponse } from "next/server";
import { ensureDb } from "@/lib/db";
import {
  COOKIE_SECURE,
  setCustomerCookie,
} from "@/lib/session";
import { safeNextPath } from "@/lib/redirect";
import {
  authOrigin,
  googleCallbackUrl,
  googleCredentials,
  originFromUrl,
} from "@/lib/google-auth";

export const dynamic = "force-dynamic";

type TokenResponse = {
  access_token?: string;
  error?: string;
};

type GoogleUser = {
  sub?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
};

function redirectTo(path: string, origin: string) {
  return NextResponse.redirect(new URL(path, origin));
}

function fail(
  reason: string,
  origin: string,
) {
  return redirectTo(
    `/account/login?error=${encodeURIComponent(reason)}`,
    origin,
  );
}

function clearOauthCookies(response: NextResponse) {
  const options = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: COOKIE_SECURE,
    path: "/",
    maxAge: 0,
  };
  response.cookies.set("pharmacy_oauth_state", "", options);
  response.cookies.set("pharmacy_oauth_next", "", options);
  response.cookies.set("pharmacy_oauth_redirect", "", options);
}

export async function GET(request: NextRequest) {
  const storedRedirect = request.cookies.get("pharmacy_oauth_redirect")?.value;
  const storedOrigin = originFromUrl(storedRedirect);
  const origin = storedOrigin ?? authOrigin(request);
  const redirectUri =
    storedOrigin && storedRedirect ? storedRedirect : googleCallbackUrl(request);

  const credentials = googleCredentials();

  if (!credentials) {
    return fail("google_not_configured", origin);
  }

  const { clientId, clientSecret } = credentials;

  const error = request.nextUrl.searchParams.get("error");
  if (error) return fail("google_cancelled", origin);

  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const expectedState = request.cookies.get("pharmacy_oauth_state")?.value;
  const next = safeNextPath(
    request.cookies.get("pharmacy_oauth_next")?.value,
    "/account",
  );

  if (!code || !state || !expectedState || state !== expectedState) {
    return fail("oauth_failed", origin);
  }

  let token: TokenResponse;
  let profile: GoogleUser;

  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
      cache: "no-store",
    });
    token = (await tokenResponse.json()) as TokenResponse;
    if (!tokenResponse.ok || !token.access_token) {
      return fail("oauth_failed", origin);
    }

    const profileResponse = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: { Authorization: `Bearer ${token.access_token}` },
        cache: "no-store",
      },
    );
    profile = (await profileResponse.json()) as GoogleUser;
    if (!profileResponse.ok) return fail("oauth_failed", origin);
  } catch {
    return fail("oauth_failed", origin);
  }

  const email = profile.email?.trim().toLowerCase();
  const googleSub = profile.sub;
  if (!email || !googleSub || profile.email_verified !== true) {
    return fail("email_unverified", origin);
  }

  const name = (profile.name || email.split("@")[0]).slice(0, 80);
  const avatar = profile.picture?.slice(0, 500) || null;
  const pool = await ensureDb();

  const adminMatch = await pool.query(
    `SELECT 1 FROM users
     WHERE role = 'admin' AND (lower(email) = $1 OR lower(username) = $1)
     LIMIT 1`,
    [email],
  );
  if (adminMatch.rows[0]) {
    return fail("admin_use_staff", origin);
  }

  const existing = await pool.query<{
    id: number;
    phone: string | null;
    role: "admin" | "customer";
  }>(
    `SELECT id, phone, role
     FROM users
     WHERE lower(email) = $1 OR google_sub = $2
     ORDER BY CASE WHEN google_sub = $2 THEN 0 ELSE 1 END
     LIMIT 1`,
    [email, googleSub],
  );

  let userId: number;
  let hasPhone = false;

  if (existing.rows[0]) {
    const user = existing.rows[0];
    if (user.role === "admin") return fail("admin_use_staff", origin);

    await pool.query(
      `UPDATE users
       SET email = $1, name = $2, google_sub = $3, avatar_url = $4
       WHERE id = $5`,
      [email, name, googleSub, avatar, user.id],
    );
    userId = Number(user.id);
    hasPhone = Boolean(user.phone);
  } else {
    const inserted = await pool.query<{ id: number }>(
      `INSERT INTO users
         (username, email, name, google_sub, avatar_url, role, password_hash)
       VALUES ($1, $1, $2, $3, $4, 'customer', '')
       RETURNING id`,
      [email, name, googleSub, avatar],
    );
    userId = Number(inserted.rows[0].id);
  }

  await setCustomerCookie(userId);

  const destination = hasPhone
    ? next
    : `/account/complete?next=${encodeURIComponent(next)}`;
  const response = redirectTo(destination, origin);
  clearOauthCookies(response);
  return response;
}
