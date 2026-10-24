import { Client } from "pg";
import fs from "node:fs/promises";
import path from "node:path";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}

const sslMode = new URL(connectionString).searchParams.get("sslmode");
const client = new Client({
  connectionString,
  ssl:
    sslMode === "require" ||
    sslMode === "verify-ca" ||
    sslMode === "verify-full"
      ? { rejectUnauthorized: false }
      : undefined,
});

const backupsDir = path.join(process.cwd(), "backups");
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const destination = path.join(backupsDir, `dra-vera-${stamp}.json`);

await fs.mkdir(backupsDir, { recursive: true });
await client.connect();

try {
  const users = await client.query("SELECT * FROM users ORDER BY id");
  const categories = await client.query("SELECT * FROM categories ORDER BY id");
  const products = await client.query("SELECT * FROM products ORDER BY id");
  const orders = await client.query("SELECT * FROM orders ORDER BY id");
  const sales = await client.query("SELECT * FROM sales ORDER BY id");
  const images = await client.query(
    "SELECT id, mime, encode(data, 'base64') AS data, created_at FROM images ORDER BY id",
  );

  const payload = {
    exportedAt: new Date().toISOString(),
    users: users.rows,
    categories: categories.rows,
    products: products.rows,
    orders: orders.rows,
    sales: sales.rows,
    images: images.rows,
  };

  await fs.writeFile(destination, JSON.stringify(payload, null, 2));

  const entries = await fs.readdir(backupsDir, { withFileTypes: true });
  const backups = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => entry.name)
    .sort()
    .reverse();

  for (const old of backups.slice(14)) {
    await fs.rm(path.join(backupsDir, old), { force: true });
  }

  console.log(`Backup written to ${destination}`);
} finally {
  await client.end();
}
