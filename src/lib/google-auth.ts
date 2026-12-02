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

  const host = request.headers.get("host")?.split(",")[0]?.trim();
  if (host && !host.startsWith("0.0.0.0")) {
    const local =
      host.startsWith("localhost") ||
      host.startsWith("127.0.0.1") ||
      host.startsWith("[::1]");
    return `${forwardedProto || (local ? "http" : "https")}://${host}`;
  }

  return request.nextUrl.origin;
}

export function authRedirect(request: NextRequest, path: string): URL {
  return new URL(path, authOrigin(request));
}

export function googleCallbackUrl(request: NextRequest): string {
  return `${authOrigin(request)}/api/auth/google/callback`;
}
