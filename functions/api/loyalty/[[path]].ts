/**
 * IceLux loyalty API (Cloudflare Pages Function).
 *
 * Public:
 *   GET  /api/loyalty/card?id=CARD_ID          customer's card (first name, stamps, rewards)
 *
 * Staff (header "x-staff-pin" must match the STAFF_PIN secret):
 *   POST /api/loyalty/staff/login               check PIN
 *   GET  /api/loyalty/staff/customers?q=        search by name or phone (recent first)
 *   POST /api/loyalty/staff/customers           create card { name, phone?, email?, notes? }
 *   GET  /api/loyalty/staff/customer?id=        full detail and history
 *   POST /api/loyalty/staff/stamp               { id, service?, note? }
 *   POST /api/loyalty/staff/undo-stamp          { stampId }
 *   POST /api/loyalty/staff/redeem              { id, rewardKey }
 *   GET  /api/loyalty/staff/export              CSV backup of all customers
 *
 * Needs a D1 database bound as DB and a secret named STAFF_PIN.
 */
import { LOYALTY } from "../../_lib/rules";
import { ensureSchema, newCardId, isCardId, summarize, type Env, type D1Database } from "../../_lib/db";

type Ctx = { request: Request; env: Env };

const MAX_FAILURES = 8;
const FAILURE_WINDOW_SECONDS = 15 * 60;

const json = (data: unknown, status = 200) =>
    new Response(JSON.stringify(data), {
      status,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
        "x-robots-tag": "noindex, nofollow",
      },
    });

const fail = (status: number, error: string) => json({ ok: false, error }, status);

const clean = (v: unknown, max: number) =>
    typeof v === "string" ? v.trim().slice(0, max) : "";

const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? "";

async function sha256(text: string) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
}

