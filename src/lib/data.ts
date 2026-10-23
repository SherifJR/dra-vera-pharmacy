import { ensureDb } from "./db";
import type { OrderRow, ProductRow } from "./db";

export type ProductWithAvailability = ProductRow & { available: number };

export type OrderWithProduct = OrderRow & {
  product_name: string;
  product_image: string;
  product_price: number;
};

type ProductDbRow = {
  id: number;
  name: string;
  description: string;
  category: string;
  price: string | number;
  stock: number;
  image: string;
  active: boolean;
  created_at: Date | string;
  updated_at: Date | string;
  available: string | number;
};

type OrderDbRow = {
  id: number;
  product_id: number;
  type: "order" | "booking";
  quantity: number;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  address: string;
  notes: string;
  status: "pending" | "completed" | "cancelled";
  created_at: Date | string;
  updated_at: Date | string;
  product_name: string;
  product_image: string;
  product_price: string | number;
};

const PRODUCT_SELECT = `
  SELECT p.*,
    GREATEST(0, p.stock - COALESCE((
      SELECT SUM(o.quantity)::int FROM orders o
      WHERE o.product_id = p.id AND o.status = 'pending' AND o.type = 'order'
    ), 0))::int AS available
  FROM products p
`;

const ORDER_SELECT = `
  SELECT o.*, p.name AS product_name, p.image AS product_image, p.price AS product_price
  FROM orders o
  JOIN products p ON p.id = o.product_id
`;

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : value;
}

function mapProduct(row: ProductDbRow): ProductWithAvailability {
  return {
    id: Number(row.id),
    name: row.name,
    description: row.description,
    category: row.category,
    price: Number(row.price),
    stock: Number(row.stock),
    image: row.image,
    active: Boolean(row.active),
    created_at: toIso(row.created_at),
    updated_at: toIso(row.updated_at),
    available: Number(row.available),
  };
}

function mapOrder(row: OrderDbRow): OrderWithProduct {
  return {
    id: Number(row.id),
    product_id: Number(row.product_id),
    type: row.type,
    quantity: Number(row.quantity),
    customer_name: row.customer_name,
    customer_phone: row.customer_phone,
    customer_email: row.customer_email,
    address: row.address,
    notes: row.notes,
    status: row.status,
    created_at: toIso(row.created_at),
    updated_at: toIso(row.updated_at),
    product_name: row.product_name,
    product_image: row.product_image,
    product_price: Number(row.product_price),
  };
}

export async function listProducts(options?: {
  includeInactive?: boolean;
  category?: string;
  search?: string;
}): Promise<ProductWithAvailability[]> {
  const pool = await ensureDb();
  const where: string[] = [];
  const params: unknown[] = [];

  if (!options?.includeInactive) {
    where.push("p.active = TRUE");
  }
  if (options?.category && options.category !== "All") {
    params.push(options.category);
    where.push(`p.category = $${params.length}`);
  }
  if (options?.search) {
    params.push(`%${options.search}%`);
    where.push(
      `(p.name ILIKE $${params.length} OR p.description ILIKE $${params.length} OR p.category ILIKE $${params.length})`,
    );
  }

  const sql = `${PRODUCT_SELECT} ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
    ORDER BY p.active DESC, p.created_at DESC, p.id DESC`;

  const { rows } = await pool.query(sql, params);
  return rows.map((row) => mapProduct(row as ProductDbRow));
}

export async function getProduct(
  id: number,
  includeInactive = false,
): Promise<ProductWithAvailability | null> {
  const pool = await ensureDb();
  const sql = `${PRODUCT_SELECT} WHERE p.id = $1${
    includeInactive ? "" : " AND p.active = TRUE"
  }`;
  const { rows } = await pool.query(sql, [id]);
  return rows[0] ? mapProduct(rows[0] as ProductDbRow) : null;
}

export async function listCategories(): Promise<string[]> {
  const pool = await ensureDb();
  const { rows } = await pool.query<{ category: string }>(
    "SELECT DISTINCT category FROM products WHERE active = TRUE ORDER BY category ASC",
  );
  return rows.map((row) => row.category);
}

export async function listOrders(options?: {
  type?: "order" | "booking";
  status?: "pending" | "completed" | "cancelled";
  limit?: number;
}): Promise<OrderWithProduct[]> {
  const pool = await ensureDb();
  const where: string[] = [];
  const params: unknown[] = [];

  if (options?.type) {
    params.push(options.type);
    where.push(`o.type = $${params.length}`);
  }
  if (options?.status) {
    params.push(options.status);
    where.push(`o.status = $${params.length}`);
  }

  let limitSql = "";
  if (options?.limit) {
    params.push(options.limit);
    limitSql = `LIMIT $${params.length}`;
  }

  const sql = `${ORDER_SELECT} ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
    ORDER BY o.created_at DESC, o.id DESC ${limitSql}`;

  const { rows } = await pool.query(sql, params);
  return rows.map((row) => mapOrder(row as OrderDbRow));
}

export async function getOrder(id: number): Promise<OrderWithProduct | null> {
  const pool = await ensureDb();
  const { rows } = await pool.query(`${ORDER_SELECT} WHERE o.id = $1`, [id]);
  return rows[0] ? mapOrder(rows[0] as OrderDbRow) : null;
}

export type DashboardStats = {
  activeProducts: number;
  stockUnits: number;
  pendingOrders: number;
  pendingBookings: number;
  completedRevenue: number;
};

export async function getDashboardStats(): Promise<DashboardStats> {
  const pool = await ensureDb();

  const [products, pendingOrders, pendingBookings, revenue] = await Promise.all([
    pool.query<{ count: number; units: number }>(
      "SELECT COUNT(*)::int AS count, COALESCE(SUM(stock), 0)::int AS units FROM products WHERE active = TRUE",
    ),
    pool.query<{ count: number }>(
      "SELECT COUNT(*)::int AS count FROM orders WHERE type = 'order' AND status = 'pending'",
    ),
    pool.query<{ count: number }>(
      "SELECT COUNT(*)::int AS count FROM orders WHERE type = 'booking' AND status = 'pending'",
    ),
    pool.query<{ total: string | number }>(
      `SELECT COALESCE(SUM(o.quantity * p.price), 0)::float8 AS total
       FROM orders o JOIN products p ON p.id = o.product_id
       WHERE o.status = 'completed'`,
    ),
  ]);

  return {
    activeProducts: products.rows[0].count,
    stockUnits: products.rows[0].units,
    pendingOrders: pendingOrders.rows[0].count,
    pendingBookings: pendingBookings.rows[0].count,
    completedRevenue: Number(revenue.rows[0].total),
  };
}
