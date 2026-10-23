import { ensureDb } from "@/lib/db";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path: segments } = await params;

  if (segments.length !== 1 || !/^\d+$/.test(segments[0])) {
    return new Response("Not found", { status: 404 });
  }

  const pool = await ensureDb();
  const { rows } = await pool.query<{ mime: string; data: Buffer }>(
    "SELECT mime, data FROM images WHERE id = $1",
    [Number(segments[0])],
  );
  const image = rows[0];

  if (!image) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(new Uint8Array(image.data), {
    headers: {
      "Content-Type": image.mime,
      "Content-Length": String(image.data.byteLength),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
