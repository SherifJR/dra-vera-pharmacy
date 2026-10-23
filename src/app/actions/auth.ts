"use server";

import { ensureDb } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import {
  clearAdminCookie,
  createSessionToken,
  setAdminCookie,
} from "@/lib/session";
import { redirect } from "next/navigation";

export type LoginState = { error?: string };

export async function loginAction(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!username || !password) {
    return { error: "Please enter your username and password." };
  }

  const pool = await ensureDb();
  const { rows } = await pool.query(
    "SELECT username, password_hash FROM users WHERE username = $1",
    [username],
  );
  const user = rows[0] as
    | { username: string; password_hash: string }
    | undefined;

  if (!user || !verifyPassword(password, user.password_hash)) {
    return { error: "Incorrect username or password." };
  }

  await setAdminCookie(createSessionToken(user.username));
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await clearAdminCookie();
  redirect("/admin/login");
}
