"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Car, Gift } from "lucide-react";

/* ─── Style constants ────────────────────────────────────────── */
export const BG          = "#050912";
export const BG2         = "#07101C";
export const BG3         = "#09111F";
export const CARD_BG     = "#0A1A2E";
export const ICE         = "#0BBFFF";
export const ICE_LIGHT   = "#8EDFFF";
export const TEXT        = "#EAF8FF";
export const MUTED       = "#8CA9BD";
export const BORDER      = "1px solid rgba(43,203,255,0.18)";
export const BORDER_GLOW = "1px solid rgba(43,203,255,0.45)";
export const FONT_DISPLAY = "var(--font-display,serif)";

export const inputStyle: React.CSSProperties = {
  width: "100%", background: BG2, border: BORDER, borderRadius: "0.75rem",
  padding: "0.8rem 1rem", color: TEXT, fontSize: "0.9375rem", outline: "none",
};
export const labelStyle: React.CSSProperties = {
  display: "block", color: MUTED, fontSize: "0.7rem", fontWeight: 600,
  letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "0.5rem",
};

/* ─── Types ──────────────────────────────────────────────────── */
export type RewardStatus = {
  key: string; title: string; detail: string; stamps: number;
  earned: number; used: number; available: number; stampsAway: number;
};
export type Summary = {
  totalStamps: number; onCard: number; cardNumber: number; cardSize: number; rewards: RewardStatus[];
};

/* ─── Staff PIN storage ──────────────────────────────────────── */
const PIN_KEY = "icelux-staff-pin";
export function getStaffPin(): string | null {
  try { return sessionStorage.getItem(PIN_KEY) ?? localStorage.getItem(PIN_KEY); } catch { return null; }
}
export function saveStaffPin(pin: string, remember: boolean) {
  try {
    sessionStorage.setItem(PIN_KEY, pin);
    if (remember) localStorage.setItem(PIN_KEY, pin); else localStorage.removeItem(PIN_KEY);
  } catch { /* storage unavailable: PIN lives in memory only */ }
}
export function clearStaffPin() {
  try { sessionStorage.removeItem(PIN_KEY); localStorage.removeItem(PIN_KEY); } catch { /* ignore */ }
}

/* ─── API helper ─────────────────────────────────────────────── */
export async function api<T = Record<string, unknown>>(
    path: string, opts: { method?: string; body?: unknown; pin?: string | null } = {}
): Promise<T & { ok: boolean; error?: string; status: number }> {
  try {
    const res = await fetch(`/api/loyalty/${path}`, {
      method: opts.method ?? (opts.body ? "POST" : "GET"),
      headers: {
        ...(opts.body ? { "content-type": "application/json" } : {}),
        ...(opts.pin ? { "x-staff-pin": opts.pin } : {}),
      },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({ ok: false, error: "The loyalty system isn't available right now." }));
    return { ...data, status: res.status };
  } catch {
    return { ok: false, error: "Couldn't reach the loyalty system. Check your connection.", status: 0 } as T & { ok: boolean; error?: string; status: number };
  }
}

export const cardUrl = (id: string) =>
    `${typeof window !== "undefined" ? window.location.origin : "https://iceluxdetailing.com"}/loyalty/card/?id=${id}`;

export function formatDate(iso: string | null | undefined) {
  if (!iso) return "";
  const d = new Date(iso.includes("T") ? iso : iso.replace(" ", "T") + "Z");
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

/* ─── QR code ────────────────────────────────────────────────── */
export function QR({ value, size = 200 }: { value: string; size?: number }) {
  const [src, setSrc] = useState<string>("");
  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(value, { width: size * 2, margin: 1, color: { dark: "#050912", light: "#FFFFFF" }, errorCorrectionLevel: "M" })
        .then((url) => { if (alive) setSrc(url); })
        .catch(() => { if (alive) setSrc(""); });
    return () => { alive = false; };
  }, [value, size]);
  return (
      <div style={{ width: size, height: size, background: "#fff", borderRadius: "0.75rem", padding: "0.5rem", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {src && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt="QR code for this rewards card" width={size - 16} height={size - 16} style={{ display: "block", width: "100%", height: "100%" }} />
        )}
      </div>
  );
}

/* ─── Stamp grid ─────────────────────────────────────────────── */
export function StampGrid({ summary }: { summary: Summary }) {
  const milestones = new Set(summary.rewards.map((r) => r.stamps));
  const cols = summary.cardSize <= 5 ? summary.cardSize : Math.ceil(summary.cardSize / 2);
  return (
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: "0.625rem" }}>
        {Array.from({ length: summary.cardSize }, (_, i) => {
          const n = i + 1;
          const filled = n <= summary.onCard;
          const milestone = milestones.has(n);
          return (
              <div key={n} aria-label={`Stamp ${n}${filled ? " earned" : ""}${milestone ? ", reward" : ""}`}
                   style={{
                     aspectRatio: "1 / 1", borderRadius: "9999px", display: "flex", alignItems: "center", justifyContent: "center", position: "relative",
                     background: filled ? `radial-gradient(circle at 30% 30%, ${ICE_LIGHT}, ${ICE})` : BG2,
                     border: filled ? "none" : milestone ? `1.5px dashed ${ICE}` : "1px solid rgba(43,203,255,0.22)",
                     boxShadow: filled ? "0 0 18px rgba(11,191,255,0.35)" : "none",
                   }}>
                {filled
                    ? <Car size={18} color={BG} strokeWidth={2.25} />
                    : milestone
                        ? <Gift size={16} color={ICE} />
                        : <span style={{ color: "rgba(140,169,189,0.55)", fontSize: "0.75rem", fontWeight: 600 }}>{n}</span>}
              </div>
          );
        })}
      </div>
  );
}

/* ─── Small UI pieces ────────────────────────────────────────── */
export function Notice({ tone = "error", children }: { tone?: "error" | "info" | "success"; children: React.ReactNode }) {
  const c = tone === "error"
      ? { fg: "#FF9A9A", bg: "rgba(255,90,90,0.08)", bd: "rgba(255,90,90,0.25)" }
      : tone === "success"
          ? { fg: "#7FF0C0", bg: "rgba(60,220,150,0.08)", bd: "rgba(60,220,150,0.25)" }
          : { fg: ICE_LIGHT, bg: "rgba(11,191,255,0.06)", bd: "rgba(11,191,255,0.25)" };
  return (
      <p role={tone === "error" ? "alert" : "status"} style={{ color: c.fg, background: c.bg, border: `1px solid ${c.bd}`, borderRadius: "0.75rem", padding: "0.75rem 1rem", fontSize: "0.875rem", lineHeight: 1.55 }}>
        {children}
      </p>
  );
}
