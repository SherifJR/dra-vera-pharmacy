"use server";

import { ensureDb } from "@/lib/db";
import { getT } from "@/lib/i18n-server";
import { saveUploadedImage } from "@/lib/upload";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type ProductFormState = { error?: string };

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

export async function saveProductAction(
  _prevState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const t = await getT();
  const idRaw = text(formData, "id");
  const id = idRaw ? Number(idRaw) : null;

  const name = text(formData, "name");
  const description = text(formData, "description");
  const category = text(formData, "category") || "Other";
  const priceRaw = text(formData, "price");
  const stockRaw = text(formData, "stock");
  const active = formData.get("active") === "on";

  if (!name) return { error: t("Product name is required.") };
  if (name.length > 120) return { error: t("Product name is too long.") };
  if (description.length > 2000) return { error: t("Description is too long.") };
  if (category.length > 60) return { error: t("Category is too long.") };

  const price = Number(priceRaw);
  if (!priceRaw || !Number.isFinite(price) || price < 0) {
    return { error: t("Enter a valid price (0 or more).") };
  }

  const stock = Number(stockRaw);
  if (!stockRaw || !Number.isInteger(stock) || stock < 0) {
    return { error: t("Stock must be a whole number (0 or more).") };
  }

  let image = text(formData, "currentImage");
  const imageUrl = text(formData, "imageUrl");
  if (imageUrl) image = imageUrl;
  if (image.length > 500) return { error: t("Image URL is too long.") };

  try {
    const uploaded = await saveUploadedImage(
      formData.get("imageFile") as File | null,
    );
    if (uploaded) image = uploaded;
  } catch (error) {
    return {
      error: t(
        error instanceof Error ? error.message : "Could not upload image.",
      ),
    };
  }

  const pool = await ensureDb();

  if (category && category !== "Other") {
    await pool.query(
      "INSERT INTO categories (name) VALUES ($1) ON CONFLICT (name) DO NOTHING",
      [category],
    );
  }

  if (id && Number.isInteger(id)) {
    const { rows } = await pool.query("SELECT id FROM products WHERE id = $1", [
      id,
    ]);
    if (rows.length === 0) return { error: t("Product not found.") };

    await pool.query(
      `UPDATE products
       SET name = $1, description = $2, category = $3, price = $4, stock = $5,
           image = $6, active = $7, updated_at = now()
       WHERE id = $8`,
      [name, description, category, price, stock, image, active, id],
    );
  } else {
    await pool.query(
      `INSERT INTO products (name, description, category, price, stock, image, active)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [name, description, category, price, stock, image, active],
    );
  }

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  if (id) revalidatePath(`/products/${id}`);
  redirect("/admin/products");
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) redirect("/admin/products");

  const pool = await ensureDb();
  const { rows } = await pool.query<{ count: number }>(
    "SELECT COUNT(*)::int AS count FROM orders WHERE product_id = $1",
    [id],
  );

  if (rows[0].count > 0) {
    await pool.query(
      "UPDATE products SET active = FALSE, updated_at = now() WHERE id = $1",
      [id],
    );
  } else {
    await pool.query("DELETE FROM products WHERE id = $1", [id]);
  }

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function toggleProductAction(formData: FormData): Promise<void> {
  const id = Number(formData.get("id"));
  const active = formData.get("active") === "1";
  if (!Number.isInteger(id)) return;

  const pool = await ensureDb();
  await pool.query(
    "UPDATE products SET active = $1, updated_at = now() WHERE id = $2",
    [active, id],
  );

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
}