/** Constant-time PIN check with simple per-IP lockout after repeated failures. */
async function checkStaff(request: Request, env: Env, db: D1Database): Promise<Response | null> {
  if (!env.STAFF_PIN || env.STAFF_PIN.length < 6) {
    return fail(503, "Staff access is not set up yet. Add a STAFF_PIN secret in Cloudflare.");
  }
  const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
  const now = Math.floor(Date.now() / 1000);
  const since = now - FAILURE_WINDOW_SECONDS;

  const recent = await db.prepare("SELECT COUNT(*) AS n FROM auth_failures WHERE ip = ? AND ts > ?")
      .bind(ip, since).first<{ n: number }>();
  if ((recent?.n ?? 0) >= MAX_FAILURES) {
    return fail(429, "Too many incorrect PIN attempts. Try again in 15 minutes.");
  }

  const given = request.headers.get("x-staff-pin") ?? "";
  const [a, b] = await Promise.all([sha256(given), sha256(env.STAFF_PIN)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];

  if (diff !== 0) {
    await db.batch([
      db.prepare("INSERT INTO auth_failures (ip, ts) VALUES (?, ?)").bind(ip, now),
      db.prepare("DELETE FROM auth_failures WHERE ts < ?").bind(since),
    ]);
    return fail(401, "Incorrect PIN.");
  }
  return null;
}

async function cardSummary(db: D1Database, id: string) {
  const [count, redeemed] = await Promise.all([
    db.prepare("SELECT COUNT(*) AS n FROM stamps WHERE customer_id = ?").bind(id).first<{ n: number }>(),
    db.prepare("SELECT reward_key, COUNT(*) AS n FROM redemptions WHERE customer_id = ? GROUP BY reward_key")
        .bind(id).all<{ reward_key: string; n: number }>(),
  ]);
  const byKey: Record<string, number> = {};
  for (const r of redeemed.results) byKey[r.reward_key] = r.n;
  return summarize(count?.n ?? 0, byKey);
}

const program = () => ({
  programName: LOYALTY.programName,
  memberPerk: LOYALTY.memberPerk,
  services: LOYALTY.services,
});

export async function onRequest({ request, env }: Ctx): Promise<Response> {
  const db = env.DB;
  if (!db) return fail(503, "Loyalty database is not connected yet. Bind a D1 database named DB in Cloudflare.");

  try {
    await ensureSchema(db);
    const url = new URL(request.url);
    const route = url.pathname.replace(/^\/api\/loyalty\/?/, "").replace(/\/$/, "");
    const method = request.method.toUpperCase();
    const body = async () => (method === "POST" ? ((await request.json().catch(() => ({}))) as Record<string, unknown>) : {});

    /* ── Public: customer card ─────────────────────────────── */
    if (route === "card" && method === "GET") {
      const id = url.searchParams.get("id");
      if (!isCardId(id)) return fail(404, "Card not found.");
      const customer = await db.prepare("SELECT name, created_at FROM customers WHERE id = ?")
          .bind(id).first<{ name: string; created_at: string }>();
      if (!customer) return fail(404, "Card not found.");
      const visits = await db.prepare("SELECT created_at FROM stamps WHERE customer_id = ? ORDER BY id DESC LIMIT 5")
          .bind(id).all<{ created_at: string }>();
      return json({
        ok: true,
        ...program(),
        firstName: firstName(customer.name),
        memberSince: customer.created_at,
        recentVisits: visits.results.map((v) => v.created_at),
        ...(await cardSummary(db, id)),
      });
    }

    /* ── Staff routes ──────────────────────────────────────── */
    if (!route.startsWith("staff/")) return fail(404, "Not found.");
    const denied = await checkStaff(request, env, db);
    if (denied) return denied;
    const action = route.slice("staff/".length);

    if (action === "login" && method === "POST") {
      return json({ ok: true, ...program(), cardSize: LOYALTY.cardSize, rewards: LOYALTY.rewards });
    }

    if (action === "customers" && method === "GET") {
      const q = clean(url.searchParams.get("q"), 60);
      const digits = q.replace(/\D/g, "");
      const like = `%${q}%`;
      const rows = await db.prepare(
          `SELECT c.id, c.name, c.phone, c.created_at,
                  (SELECT COUNT(*) FROM stamps s WHERE s.customer_id = c.id) AS stamps,
                  (SELECT MAX(created_at) FROM stamps s WHERE s.customer_id = c.id) AS last_visit
           FROM customers c
           WHERE (? = '' OR c.name LIKE ? OR c.email LIKE ?
                  OR (? <> '' AND REPLACE(REPLACE(REPLACE(REPLACE(c.phone,'-',''),' ',''),'(',''),')','') LIKE ?))
           ORDER BY COALESCE(last_visit, c.created_at) DESC
           LIMIT 50`
      ).bind(q, like, like, digits, `%${digits}%`).all();
      return json({ ok: true, customers: rows.results });
    }

    if (action === "customers" && method === "POST") {
      const b = await body();
      const name = clean(b.name, 80);
      if (!name) return fail(400, "Name is required.");
      const id = newCardId();
      await db.prepare("INSERT INTO customers (id, name, phone, email, notes) VALUES (?, ?, ?, ?, ?)")
          .bind(id, name, clean(b.phone, 30) || null, clean(b.email, 120) || null, clean(b.notes, 500) || null).run();
      return json({ ok: true, id });
    }

    if (action === "customer" && method === "GET") {
      const id = url.searchParams.get("id");
      if (!isCardId(id)) return fail(404, "Customer not found.");
      const customer = await db.prepare("SELECT id, name, phone, email, notes, created_at FROM customers WHERE id = ?").bind(id).first();
      if (!customer) return fail(404, "Customer not found.");
      const [stamps, redemptions] = await Promise.all([
        db.prepare("SELECT id, service, note, created_at FROM stamps WHERE customer_id = ? ORDER BY id DESC").bind(id).all(),
        db.prepare("SELECT id, reward_key, reward_title, created_at FROM redemptions WHERE customer_id = ? ORDER BY id DESC").bind(id).all(),
      ]);
      return json({ ok: true, customer, stamps: stamps.results, redemptions: redemptions.results, ...(await cardSummary(db, id)) });
    }

    if (action === "stamp" && method === "POST") {
      const b = await body();
      if (!isCardId(b.id)) return fail(400, "Invalid card.");
      const exists = await db.prepare("SELECT 1 AS x FROM customers WHERE id = ?").bind(b.id).first();
      if (!exists) return fail(404, "Customer not found.");
      await db.prepare("INSERT INTO stamps (customer_id, service, note) VALUES (?, ?, ?)")
          .bind(b.id, clean(b.service, 60) || null, clean(b.note, 300) || null).run();
      return json({ ok: true, ...(await cardSummary(db, b.id)) });
    }

    if (action === "undo-stamp" && method === "POST") {
      const b = await body();
      const stampId = Number(b.stampId);
      if (!Number.isInteger(stampId)) return fail(400, "Invalid stamp.");
      const res = await db.prepare("DELETE FROM stamps WHERE id = ?").bind(stampId).run();
      return json({ ok: true, removed: res.meta.changes ?? 0 });
    }

    if (action === "redeem" && method === "POST") {
      const b = await body();
      if (!isCardId(b.id)) return fail(400, "Invalid card.");
      const reward = LOYALTY.rewards.find((r) => r.key === b.rewardKey);
      if (!reward) return fail(400, "Unknown reward.");
      const summary = await cardSummary(db, b.id);
      const status = summary.rewards.find((r) => r.key === reward.key);
      if (!status || status.available < 1) return fail(409, "This reward isn't available to redeem yet.");
      await db.prepare("INSERT INTO redemptions (customer_id, reward_key, reward_title) VALUES (?, ?, ?)")
          .bind(b.id, reward.key, reward.title).run();
      return json({ ok: true, ...(await cardSummary(db, b.id)) });
    }

    if (action === "export" && method === "GET") {
      const rows = await db.prepare(
          `SELECT c.name, c.phone, c.email, c.created_at,
                  (SELECT COUNT(*) FROM stamps s WHERE s.customer_id = c.id) AS stamps,
                  (SELECT COUNT(*) FROM redemptions r WHERE r.customer_id = c.id) AS rewards_redeemed,
                  c.id AS card_id
           FROM customers c ORDER BY c.created_at`
      ).all<Record<string, unknown>>();
      const cols = ["name", "phone", "email", "created_at", "stamps", "rewards_redeemed", "card_id"];
      // Quote every cell, and neutralize values a spreadsheet would run as a formula.
      const esc = (v: unknown) => {
        let t = String(v ?? "");
        if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`;
        return `"${t.replace(/"/g, '""')}"`;
      };
      const csv = [cols.join(","), ...rows.results.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
      return new Response(csv, {
        headers: {
          "content-type": "text/csv; charset=utf-8",
          "content-disposition": `attachment; filename="icelux-loyalty-${new Date().toISOString().slice(0, 10)}.csv"`,
          "cache-control": "no-store",
        },
      });
    }

    return fail(404, "Not found.");
  } catch (err) {
    console.error("loyalty api error", err);
    return fail(500, "Something went wrong. Please try again.");
  }
}
