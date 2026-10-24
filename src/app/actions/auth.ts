"use server";

import { ensureDb } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import {
  clearAdminCookie,
  clearCustomerCookie,
  setAdminCookie,
} from "@/lib/session";
import { redirect } from "next/navigation";

export type LoginState = { error?: string };

export async function loginAction(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Please enter your email and password." };
  }

  const pool = await ensureDb();
  const { rows } = await pool.query(
    `SELECT id, email, password_hash
     FROM users
     WHERE lower(email) = $1 AND role = 'admin'`,
    [email],
  );
  const user = rows[0] as
    | { id: number; email: string; password_hash: string }
    | undefined;

  if (!user || !verifyPassword(password, user.password_hash)) {
    return { error: "Incorrect email or password." };
  }

  await setAdminCookie({ id: user.id, email: user.email });
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await clearAdminCookie();
  redirect("/admin/login");
}

export async function customerLogoutAction(): Promise<void> {
  await clearCustomerCookie();
  redirect("/");
}
