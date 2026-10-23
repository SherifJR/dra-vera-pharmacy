"use server";

import { ensureDb } from "@/lib/db";
import { revalidatePath } from "next/cache";

export type OrderFormState =
  | { status: "idle" }
  | { status: "error"; error: string }
  | {
      status: "success";
      orderId: number;
      orderType: "order" | "booking";
      productName: string;
      quantity: number;
    };

export async function createOrderAction(
  _prevState: OrderFormState,
  formData: FormData,
): Promise<OrderFormState> {
  const productId = Number(formData.get("productId"));
  const quantity = Number(formData.get("quantity"));
  const requestedType =
    String(formData.get("type")) === "booking" ? "booking" : "order";

  const customerName = String(formData.get("customerName") ?? "").trim();
  const customerPhone = String(formData.get("customerPhone") ?? "").trim();
  const customerEmail = String(formData.get("customerEmail") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();

  if (!Number.isInteger(productId) || productId <= 0) {
    return { status: "error", error: "Invalid product." };
  }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
    return { status: "error", error: "Choose a quantity between 1 and 50." };
  }
  if (customerName.length < 2 || customerName.length > 80) {
    return { status: "error", error: "Please enter your full name." };
  }
  if (!/^[+0-9()\-\s]{6,20}$/.test(customerPhone)) {
    return { status: "error", error: "Please enter a valid phone number." };
  }
  if (
    customerEmail &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)
  ) {
    return { status: "error", error: "Please enter a valid email address." };
  }
  if (customerEmail.length > 120 || address.length > 300 || notes.length > 500) {
    return { status: "error", error: "One of the fields is too long." };
  }

  const pool = await ensureDb();
  const client = await pool.connect();
  let result: OrderFormState;

  try {
    await client.query("BEGIN");

    const productResult = await client.query(
      `SELECT id, name, price, stock
       FROM products
       WHERE id = $1 AND active = TRUE
       FOR UPDATE`,
      [productId],
    );
    const product = productResult.rows[0] as
      | { id: number; name: string; price: string; stock: number }
      | undefined;

    if (!product) {
      await client.query("ROLLBACK");
      return { status: "error", error: "This product is no longer available." };
    }

    const reservedResult = await client.query<{ reserved: number }>(
      `SELECT COALESCE(SUM(quantity), 0)::int AS reserved
       FROM orders
       WHERE product_id = $1 AND status = 'pending' AND type = 'order'`,
      [productId],
    );
    const available = Math.max(
      0,
      Number(product.stock) - Number(reservedResult.rows[0].reserved),
    );

    if (requestedType === "order" && available < quantity) {
      await client.query("ROLLBACK");
      return {
        status: "error",
        error:
          available <= 0
            ? "This product is out of stock right now. Please use the booking option instead."
            : `Only ${available} available right now. Lower the quantity or book the product instead.`,
      };
    }

    const insert = await client.query<{ id: number }>(
      `INSERT INTO orders
         (product_id, type, quantity, customer_name, customer_phone, customer_email, address, notes, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending')
       RETURNING id`,
      [
        productId,
        requestedType,
        quantity,
        customerName,
        customerPhone,
        customerEmail,
        address,
        notes,
      ],
    );

    await client.query("COMMIT");

    result = {
      status: "success",
      orderId: Number(insert.rows[0].id),
      orderType: requestedType,
      productName: product.name,
      quantity,
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  if (result.status === "success") {
    revalidatePath("/");
    revalidatePath(`/products/${productId}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
  }

  return result;
}

export async function updateOrderStatusAction(formData: FormData): Promise<void> {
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

    const orderResult = await client.query(
      "SELECT id, product_id, quantity, status FROM orders WHERE id = $1 FOR UPDATE",
      [id],
    );
    const order = orderResult.rows[0] as
      | { id: number; product_id: number; quantity: number; status: string }
      | undefined;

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
}
