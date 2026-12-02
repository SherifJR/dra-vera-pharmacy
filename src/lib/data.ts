import { ensureDb } from "./db";
import type { OrderRow, ProductRow, SaleRow, UserRow } from "./db";

export type ProductWithAvailability = ProductRow & { available: number };

export type OrderWithProduct = OrderRow & {
  product_name: string;
  product_image: string;
  product_price: number;
};

export type CategorySummary = {
  id: number;
  name: string;
  product_count: number;
};

export type CustomerSummary = {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  avatar_url: string | null;
  orders_count: number;
  completed_count: number;
  total_spent: number;
  last_request_at: string | null;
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
  user_id: number | null;
  type: "order" | "booking";
  quantity: number;
  unit_price: string | number;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  notes: string;
  status: "pending" | "completed" | "cancelled";
  batch_id: string | null;
  created_at: Date | string;
  updated_at: Date | string;
  product_name: string;
  product_image: string;
  product_price: string | number;
};

type SaleDbRow = {
  id: number;
  order_id: number;
  product_id: number | null;
  product_name: string;
  quantity: number;
  unit_price: string | number;
  total: string | number;
  customer_user_id: number | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  sold_at: Date | string;
};

type UserDbRow = {
  id: number;
  username: string;
  email: string | null;
  name: string;
  phone: string | null;
  avatar_url: string | null;
  google_sub: string | null;
  role: "admin" | "customer";
  created_at: Date | string;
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
    user_id: row.user_id === null ? null : Number(row.user_id),
    type: row.type,
    quantity: Number(row.quantity),
    unit_price: Number(row.unit_price),
    customer_name: row.customer_name,
    customer_phone: row.customer_phone,
    customer_email: row.customer_email,
    notes: row.notes,
    status: row.status,
    batch_id: row.batch_id,
    created_at: toIso(row.created_at),
    updated_at: toIso(row.updated_at),
    product_name: row.product_name,
    product_image: row.product_image,
    product_price: Number(row.product_price),
  };
}

function mapSale(row: SaleDbRow): SaleRow {
  return {
    id: Number(row.id),
    order_id: Number(row.order_id),
    product_id: row.product_id === null ? null : Number(row.product_id),
    product_name: row.product_name,
    quantity: Number(row.quantity),
    unit_price: Number(row.unit_price),
    total: Number(row.total),
    customer_user_id:
      row.customer_user_id === null ? null : Number(row.customer_user_id),
    customer_name: row.customer_name,
    customer_phone: row.customer_phone,
    customer_email: row.customer_email,
    sold_at: toIso(row.sold_at),
  };
}

function mapUser(row: UserDbRow): UserRow {
  return {
    id: Number(row.id),
    username: row.username,
    email: row.email,
    name: row.name,
    phone: row.phone,
    avatar_url: row.avatar_url,
    google_sub: row.google_sub,
    role: row.role,
    created_at: toIso(row.created_at),
  };
}

export type ProductListOptions = {
  includeInactive?: boolean;
  category?: string;
  search?: string;
  limit?: number;
  offset?: number;
};

function productWhere(options?: ProductListOptions): {
  sql: string;
  params: unknown[];
} {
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

  return { sql: where.length ? `WHERE ${where.join(" AND ")}` : "", params };
}

export async function listProducts(
  options?: ProductListOptions,
): Promise<ProductWithAvailability[]> {
  const pool = await ensureDb();
  const { sql: where, params } = productWhere(options);
  const paging: string[] = [];

  if (options?.limit !== undefined) {
    params.push(options.limit);
    paging.push(`LIMIT $${params.length}`);
  }
  if (options?.offset !== undefined) {
    params.push(options.offset);
    paging.push(`OFFSET $${params.length}`);
  }

  const sql = `${PRODUCT_SELECT} ${where}
    ORDER BY p.active DESC, p.created_at DESC, p.id DESC
    ${paging.join(" ")}`;

  const { rows } = await pool.query(sql, params);
  return rows.map((row) => mapProduct(row as ProductDbRow));
}

