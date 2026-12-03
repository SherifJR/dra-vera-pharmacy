"use server";

import { ensureDb } from "@/lib/db";
import { getT } from "@/lib/i18n-server";
import { hashPassword, verifyPassword } from "@/lib/password";
import { safeNextPath } from "@/lib/redirect";
import {
  clearAdminCookie,
  clearCustomerCookie,
  setAdminCookie,
  setCustomerCookie,
} from "@/lib/session";
import { validEmail, validPhone } from "@/lib/validate";
import { redirect } from "next/navigation";

export type LoginState = { error?: string };

function clean(value: FormDataEntryValue | null): string {
  return String(value ?? "").trim();
}

export async function loginAction(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const t = await getT();
  const identifier = clean(formData.get("identifier")).toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNextPath(clean(formData.get("next")) || null, "/account");

  if (!identifier || !password) {
    return { error: t("Please enter your email/username and password.") };
  }

  const pool = await ensureDb();
  const { rows } = await pool.query<{
    id: number;
    username: string;
    email: string | null;
    password_hash: string;
    role: "admin" | "customer";
  }>(
    `SELECT id, username, email, password_hash, role
     FROM users
     WHERE lower(email) = $1 OR lower(username) = $1
     ORDER BY CASE WHEN role = 'admin' THEN 0 ELSE 1 END
     LIMIT 1`,
    [identifier],
  );
  const user = rows[0];

  if (!user) {
    return { error: t("Incorrect email/username or password.") };
  }
  if (!user.password_hash) {
    return {
      error: t("This account uses Google sign-in. Please continue with Google."),
    };
  }
  if (!verifyPassword(password, user.password_hash)) {
    return { error: t("Incorrect email/username or password.") };
  }

  if (user.role === "admin") {
    await clearCustomerCookie();
    await setAdminCookie({ id: Number(user.id), username: user.username });
    redirect(next.startsWith("/admin") ? next : "/admin");
  }

  await clearAdminCookie();
  await setCustomerCookie(Number(user.id));
  redirect(next.startsWith("/admin") ? "/account" : next);
}

export async function customerSignupAction(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const t = await getT();
  const name = clean(formData.get("name"));
  const email = clean(formData.get("email")).toLowerCase();
  const phone = clean(formData.get("phone"));
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const next = safeNextPath(clean(formData.get("next")) || null, "/account");

  if (name.length < 2 || name.length > 80) {
    return { error: t("Please enter your full name.") };
  }
  if (!validEmail(email)) {
    return { error: t("Please enter a valid email address.") };
  }
  if (!validPhone(phone)) {
    return { error: t("Please enter a valid phone number.") };
  }
  if (password.length < 8) {
    return { error: t("Password must be at least 8 characters long.") };
  }
  if (password !== confirm) {
    return { error: t("Passwords do not match.") };
  }

  const pool = await ensureDb();
  const existing = await pool.query<{ id: number }>(
    "SELECT id FROM users WHERE lower(email) = $1 OR lower(username) = $1 LIMIT 1",
    [email],
  );
  if (existing.rows[0]) {
    return { error: t("An account with this email already exists. Please sign in.") };
  }

  const inserted = await pool.query<{ id: number }>(
    `INSERT INTO users (username, email, name, phone, role, password_hash)
     VALUES ($1, $1, $2, $3, 'customer', $4)
     RETURNING id`,
    [email, name, phone, hashPassword(password)],
  );

  await clearAdminCookie();
  await setCustomerCookie(Number(inserted.rows[0].id));
  redirect(next.startsWith("/admin") ? "/account" : next);
}

function phonesMatch(a: string, b: string): boolean {
  const first = a.replace(/\D/g, "");
  const second = b.replace(/\D/g, "");
  if (!first || !second) return false;
  if (first === second) return true;
  return (
    first.length >= 7 &&
    second.length >= 7 &&
    (first.endsWith(second) || second.endsWith(first))
  );
}

export async function resetPasswordAction(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const t = await getT();
  const email = clean(formData.get("email")).toLowerCase();
  const phone = clean(formData.get("phone"));
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const next = safeNextPath(clean(formData.get("next")) || null, "/account");

  if (!validEmail(email)) {
    return { error: t("Please enter a valid email address.") };
  }
  if (!validPhone(phone)) {
    return { error: t("Please enter a valid phone number.") };
  }
  if (password.length < 8) {
    return { error: t("Password must be at least 8 characters long.") };
  }
  if (password !== confirm) {
    return { error: t("Passwords do not match.") };
  }

  const pool = await ensureDb();
  const { rows } = await pool.query<{ id: number; phone: string | null }>(
    `SELECT id, phone FROM users
     WHERE lower(email) = $1 AND role = 'customer'
     LIMIT 1`,
    [email],
  );
  const user = rows[0];

  if (!user || !user.phone || !phonesMatch(phone, user.phone)) {
    return {
      error: t(
        "We could not verify that email and phone number. Please check the details and try again.",
      ),
    };
  }

  await pool.query("UPDATE users SET password_hash = $1 WHERE id = $2", [
    hashPassword(password),
    user.id,
  ]);

  await clearAdminCookie();
  await setCustomerCookie(Number(user.id));
  redirect(next.startsWith("/admin") ? "/account" : next);
}

export async function logoutAction(): Promise<void> {
  await clearAdminCookie();
  redirect("/account/login");
}

export async function customerLogoutAction(): Promise<void> {
  await clearCustomerCookie();
  redirect("/");
}
