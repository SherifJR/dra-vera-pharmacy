import { NextRequest, NextResponse } from "next/server";
import { ensureDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { ids?: number[] };
    const ids = Array.isArray(body.ids)
      ? body.ids
          .map((id) => Number(id))
          .filter((id) => Number.isInteger(id) && id > 0)
          .slice(0, 50)
      : [];
    if (ids.length === 0) {
      return NextResponse.json({ products: [] });
    }
    const pool = await ensureDb();
    const { rows } = await pool.query(
      `SELECT id, name, price, image, category, active,
              GREATEST(0, stock - COALESCE((SELECT SUM(quantity)::int FROM orders WHERE product_id=p.id AND status='pending' AND type='order'), 0))::int AS available
       FROM products p
       WHERE id = ANY($1::int[])`,
      [ids],
    );
    const products = rows.map((row) => ({
      id: Number(row.id),
      name: row.name,
      price: Number(row.price),
      image: row.image,
      category: row.category,
      active: Boolean(row.active),
      available: Number(row.available),
    }));
    return NextResponse.json({ products });
  } catch {
    return NextResponse.json({ products: [] });
  }
}
