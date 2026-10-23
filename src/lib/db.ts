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
  type: "order" | "booking";
  quantity: number;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  address: string;
  notes: string;
  status: "pending" | "completed" | "cancelled";
  created_at: string;
  updated_at: string;
};

const sampleProducts = [
  {
    name: "Rose & Shea Hand Soap",
    description:
      "Gentle daily hand soap with rose extract and shea butter. Leaves hands soft and lightly scented.",
    category: "Soaps",
    price: 85,
    stock: 24,
    image: "/products/hand-soap.svg",
  },
  {
    name: "Lavender Body Lotion",
    description:
      "Calming body lotion with lavender oil and vitamin E. Fast absorbing, suitable for all skin types.",
    category: "Skincare",
    price: 160,
    stock: 12,
    image: "/products/lotion.svg",
  },
  {
    name: "Glass Water Bottle 1L",
    description:
      "Borosilicate glass bottle with a leak-proof bamboo lid. BPA free and easy to carry.",
    category: "Bottles",
    price: 120,
    stock: 0,
    image: "/products/water-bottle.svg",
  },
  {
    name: "Antibacterial Hand Sanitizer 500ml",
    description:
      "Alcohol-based hand sanitizer with aloe vera. Kills 99.9% of germs without drying your hands.",
    category: "Sanitizers",
    price: 95,
    stock: 40,
    image: "/products/sanitizer.svg",
  },
  {
    name: "Oatmeal Bath Soap",
    description:
      "Soothing oatmeal soap for sensitive skin. Fragrance free and ideal for daily use.",
    category: "Soaps",
    price: 70,
    stock: 4,
    image: "/products/oatmeal-soap.svg",
  },
  {
    name: "Argan Hair Shampoo",
    description:
      "Nourishing shampoo with argan oil and keratin. Strengthens hair and adds natural shine.",
    category: "Haircare",
    price: 145,
    stock: 18,
    image: "/products/shampoo.svg",
  },
  {
    name: "Thermal Flask 750ml",
    description:
      "Double-wall stainless steel flask. Keeps drinks hot for 12 hours or cold for 24 hours.",
    category: "Bottles",
    price: 220,
    stock: 0,
    image: "/products/thermal-flask.svg",
  },
  {
    name: "Essential Oil Diffuser",
    description:
      "Ultrasonic aroma diffuser with a 300ml tank and warm night light. Whisper quiet operation.",
    category: "Wellness",
    price: 310,
    stock: 7,
    image: "/products/diffuser.svg",
  },
];

const schemaSql = `
  CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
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
    type TEXT NOT NULL DEFAULT 'order' CHECK (type IN ('order', 'booking')),
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT NOT NULL DEFAULT '',
    address TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pending'
      CHECK (status IN ('pending', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  CREATE TABLE IF NOT EXISTS images (
    id SERIAL PRIMARY KEY,
    mime TEXT NOT NULL,
    data BYTEA NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  CREATE INDEX IF NOT EXISTS idx_orders_product ON orders(product_id);
  CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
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

    const userCount = await client.query<{ count: number }>(
      "SELECT COUNT(*)::int AS count FROM users",
    );
    if (userCount.rows[0].count === 0) {
      const username = process.env.ADMIN_USERNAME || "admin";
      const password = process.env.ADMIN_PASSWORD || "pharmacy123";
      await client.query(
        "INSERT INTO users (username, password_hash) VALUES ($1, $2)",
        [username, hashPassword(password)],
      );
    }

    const productCount = await client.query<{ count: number }>(
      "SELECT COUNT(*)::int AS count FROM products",
    );
    if (productCount.rows[0].count === 0) {
      for (const item of sampleProducts) {
        await client.query(
          `INSERT INTO products (name, description, category, price, stock, image)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [
            item.name,
            item.description,
            item.category,
            item.price,
            item.stock,
            item.image,
          ],
        );
      }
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
