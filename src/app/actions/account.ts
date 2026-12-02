"use server";

import { ensureDb } from "@/lib/db";
import { getT } from "@/lib/i18n-server";
import { getCurrentCustomerId, requireCustomer } from "@/lib/session";
import { safeNextPath } from "@/lib/redirect";
import { validPhone } from "@/lib/validate";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type ProfileState = { error?: string };

function clean(value: FormDataEntryValue | null): string {
  return String(value ?? "").trim();
}


export async function updateProfileAction(
  _prevState: ProfileState,
  formData: FormData,
): Promise<ProfileState> {
  const t = await getT();
  const userId = await getCurrentCustomerId();
  if (!userId) {
    return { error: t("Your session expired. Please sign in again.") };
  }

  const name = clean(formData.get("name"));
  const phone = clean(formData.get("phone"));
  const next = safeNextPath(clean(formData.get("next")) || null, "/account");

  if (name.length < 2 || name.length > 80) {
    return { error: t("Please enter your full name.") };
  }
  if (!validPhone(phone)) {
    return { error: t("Please enter a valid phone number.") };
  }

  const pool = await ensureDb();
  await pool.query(
    "UPDATE users SET name = $1, phone = $2 WHERE id = $3 AND role = 'customer'",
    [name, phone, userId],
  );

  revalidatePath("/account");
  redirect(next);
}

export async function saveProfileAction(
  _prevState: ProfileState,
  formData: FormData,
): Promise<ProfileState> {
  const t = await getT();
  const userId = await requireCustomer("/account");
  const name = clean(formData.get("name"));
  const phone = clean(formData.get("phone"));

  if (name.length < 2 || name.length > 80) {
    return { error: t("Please enter your full name.") };
  }
  if (!validPhone(phone)) {
    return { error: t("Please enter a valid phone number.") };
  }

  const pool = await ensureDb();
  await pool.query(
    "UPDATE users SET name = $1, phone = $2 WHERE id = $3 AND role = 'customer'",
    [name, phone, userId],
  );

  revalidatePath("/account");
  return {};
}
