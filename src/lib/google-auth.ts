import type { NextRequest } from "next/server";

export function googleCredentials(): { clientId: string; clientSecret: string } | null {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  return clientId && clientSecret ? { clientId, clientSecret } : null;
}

export function authOrigin(request: NextRequest): string {
  const forwardedHost = request.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim();
  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim();

  if (forwardedHost) return `${forwardedProto || "https"}://${forwardedHost}`;

  const configured = process.env.APP_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");

  return request.nextUrl.origin;
}

export function googleCallbackUrl(request: NextRequest): string {
  return `${authOrigin(request)}/api/auth/google/callback`;
}
