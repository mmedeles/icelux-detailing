"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Gift, CheckCircle, Share, Plus, Copy, Check, Clock, Sparkles, ShieldCheck, Settings } from "lucide-react";
import {
  BG, BG2, BG3, CARD_BG, ICE, ICE_LIGHT, TEXT, MUTED, BORDER, BORDER_GLOW, FONT_DISPLAY,
  inputStyle, labelStyle, api, cardUrl, formatDate, getStaffPin, QR, StampGrid, Notice, type Summary,
} from "../_shared";

type CardData = Summary & {
  programName: string; memberPerk: string | null; services: string[];
  firstName: string; memberSince: string; recentVisits: string[];
};

export default function LoyaltyCardPage() {
  const [id, setId] = useState<string | null>(null);
  const [card, setCard] = useState<CardData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [staffPin, setStaffPin] = useState<string | null>(null);

  const load = useCallback(async (cardId: string) => {
    const res = await api<CardData>(`card?id=${encodeURIComponent(cardId)}`);
    if (res.ok) { setCard(res); setError(""); } else setError(res.error ?? "Card not found.");
    setLoading(false);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      const cardId = new URLSearchParams(window.location.search).get("id");
      setStaffPin(getStaffPin());
      if (!cardId) { setError("This link is missing its card ID."); setLoading(false); return; }
      setId(cardId);
      load(cardId);
    }, 0);
    return () => clearTimeout(t);
  }, [load]);

  const copyLink = async () => {
    if (!id) return;
    try { await navigator.clipboard.writeText(cardUrl(id)); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* ignore */ }
  };

  const nextReward = card?.rewards.filter((r) => r.stampsAway > 0).sort((a, b) => a.stampsAway - b.stampsAway)[0];
  const ready = card?.rewards.filter((r) => r.available > 0) ?? [];

  return (
      <section style={{ background: BG, minHeight: "80vh", padding: "3rem 1rem 5rem" }}>
        <div style={{ maxWidth: "30rem", margin: "0 auto", display: "flex", flexDirection: "column", gap: "1.25rem" }}>

          {loading && <p style={{ color: MUTED, textAlign: "center", padding: "4rem 0" }}>Loading your card...</p>}
          {!loading && error && !card && (
              <div style={{ textAlign: "center", padding: "3rem 0" }}>
                <h1 style={{ fontFamily: FONT_DISPLAY, color: TEXT, fontSize: "2rem", fontWeight: 700, marginBottom: "1rem" }}>Card Not Found</h1>
                <p style={{ color: MUTED, marginBottom: "1.5rem" }}>{error} Ask your IceLux detailer to resend your card link.</p>
                <Link href="/" style={{ color: ICE, fontWeight: 600 }}>Go to IceLux Detailing</Link>
              </div>
          )}

          {card && id && (
              <>
                {/* ── The card ─────────────────────────────────── */}
                <div style={{ position: "relative", overflow: "hidden", background: `linear-gradient(145deg, ${CARD_BG} 0%, #071426 60%, #0B2340 100%)`, border: BORDER_GLOW, borderRadius: "1.25rem", padding: "1.5rem", boxShadow: "0 0 60px rgba(11,191,255,0.12)" }}>
                  <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(ellipse 80% 60% at 100% 0%, rgba(11,191,255,0.14) 0%, transparent 60%)" }} />
                  <div style={{ position: "relative", display: "flex", alignItems: "center", gap: "0.875rem", marginBottom: "1.25rem" }}>
                    <Image src="/Logo.png" alt="IceLux Detailing" width={52} height={52} style={{ width: 52, height: 52 }} />
                    <div style={{ flex: 1 }}>
                      <p style={{ color: ICE, fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase" }}>{card.programName}</p>
                      <h1 style={{ fontFamily: FONT_DISPLAY, color: TEXT, fontSize: "1.6rem", fontWeight: 700, lineHeight: 1.15 }}>Hi, {card.firstName}</h1>
                    </div>
                    {card.cardNumber > 1 && (
                        <span style={{ color: ICE_LIGHT, fontSize: "0.7rem", fontWeight: 600, border: BORDER, borderRadius: "9999px", padding: "0.25rem 0.6rem" }}>Card {card.cardNumber}</span>
                    )}
                  </div>

                  <div style={{ position: "relative" }}>
                    <StampGrid summary={card} />
                  </div>

                  <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: "1.25rem" }}>
                    <p style={{ color: TEXT, fontWeight: 700, fontSize: "1.125rem" }}>
                      {card.onCard} <span style={{ color: MUTED, fontWeight: 400, fontSize: "0.875rem" }}>of {card.cardSize} stamps</span>
                    </p>
                    <p style={{ color: MUTED, fontSize: "0.75rem" }}>Member since {formatDate(card.memberSince)}</p>
                  </div>
                  {nextReward && (
                      <p style={{ position: "relative", color: ICE_LIGHT, fontSize: "0.875rem", marginTop: "0.5rem" }}>
                        {nextReward.stampsAway} more {nextReward.stampsAway === 1 ? "stamp" : "stamps"} until: <strong>{nextReward.title}</strong>
                      </p>
                  )}
                </div>

                {/* ── Rewards ready ─────────────────────────────── */}
                {ready.length > 0 && (
                    <div style={{ background: "rgba(11,191,255,0.08)", border: BORDER_GLOW, borderRadius: "1rem", padding: "1.25rem" }}>
                      <p style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: ICE, fontWeight: 700, marginBottom: "0.5rem" }}>
                        <Sparkles size={18} /> You have a reward ready!
                      </p>
                      {ready.map((r) => (
                          <p key={r.key} style={{ color: TEXT, fontSize: "0.9375rem" }}>
                            {r.title}{r.available > 1 ? ` (x${r.available})` : ""}
                          </p>
                      ))}
                      <p style={{ color: MUTED, fontSize: "0.8125rem", marginTop: "0.5rem" }}>Show this card at your next detail to use it.</p>
                    </div>
                )}

                {/* ── Rewards list ──────────────────────────────── */}
                <div style={{ background: BG3, border: BORDER, borderRadius: "1rem", padding: "1.25rem" }}>
                  <h2 style={{ color: TEXT, fontWeight: 700, fontSize: "1rem", marginBottom: "0.75rem" }}>Rewards on Every Card</h2>
                  <ul style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    {card.rewards.map((r) => (
                        <li key={r.key} style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start" }}>
                          <div style={{ width: "2.25rem", height: "2.25rem", flexShrink: 0, borderRadius: "0.625rem", background: "rgba(11,191,255,0.08)", border: BORDER, display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <Gift size={16} color={ICE} />
                          </div>
                          <div style={{ flex: 1 }}>
                            <p style={{ color: TEXT, fontWeight: 600, fontSize: "0.9375rem" }}>{r.title}</p>
                            <p style={{ color: MUTED, fontSize: "0.8rem" }}>{r.detail}</p>
                          </div>
                          <span style={{ flexShrink: 0, fontSize: "0.7rem", fontWeight: 700, color: r.available > 0 ? BG : ICE_LIGHT, background: r.available > 0 ? ICE : "transparent", border: r.available > 0 ? "none" : BORDER, borderRadius: "9999px", padding: "0.25rem 0.6rem", whiteSpace: "nowrap" }}>
                            {r.available > 0 ? "Ready" : `${r.stamps} stamps`}
                          </span>
                        </li>
                    ))}
                  </ul>
                  {card.memberPerk && (
                      <p style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: ICE_LIGHT, fontSize: "0.875rem", marginTop: "1rem", paddingTop: "1rem", borderTop: "1px solid rgba(43,203,255,0.1)" }}>
                        <ShieldCheck size={16} color={ICE} /> Member perk: {card.memberPerk}
                      </p>
                  )}
                </div>

                {/* ── QR for check-in ───────────────────────────── */}
                <div style={{ background: BG3, border: BORDER, borderRadius: "1rem", padding: "1.5rem", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
                  <h2 style={{ color: TEXT, fontWeight: 700, fontSize: "1rem", marginBottom: "0.25rem" }}>Show This at Your Detail</h2>
                  <p style={{ color: MUTED, fontSize: "0.8125rem", marginBottom: "1rem" }}>Your detailer scans it to add your stamp.</p>
                  <QR value={cardUrl(id)} size={190} />
                </div>

                {/* ── Save to phone ─────────────────────────────── */}
                <div style={{ background: BG3, border: BORDER, borderRadius: "1rem", padding: "1.25rem" }}>
                  <h2 style={{ color: TEXT, fontWeight: 700, fontSize: "1rem", marginBottom: "0.75rem" }}>Keep Your Card Handy</h2>
                  <ul style={{ display: "flex", flexDirection: "column", gap: "0.625rem", marginBottom: "1rem" }}>
                    <li style={{ display: "flex", gap: "0.625rem", color: MUTED, fontSize: "0.85rem", lineHeight: 1.5 }}>
                      <Share size={16} color={ICE} style={{ flexShrink: 0, marginTop: "0.125rem" }} />
                      <span><strong style={{ color: TEXT }}>iPhone:</strong> tap the Share button in Safari, then &quot;Add to Home Screen&quot;.</span>
                    </li>
                    <li style={{ display: "flex", gap: "0.625rem", color: MUTED, fontSize: "0.85rem", lineHeight: 1.5 }}>
                      <Plus size={16} color={ICE} style={{ flexShrink: 0, marginTop: "0.125rem" }} />
                      <span><strong style={{ color: TEXT }}>Android:</strong> tap the menu in Chrome, then &quot;Add to Home screen&quot;.</span>
                    </li>
                  </ul>
                  <button onClick={copyLink} className="btn-outline-ice"
                          style={{ width: "100%", padding: "0.75rem", borderRadius: "9999px", fontSize: "0.875rem", fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", background: "transparent", cursor: "pointer" }}>
                    {copied ? <><Check size={15} /> Link Copied</> : <><Copy size={15} /> Copy My Card Link</>}
                  </button>
                </div>

                {/* ── Recent visits ─────────────────────────────── */}
                {card.recentVisits.length > 0 && (
                    <div style={{ background: BG3, border: BORDER, borderRadius: "1rem", padding: "1.25rem" }}>
                      <h2 style={{ color: TEXT, fontWeight: 700, fontSize: "1rem", marginBottom: "0.75rem" }}>Recent Visits</h2>
                      <ul style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                        {card.recentVisits.map((v, i) => (
                            <li key={i} style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: MUTED, fontSize: "0.85rem" }}>
                              <CheckCircle size={14} color={ICE} /> {formatDate(v)}
                            </li>
                        ))}
                      </ul>
                    </div>
                )}

                {/* ── Staff tools (only on a staff device) ──────── */}
                {staffPin && <StaffQuickPanel id={id} pin={staffPin} services={card.services} card={card} onChange={() => load(id)} />}
              </>
          )}
        </div>
      </section>
  );
}

