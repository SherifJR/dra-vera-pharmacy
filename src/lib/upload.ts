import { ensureDb } from "./db";

const MAX_SIZE = 4 * 1024 * 1024;

const allowedTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

export async function saveUploadedImage(file: File | null): Promise<string> {
  if (!file || file.size === 0) return "";

  if (file.size > MAX_SIZE) {
    throw new Error("Image is too large. Maximum size is 4 MB.");
  }

  if (!allowedTypes.has(file.type)) {
    throw new Error("Unsupported image type. Use JPG, PNG, WEBP, GIF or AVIF.");
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const pool = await ensureDb();
  const { rows } = await pool.query<{ id: number }>(
    "INSERT INTO images (mime, data) VALUES ($1, $2) RETURNING id",
    [file.type, bytes],
  );

  return `/uploads/${rows[0].id}`;
}
