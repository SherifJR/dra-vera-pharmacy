import { Client } from "pg";
import { randomBytes, scryptSync } from "node:crypto";

const [username, password] = process.argv.slice(2);

if (!username || !password) {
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
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);

  await client.query(
    `INSERT INTO users (username, password_hash) VALUES ($1, $2)
     ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
    [username, stored],
  );

  console.log(`Admin "${username}" is ready. You can sign in at /admin/login.`);
} finally {
  await client.end();
}