/* ══ Staff quick panel: shows only when this device is signed in as staff ══ */
function StaffQuickPanel({ id, pin, services, card, onChange }: {
  id: string; pin: string; services: string[]; card: CardData; onChange: () => void;
}) {
  const [service, setService] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "error" | "success"; text: string } | null>(null);

  const addStamp = async () => {
    setBusy(true); setMsg(null);
    const res = await api("staff/stamp", { body: { id, service }, pin });
    setBusy(false);
    if (res.ok) { setMsg({ tone: "success", text: "Stamp added." }); setService(""); onChange(); }
    else setMsg({ tone: "error", text: res.error ?? "Couldn't add the stamp." });
  };
  const redeem = async (rewardKey: string, title: string) => {
    if (!confirm(`Mark "${title}" as used?`)) return;
    setBusy(true); setMsg(null);
    const res = await api("staff/redeem", { body: { id, rewardKey }, pin });
    setBusy(false);
    if (res.ok) { setMsg({ tone: "success", text: "Reward marked as used." }); onChange(); }
    else setMsg({ tone: "error", text: res.error ?? "Couldn't redeem the reward." });
  };

  return (
      <div style={{ background: BG2, border: "1px dashed rgba(11,191,255,0.45)", borderRadius: "1rem", padding: "1.25rem" }}>
        <p style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: ICE, fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase", marginBottom: "1rem" }}>
          <Settings size={14} /> Staff Tools
        </p>
        <label style={labelStyle} htmlFor="svc">Service (optional)</label>
        <select id="svc" value={service} onChange={(e) => setService(e.target.value)} style={{ ...inputStyle, appearance: "none", marginBottom: "0.75rem" }}>
          <option value="">Select a service...</option>
          {services.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button onClick={addStamp} disabled={busy} className="btn-ice"
                style={{ width: "100%", padding: "0.85rem", borderRadius: "9999px", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", opacity: busy ? 0.6 : 1 }}>
          <Plus size={16} /> Add Stamp
        </button>
        {card.rewards.filter((r) => r.available > 0).map((r) => (
            <button key={r.key} onClick={() => redeem(r.key, r.title)} disabled={busy} className="btn-outline-ice"
                    style={{ width: "100%", padding: "0.75rem", borderRadius: "9999px", fontWeight: 600, marginTop: "0.625rem", background: "transparent", cursor: "pointer" }}>
              Redeem: {r.title}
            </button>
        ))}
        {msg && <div style={{ marginTop: "0.75rem" }}><Notice tone={msg.tone}>{msg.text}</Notice></div>}
        <Link href={`/loyalty/staff/?id=${id}`} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.375rem", color: MUTED, fontSize: "0.8125rem", marginTop: "0.875rem" }}>
          <Clock size={13} /> Open full history in staff page
        </Link>
      </div>
  );
}
