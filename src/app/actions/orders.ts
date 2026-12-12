"use server";

import { randomUUID } from "node:crypto";
import { ensureDb } from "@/lib/db";
import { getT } from "@/lib/i18n-server";
import { getCurrentAdmin, getCurrentCustomerId } from "@/lib/session";
import { validPhone } from "@/lib/validate";
import { revalidatePath } from "next/cache";

export type CheckoutResult = {
  productId: number;
  productName: string;
  ordered: number;
  booked: number;
  orderIds: number[];
  available: number;
};

export type CheckoutState =
  | { status: "idle" }
  | { status: "error"; error: string; requiresSignIn?: boolean }
  | { status: "success"; batchId: string; results: CheckoutResult[] };

type IncomingItem = {
  productId?: unknown;
  quantity?: unknown;
};

function clean(value: FormDataEntryValue | null): string {
  return String(value ?? "").trim();
}

export async function checkoutAction(
  _prevState: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  const t = await getT();
  const userId = await getCurrentCustomerId();
  if (!userId) {
    return {
      status: "error",
      error: t("Please sign in before checking out."),
      requiresSignIn: true,
    };
  }

  let incoming: IncomingItem[];
  try {
    const parsed = JSON.parse(clean(formData.get("items")) || "[]");
    if (!Array.isArray(parsed)) throw new Error("Invalid cart");
    incoming = parsed as IncomingItem[];
  } catch {
    return { status: "error", error: t("Your cart could not be read. Please refresh and try again.") };
  }

  if (incoming.length === 0 || incoming.length > 20) {
    return { status: "error", error: t("Your cart is empty or has too many different items.") };
  }

  const quantities = new Map<number, number>();
  for (const item of incoming) {
    const productId = Number(item.productId);
    const quantity = Number(item.quantity);
    if (!Number.isInteger(productId) || productId <= 0) {
      return { status: "error", error: t("Your cart contains an invalid product.") };
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
      return { status: "error", error: t("Each quantity must be between 1 and 50.") };
    }
    quantities.set(productId, (quantities.get(productId) || 0) + quantity);
  }

  for (const quantity of quantities.values()) {
    if (quantity > 50) {
      return { status: "error", error: t("The maximum quantity per product is 50.") };
    }
  }

  const pool = await ensureDb();
  const profileResult = await pool.query<{
    id: number;
    name: string;
    email: string | null;
    phone: string | null;
    role: "admin" | "customer";
  }>(
    "SELECT id, name, email, phone, role FROM users WHERE id = $1",
    [userId],
  );
  const profile = profileResult.rows[0];
  if (!profile || profile.role !== "customer") {
    return { status: "error", error: t("Your account could not be found. Please sign in again.") };
  }

  const name = clean(formData.get("name")) || profile.name;
  const phone = clean(formData.get("phone")) || profile.phone || "";
  const notes = clean(formData.get("notes")).slice(0, 500);
  const email = profile.email || "";

  if (name.length < 2 || name.length > 80) {
    return { status: "error", error: t("Please enter your full name.") };
  }
  if (!validPhone(phone)) {
    return { status: "error", error: t("Please enter a valid phone number.") };
  }

  const client = await pool.connect();
  const batchId = randomUUID();
  let results: CheckoutResult[];

  try {
    await client.query("BEGIN");
    await client.query(
      "UPDATE users SET name = $1, phone = $2 WHERE id = $3 AND role = 'customer'",
      [name, phone, userId],
    );

    const ids = [...quantities.keys()].sort((a, b) => a - b);
    const productResult = await client.query<{
      id: number;
      name: string;
      price: string;
      stock: number;
      active: boolean;
    }>(
      `SELECT id, name, price, stock, active
       FROM products
       WHERE id = ANY($1::int[])
       ORDER BY id
       FOR UPDATE`,
      [ids],
    );
    const products = new Map(
      productResult.rows.map((row) => [Number(row.id), row]),
    );

    for (const id of ids) {
      if (!products.has(id)) {
        await client.query("ROLLBACK");
        return { status: "error", error: t("One of the products in your cart no longer exists.") };
      }
    }

    const reservedResult = await client.query<{
      product_id: number;
      reserved: number;
    }>(
      `SELECT product_id, COALESCE(SUM(quantity), 0)::int AS reserved
       FROM orders
       WHERE product_id = ANY($1::int[])
         AND status = 'pending' AND type = 'order'
       GROUP BY product_id`,
      [ids],
    );
    const reserved = new Map(
      reservedResult.rows.map((row) => [
        Number(row.product_id),
        Number(row.reserved),
      ]),
    );

    results = [];

    for (const [productId, requested] of quantities) {
      const product = products.get(productId)!;
      if (!product.active) {
        await client.query("ROLLBACK");
        return {
          status: "error",
          error: t("{name} is no longer available in the shop.", {
            name: product.name,
          }),
        };
      }

      const available = Math.max(
        0,
        Number(product.stock) - (reserved.get(productId) || 0),
      );
      const ordered = Math.min(requested, available);
      const booked = requested - ordered;
      const orderIds: number[] = [];

      if (ordered > 0) {
        const inserted = await client.query<{ id: number }>(
          `INSERT INTO orders
             (product_id, user_id, type, quantity, unit_price,
              customer_name, customer_phone, customer_email, notes, status, batch_id)
           VALUES ($1, $2, 'order', $3, $4, $5, $6, $7, $8, 'pending', $9)
           RETURNING id`,
          [
            productId,
            userId,
            ordered,
            product.price,
            name,
            phone,
            email,
            notes,
            batchId,
          ],
        );
        orderIds.push(Number(inserted.rows[0].id));
      }

      if (booked > 0) {
        const inserted = await client.query<{ id: number }>(
          `INSERT INTO orders
             (product_id, user_id, type, quantity, unit_price,
              customer_name, customer_phone, customer_email, notes, status, batch_id)
           VALUES ($1, $2, 'booking', $3, $4, $5, $6, $7, $8, 'pending', $9)
           RETURNING id`,
          [
            productId,
            userId,
            booked,
            product.price,
            name,
            phone,
            email,
            notes,
            batchId,
          ],
        );
        orderIds.push(Number(inserted.rows[0].id));
      }

      results.push({
        productId,
        productName: product.name,
        ordered,
        booked,
        orderIds,
        available,
      });
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath("/account");
  for (const result of results) {
    revalidatePath(`/products/${result.productId}`);
  }

  try {
    const { notifyAdminNewRequest } = await import("@/lib/notify");
    await notifyAdminNewRequest({
      batchId,
      customerName: name,
      customerPhone: phone,
      notes,
      results,
    });
  } catch (error) {
    console.error("[orders] admin notification failed", error);
  }

  return { status: "success", batchId, results };
}

export async function updateOrderStatusAction(formData: FormData): Promise<void> {
  const admin = await getCurrentAdmin();
  if (!admin) return;

  const id = Number(formData.get("id"));
  const status = String(formData.get("status"));
  if (
    !Number.isInteger(id) ||
    (status !== "completed" && status !== "cancelled")
  ) {
    return;
  }

  const pool = await ensureDb();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const orderResult = await client.query<{
      id: number;
      product_id: number;
      user_id: number | null;
      quantity: number;
      unit_price: string;
      customer_name: string;
      customer_phone: string;
      customer_email: string;
      status: string;
      product_name: string;
    }>(
      `SELECT o.id, o.product_id, o.user_id, o.quantity, o.unit_price,
              o.customer_name, o.customer_phone, o.customer_email, o.status,
              p.name AS product_name
       FROM orders o
       JOIN products p ON p.id = o.product_id
       WHERE o.id = $1
       FOR UPDATE OF o`,
      [id],
    );
    const order = orderResult.rows[0];

    if (!order || order.status !== "pending") {
      await client.query("ROLLBACK");
      return;
    }

    if (status === "completed") {
      await client.query(
        `UPDATE products
         SET stock = GREATEST(0, stock - $1), updated_at = now()
         WHERE id = $2`,
        [order.quantity, order.product_id],
      );

      await client.query(
        `INSERT INTO sales
           (order_id, product_id, product_name, quantity, unit_price, total,
            customer_user_id, customer_name, customer_phone, customer_email)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         ON CONFLICT (order_id) DO NOTHING`,
        [
          order.id,
          order.product_id,
          order.product_name,
          order.quantity,
          order.unit_price,
          Number(order.unit_price) * Number(order.quantity),
          order.user_id,
          order.customer_name,
          order.customer_phone,
          order.customer_email,
        ],
      );
    }

    await client.query(
      "UPDATE orders SET status = $1, updated_at = now() WHERE id = $2",
      [status, id],
    );

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath("/admin/sales");
  revalidatePath("/account");
}

export async function cancelMyOrderAction(formData: FormData): Promise<void> {
  const userId = await getCurrentCustomerId();
  if (!userId) return;

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;

  const pool = await ensureDb();
  await pool.query(
    `UPDATE orders
     SET status = 'cancelled', updated_at = now()
     WHERE id = $1 AND user_id = $2 AND status = 'pending'`,
    [id, userId],
  );

  revalidatePath("/account");
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
}