export async function countProducts(options?: ProductListOptions): Promise<number> {
  const pool = await ensureDb();
  const { sql: where, params } = productWhere(options);
  const { rows } = await pool.query<{ count: number }>(
    `SELECT COUNT(*)::int AS count FROM products p ${where}`,
    params,
  );
  return Number(rows[0]?.count ?? 0);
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
  const { rows } = await pool.query<{ name: string }>(
    "SELECT name FROM categories ORDER BY name ASC",
  );
  return rows.map((row) => row.name);
}

export async function listCategorySummaries(): Promise<CategorySummary[]> {
  const pool = await ensureDb();
  const { rows } = await pool.query<{
    id: number;
    name: string;
    product_count: number;
  }>(
    `SELECT c.id, c.name, COUNT(p.id)::int AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category = c.name AND p.active = TRUE
     GROUP BY c.id
     ORDER BY c.name ASC`,
  );
  return rows.map((row) => ({
    id: Number(row.id),
    name: row.name,
    product_count: Number(row.product_count),
  }));
}

export async function listOrders(options?: {
  type?: "order" | "booking";
  status?: "pending" | "completed" | "cancelled";
  userId?: number;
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
  if (options?.userId) {
    params.push(options.userId);
    where.push(`o.user_id = $${params.length}`);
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

export async function getCustomer(id: number): Promise<UserRow | null> {
  const pool = await ensureDb();
  const { rows } = await pool.query(
    `SELECT id, username, email, name, phone, avatar_url, google_sub, role, created_at
     FROM users WHERE id = $1 AND role = 'customer'`,
    [id],
  );
  return rows[0] ? mapUser(rows[0] as UserDbRow) : null;
}

export async function listCustomers(): Promise<CustomerSummary[]> {
  const pool = await ensureDb();
  const { rows } = await pool.query<{
    id: number;
    name: string;
    email: string | null;
    phone: string | null;
    avatar_url: string | null;
    orders_count: number;
    completed_count: number;
    total_spent: string | number;
    last_request_at: Date | string | null;
  }>(
    `SELECT u.id, u.name, u.email, u.phone, u.avatar_url,
       COUNT(o.id)::int AS orders_count,
       COUNT(o.id) FILTER (WHERE o.status = 'completed')::int AS completed_count,
       COALESCE(SUM(CASE WHEN o.status = 'completed' THEN o.quantity * o.unit_price ELSE 0 END), 0)::float8 AS total_spent,
       MAX(o.created_at) AS last_request_at
     FROM users u
     LEFT JOIN orders o ON o.user_id = u.id
     WHERE u.role = 'customer'
     GROUP BY u.id
     ORDER BY MAX(o.created_at) DESC NULLS LAST, u.name ASC`,
  );

  return rows.map((row) => ({
    id: Number(row.id),
    name: row.name,
    email: row.email,
    phone: row.phone,
    avatar_url: row.avatar_url,
    orders_count: Number(row.orders_count),
    completed_count: Number(row.completed_count),
    total_spent: Number(row.total_spent),
    last_request_at: row.last_request_at ? toIso(row.last_request_at) : null,
  }));
}

export async function listSales(limit = 200): Promise<SaleRow[]> {
  const pool = await ensureDb();
  const { rows } = await pool.query(
    `SELECT * FROM sales ORDER BY sold_at DESC, id DESC LIMIT $1`,
    [limit],
  );
  return rows.map((row) => mapSale(row as SaleDbRow));
}

export type DashboardStats = {
  activeProducts: number;
  stockUnits: number;
  pendingOrders: number;
  pendingBookings: number;
  completedRevenue: number;
  customers: number;
};

export async function getDashboardStats(): Promise<DashboardStats> {
  const pool = await ensureDb();

  const [products, pendingOrders, pendingBookings, revenue, customers] =
    await Promise.all([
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
        "SELECT COALESCE(SUM(total), 0)::float8 AS total FROM sales",
      ),
      pool.query<{ count: number }>(
        "SELECT COUNT(*)::int AS count FROM users WHERE role = 'customer'",
      ),
    ]);

  return {
    activeProducts: products.rows[0].count,
    stockUnits: products.rows[0].units,
    pendingOrders: pendingOrders.rows[0].count,
    pendingBookings: pendingBookings.rows[0].count,
    completedRevenue: Number(revenue.rows[0].total),
    customers: customers.rows[0].count,
  };
}
