/**
 * Quote-request photo storage (Cloudflare Pages Function + D1).
 *
 * Formspree's free plan can't take file uploads, so the contact form uploads each
 * photo here first (already resized in the browser) and the quote email carries
 * a private link to each one.
 *
 *   POST /api/quote-photos           raw image body (JPEG, PNG or WebP, max ~1.8 MB) → { ok, url }
 *   GET  /api/quote-photos/PHOTO_ID  the image
 *
 * Uses the same D1 database binding (DB) as the loyalty program.
 * Photos are deleted automatically after RETENTION_DAYS.
 */
import { newCardId as newPhotoId, isCardId as isPhotoId, type Env, type D1Database } from "../../_lib/db";

type Ctx = { request: Request; env: Env };

const MAX_BYTES = 1_800_000;          // D1 rows are capped at 2 MB
const MAX_UPLOADS_PER_HOUR = 30;      // per IP
const RETENTION_DAYS = 120;

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS quote_photos (
     id TEXT PRIMARY KEY,
     content_type TEXT NOT NULL,
     data BLOB NOT NULL,
     created_at TEXT NOT NULL DEFAULT (datetime('now'))
   )`,
  `CREATE TABLE IF NOT EXISTS quote_photo_uploads (ip TEXT NOT NULL, ts INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_quote_photo_uploads ON quote_photo_uploads(ip, ts)`,
  `CREATE INDEX IF NOT EXISTS idx_quote_photos_created ON quote_photos(created_at)`,
];

let ready = false;
async function ensureSchema(db: D1Database) {
  if (ready) return;
  await db.batch(SCHEMA.map((s) => db.prepare(s)));
  ready = true;
}

const json = (data: unknown, status = 200) =>
    new Response(JSON.stringify(data), {
      status,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" },
    });

/** Identify the image from its first bytes; never trust the declared type. */
function sniff(b: Uint8Array): string | null {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b.length > 12 && String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP") return "image/webp";
  return null;
}

export async function onRequest({ request, env }: Ctx): Promise<Response> {
  const db = env.DB;
  if (!db) return json({ ok: false, error: "Photo storage is not connected." }, 503);

  try {
    await ensureSchema(db);
    const url = new URL(request.url);
    const id = url.pathname.replace(/^\/api\/quote-photos\/?/, "").replace(/\/$/, "");
    const method = request.method.toUpperCase();

    /* ── Serve a photo ─────────────────────────────────────── */
    if (method === "GET" && id) {
      if (!isPhotoId(id)) return new Response("Not found", { status: 404 });
      const row = await db.prepare("SELECT content_type, data FROM quote_photos WHERE id = ?")
          .bind(id).first<{ content_type: string; data: ArrayBuffer | number[] }>();
      if (!row) return new Response("This photo has expired or doesn't exist.", { status: 404 });
      const bytes = row.data instanceof ArrayBuffer ? new Uint8Array(row.data) : new Uint8Array(row.data);
      return new Response(bytes, {
        headers: {
          "content-type": row.content_type,
          "cache-control": "private, max-age=86400",
          "x-content-type-options": "nosniff",
          "x-robots-tag": "noindex, nofollow",
          "content-disposition": "inline",
        },
      });
    }

    /* ── Upload a photo ────────────────────────────────────── */
    if (method === "POST" && !id) {
      const declared = Number(request.headers.get("content-length") ?? "0");
      if (declared > MAX_BYTES) return json({ ok: false, error: "Photo is too large." }, 413);

      const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
      const now = Math.floor(Date.now() / 1000);
      const recent = await db.prepare("SELECT COUNT(*) AS n FROM quote_photo_uploads WHERE ip = ? AND ts > ?")
          .bind(ip, now - 3600).first<{ n: number }>();
      if ((recent?.n ?? 0) >= MAX_UPLOADS_PER_HOUR) return json({ ok: false, error: "Too many uploads. Try again later." }, 429);

      const bytes = new Uint8Array(await request.arrayBuffer());
      if (bytes.length === 0 || bytes.length > MAX_BYTES) return json({ ok: false, error: "Photo is too large." }, 413);
      const type = sniff(bytes);
      if (!type) return json({ ok: false, error: "Only JPEG, PNG or WebP photos are accepted." }, 415);

      const photoId = newPhotoId();
      await db.batch([
        db.prepare("INSERT INTO quote_photos (id, content_type, data) VALUES (?, ?, ?)").bind(photoId, type, bytes),
        db.prepare("INSERT INTO quote_photo_uploads (ip, ts) VALUES (?, ?)").bind(ip, now),
        db.prepare("DELETE FROM quote_photo_uploads WHERE ts < ?").bind(now - 3600),
        db.prepare(`DELETE FROM quote_photos WHERE created_at < datetime('now', '-${RETENTION_DAYS} days')`),
      ]);
      return json({ ok: true, url: `${url.origin}/api/quote-photos/${photoId}` });
    }

    return json({ ok: false, error: "Not found." }, 404);
  } catch (err) {
    console.error("quote-photos error", err);
    return json({ ok: false, error: "Something went wrong." }, 500);
  }
}
