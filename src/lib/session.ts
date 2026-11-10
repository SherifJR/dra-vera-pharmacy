import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { safeNextPath } from "./redirect";

const ADMIN_COOKIE = "pharmacy_admin";
const CUSTOMER_COOKIE = "pharmacy_customer";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30;
const secret = process.env.SESSION_SECRET || "dev-only-secret-change-me";

export const COOKIE_SECURE = process.env.COOKIE_SECURE
  ? process.env.COOKIE_SECURE === "true"
  : process.env.NODE_ENV === "production";

type Role = "admin" | "customer";

type TokenPayload = {
  uid: number;
  role: Role;
  username?: string;
  exp: number;
};

export type AdminSession = {
  id: number;
  username: string;
};

function sign(payload: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function createToken(payload: TokenPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${encoded}.${sign(encoded)}`;
}

function verifyToken(token: string): TokenPayload | null {
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;

  const expected = Buffer.from(sign(payload));
  const provided = Buffer.from(signature);
  if (expected.length !== provided.length) return null;
  if (!timingSafeEqual(expected, provided)) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (
      typeof data.uid !== "number" ||
      (data.role !== "admin" && data.role !== "customer") ||
      typeof data.exp !== "number"
    ) {
      return null;
    }
    if (data.exp < Date.now()) return null;
    return data as TokenPayload;
  } catch {
    return null;
  }
}

async function readCookie(name: string): Promise<TokenPayload | null> {
  const store = await cookies();
  const token = store.get(name)?.value;
  if (!token) return null;
  return verifyToken(token);
}

async function writeCookie(name: string, token: string): Promise<void> {
  const store = await cookies();
  store.set(name, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: COOKIE_SECURE,
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

async function deleteCookie(name: string): Promise<void> {
  const store = await cookies();
  store.delete(name);
}

export async function getCurrentAdmin(): Promise<AdminSession | null> {
  const data = await readCookie(ADMIN_COOKIE);
  if (!data || data.role !== "admin" || !data.username) return null;
  return { id: data.uid, username: data.username };
}

export async function requireAdmin(): Promise<AdminSession> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/account/login?next=/admin");
  return admin;
}

export async function setAdminCookie(admin: AdminSession): Promise<void> {
  await writeCookie(
    ADMIN_COOKIE,
    createToken({
      uid: admin.id,
      role: "admin",
      username: admin.username,
      exp: Date.now() + MAX_AGE_SECONDS * 1000,
    }),
  );
}

export async function clearAdminCookie(): Promise<void> {
  await deleteCookie(ADMIN_COOKIE);
}

export async function getCurrentCustomerId(): Promise<number | null> {
  const data = await readCookie(CUSTOMER_COOKIE);
  if (!data || data.role !== "customer") return null;
  return data.uid;
}

export async function requireCustomer(
  nextPath = "/account",
): Promise<number> {
  const id = await getCurrentCustomerId();
  if (!id) {
    redirect(`/account/login?next=${encodeURIComponent(safeNextPath(nextPath))}`);
  }
  return id;
}

export async function setCustomerCookie(userId: number): Promise<void> {
  await writeCookie(
    CUSTOMER_COOKIE,
    createToken({
      uid: userId,
      role: "customer",
      exp: Date.now() + MAX_AGE_SECONDS * 1000,
    }),
  );
}

export async function clearCustomerCookie(): Promise<void> {
  await deleteCookie(CUSTOMER_COOKIE);
}
