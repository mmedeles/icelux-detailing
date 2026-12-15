import { LOYALTY } from "./rules";

/* ─── Minimal Cloudflare types (avoids an extra dependency) ───── */
export interface D1Result<T = Record<string, unknown>> { results: T[]; meta: { last_row_id?: number; changes?: number } }
export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  run(): Promise<D1Result>;
}
export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<D1Result[]>;
}
export interface Env {
  DB?: D1Database;
  STAFF_PIN?: string;
}

/* ─── Schema (created automatically on first request) ─────────── */
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS customers (
     id TEXT PRIMARY KEY,
     name TEXT NOT NULL,
     phone TEXT,
     email TEXT,
     notes TEXT,
     created_at TEXT NOT NULL DEFAULT (datetime('now'))
   )`,
  `CREATE TABLE IF NOT EXISTS stamps (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     customer_id TEXT NOT NULL REFERENCES customers(id),
     service TEXT,
     note TEXT,
     created_at TEXT NOT NULL DEFAULT (datetime('now'))
   )`,
  `CREATE TABLE IF NOT EXISTS redemptions (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     customer_id TEXT NOT NULL REFERENCES customers(id),
     reward_key TEXT NOT NULL,
     reward_title TEXT NOT NULL,
     created_at TEXT NOT NULL DEFAULT (datetime('now'))
   )`,
  `CREATE TABLE IF NOT EXISTS auth_failures (
     ip TEXT NOT NULL,
     ts INTEGER NOT NULL
   )`,
  `CREATE INDEX IF NOT EXISTS idx_stamps_customer ON stamps(customer_id)`,
  `CREATE INDEX IF NOT EXISTS idx_redemptions_customer ON redemptions(customer_id)`,
  `CREATE INDEX IF NOT EXISTS idx_auth_failures_ip ON auth_failures(ip, ts)`,
];

let schemaReady = false;
export async function ensureSchema(db: D1Database) {
  if (schemaReady) return;
  await db.batch(SCHEMA.map((s) => db.prepare(s)));
  schemaReady = true;
}

/* ─── Helpers ─────────────────────────────────────────────────── */
/** 128-bit random, URL-safe card ID. Unguessable, so the card link itself is the key. */
export function newCardId(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export const isCardId = (id: unknown): id is string =>
    typeof id === "string" && /^[A-Za-z0-9_-]{20,32}$/.test(id);

/** Card progress and reward status, computed from stamp and redemption counts. */
export function summarize(totalStamps: number, redeemedByKey: Record<string, number>) {
  const size = LOYALTY.cardSize;
  const completedCards = Math.floor(totalStamps / size);
  let onCard = totalStamps % size;
  let cardNumber = completedCards + 1;
  // A just-filled card shows as full rather than empty.
  if (totalStamps > 0 && onCard === 0) { onCard = size; cardNumber = completedCards; }

  const rewards = LOYALTY.rewards.map((r) => {
    // Times this reward has been earned across all cards so far.
    const earned = totalStamps >= r.stamps ? Math.floor((totalStamps - r.stamps) / size) + 1 : 0;
    const used = redeemedByKey[r.key] ?? 0;
    return {
      key: r.key, title: r.title, detail: r.detail, stamps: r.stamps,
      earned, used, available: Math.max(0, earned - used),
      stampsAway: onCard >= r.stamps ? 0 : r.stamps - onCard,
    };
  });

  return { totalStamps, onCard, cardNumber, cardSize: size, rewards };
}
