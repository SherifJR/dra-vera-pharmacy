import { Pool } from "pg";
import { hashPassword } from "./password";

export type ProductRow = {
  id: number;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  image: string;
  active: boolean;
  created_at: string;
  updated_at: string;
};

export type OrderRow = {
  id: number;
  product_id: number;
  user_id: number | null;
  type: "order" | "booking";
  quantity: number;
  unit_price: number;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  notes: string;
  status: "pending" | "completed" | "cancelled";
  batch_id: string | null;
  created_at: string;
  updated_at: string;
};

export type UserRow = {
  id: number;
  username: string;
  email: string | null;
  name: string;
  phone: string | null;
  avatar_url: string | null;
  google_sub: string | null;
  role: "admin" | "customer";
  created_at: string;
};

export type SaleRow = {
  id: number;
  order_id: number;
  product_id: number | null;
  product_name: string;
  quantity: number;
  unit_price: number;
  total: number;
  customer_user_id: number | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  sold_at: string;
};

const schemaSql = `
  CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL DEFAULT '',
    email TEXT,
    name TEXT NOT NULL DEFAULT '',
    phone TEXT,
    avatar_url TEXT,
    google_sub TEXT,
    role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('admin', 'customer')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  ALTER TABLE users ADD COLUMN IF NOT EXISTS email TEXT;
  ALTER TABLE users ADD COLUMN IF NOT EXISTS name TEXT NOT NULL DEFAULT '';
  ALTER TABLE users ADD COLUMN IF NOT EXISTS phone TEXT;
  ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT;
  ALTER TABLE users ADD COLUMN IF NOT EXISTS google_sub TEXT;
  ALTER TABLE users ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'customer';
  ALTER TABLE users ALTER COLUMN password_hash SET DEFAULT '';

  CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users (email) WHERE email IS NOT NULL;
  CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_sub ON users (google_sub) WHERE google_sub IS NOT NULL;

  CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT 'Other',
    price NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (price >= 0),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    image TEXT NOT NULL DEFAULT '',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    type TEXT NOT NULL DEFAULT 'order' CHECK (type IN ('order', 'booking')),
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    unit_price NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (unit_price >= 0),
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT NOT NULL DEFAULT '',
    address TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pending'
      CHECK (status IN ('pending', 'completed', 'cancelled')),
    batch_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  ALTER TABLE orders ADD COLUMN IF NOT EXISTS user_id INTEGER REFERENCES users(id) ON DELETE SET NULL;
  ALTER TABLE orders ADD COLUMN IF NOT EXISTS unit_price NUMERIC(10, 2);
  ALTER TABLE orders ADD COLUMN IF NOT EXISTS batch_id TEXT;
  UPDATE orders o
    SET unit_price = p.price
    FROM products p
    WHERE o.product_id = p.id AND o.unit_price IS NULL;

  CREATE TABLE IF NOT EXISTS images (
    id SERIAL PRIMARY KEY,
    mime TEXT NOT NULL,
    data BYTEA NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  CREATE TABLE IF NOT EXISTS sales (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
    product_name TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price NUMERIC(10, 2) NOT NULL,
    total NUMERIC(12, 2) NOT NULL,
    customer_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT NOT NULL DEFAULT '',
    sold_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  CREATE INDEX IF NOT EXISTS idx_orders_product ON orders(product_id);
  CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
  CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
  CREATE INDEX IF NOT EXISTS idx_sales_sold_at ON sales(sold_at);
`;

type GlobalDb = {
  __pharmacyPool?: Pool;
  __pharmacyInit?: Promise<void>;
};

const globalForDb = globalThis as unknown as GlobalDb;

function createPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Add your Postgres connection string to the environment.",
    );
  }

  const sslMode = new URL(connectionString).searchParams.get("sslmode");
  const ssl =
    sslMode === "require" ||
    sslMode === "verify-ca" ||
    sslMode === "verify-full"
      ? { rejectUnauthorized: false }
      : undefined;

  return new Pool({
    connectionString,
    max: Number(process.env.DATABASE_POOL_MAX || 5),
    ssl,
  });
}

async function initialize(pool: Pool): Promise<void> {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(738291)");
    await client.query(schemaSql);

    // Preserve categories that existed before categories were managed in admin.
    await client.query(
      `INSERT INTO categories (name)
       SELECT DISTINCT category FROM products WHERE category <> ''
       ON CONFLICT (name) DO NOTHING`,
    );

    const adminEmail = (process.env.ADMIN_EMAIL || "admin@gmail.com").trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (adminPassword) {
      // Migrate the original username-only admin row to the email login.
      await client.query(
        `UPDATE users
         SET email = $1, role = 'admin',
             name = CASE WHEN name = '' THEN 'Administrator' ELSE name END,
             username = $1
         WHERE username = 'admin' AND email IS NULL
           AND NOT EXISTS (SELECT 1 FROM users WHERE email = $1)`,
        [adminEmail],
      );

      await client.query(
        `INSERT INTO users (username, email, name, role, password_hash)
         VALUES ($1, $1, 'Administrator', 'admin', $2)
         ON CONFLICT (email) DO UPDATE
         SET role = 'admin', password_hash = EXCLUDED.password_hash,
             username = EXCLUDED.username`,
        [adminEmail, hashPassword(adminPassword)],
      );
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export function getPool(): Pool {
  if (!globalForDb.__pharmacyPool) {
    globalForDb.__pharmacyPool = createPool();
  }
  return globalForDb.__pharmacyPool;
}

export async function ensureDb(): Promise<Pool> {
  const pool = getPool();

  if (!globalForDb.__pharmacyInit) {
    globalForDb.__pharmacyInit = initialize(pool).catch((error) => {
      globalForDb.__pharmacyInit = undefined;
      throw error;
    });
  }

  await globalForDb.__pharmacyInit;
  return pool;
}
