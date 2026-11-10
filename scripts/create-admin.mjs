import { Client } from "pg";
import { randomBytes, scryptSync } from "node:crypto";

const [usernameArg, password] = process.argv.slice(2);
const username = (
  usernameArg ||
  process.env.ADMIN_USERNAME ||
  process.env.ADMIN_EMAIL ||
  "admin"
).trim();

if (!password) {
  console.error("Usage: npm run create-admin -- <username> <password>");
  process.exit(1);
}

if (password.length < 8) {
  console.error("Password must be at least 8 characters long.");
  process.exit(1);
}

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

const salt = randomBytes(16).toString("hex");
const hash = scryptSync(password, salt, 64).toString("hex");
const stored = `${salt}:${hash}`;

await client.connect();

try {
  await client.query(`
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
  `);

  const existing = await client.query(
    "SELECT id FROM users WHERE role = 'admin' ORDER BY id LIMIT 1",
  );

  if (existing.rows[0]) {
    await client.query(
      `UPDATE users
       SET username = $1, email = NULL, role = 'admin', password_hash = $2
       WHERE id = $3`,
      [username, stored, existing.rows[0].id],
    );
  } else {
    await client.query(
      `INSERT INTO users (username, email, name, role, password_hash)
       VALUES ($1, NULL, 'Administrator', 'admin', $2)
       ON CONFLICT (username) DO UPDATE
         SET role = 'admin', password_hash = EXCLUDED.password_hash`,
      [username, stored],
    );
  }

  console.log(`Admin "${username}" is ready. Sign in at /account/login with username + password.`);
} finally {
  await client.end();
}
