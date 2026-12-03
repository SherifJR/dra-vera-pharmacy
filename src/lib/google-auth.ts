import type { NextRequest } from "next/server";

export function googleCredentials(): { clientId: string; clientSecret: string } | null {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  return clientId && clientSecret ? { clientId, clientSecret } : null;
}

function firstHeader(value: string | null): string | undefined {
  return value?.split(",")[0]?.trim() || undefined;
}

function usableOrigin(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (
      url.hostname === "0.0.0.0" ||
      url.hostname === "::" ||
      url.hostname === "[::]"
    ) {
      return null;
    }
    return url.origin;
  } catch {
    return null;
  }
}

function isLoopback(origin: string): boolean {
  try {
    const { hostname } = new URL(origin);
    return (
      hostname === "localhost" ||
      hostname.endsWith(".localhost") ||
      hostname === "127.0.0.1" ||
      hostname === "0.0.0.0" ||
      hostname === "::" ||
      hostname === "[::]" ||
      hostname === "::1" ||
      hostname === "[::1]"
    );
  } catch {
    return true;
  }
}

export function authOrigin(request: NextRequest): string {
  const forwardedHost = firstHeader(request.headers.get("x-forwarded-host"));
  const forwardedProto = firstHeader(request.headers.get("x-forwarded-proto"));

  const candidates: string[] = [];
  if (forwardedHost) {
    candidates.push(`${forwardedProto || "https"}://${forwardedHost}`);
  }

  const configured = process.env.APP_URL?.trim();
  if (configured) {
    candidates.push(configured.replace(/\/+$/, ""));
  }

  const host = firstHeader(request.headers.get("host"));
  if (host && !host.startsWith("0.0.0.0")) {
    const local =
      host.startsWith("localhost") ||
      host.startsWith("127.0.0.1") ||
      host.startsWith("[::1]");
    candidates.push(`${forwardedProto || (local ? "http" : "https")}://${host}`);
  }

  const headerOrigin =
    usableOrigin(request.headers.get("origin")) ??
    usableOrigin(request.headers.get("referer"));
  if (headerOrigin) candidates.push(headerOrigin);

  const nextOrigin = usableOrigin(request.nextUrl.origin);
  if (nextOrigin) candidates.push(nextOrigin);

  const publicOrigin = candidates.find((value) => !isLoopback(value));
  if (publicOrigin) return publicOrigin;
  if (candidates[0]) return candidates[0];

  const port = process.env.PORT || "3000";
  return `http://localhost:${port}`;
}

export function authRedirect(request: NextRequest, path: string): URL {
  return new URL(path, authOrigin(request));
}

export function googleCallbackUrl(request: NextRequest): string {
  return `${authOrigin(request)}/api/auth/google/callback`;
}

export function originFromUrl(value: string | null | undefined): string | null {
  return usableOrigin(value);
}
