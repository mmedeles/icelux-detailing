"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Lock, LogOut, Download, UserPlus, Search, Plus, Gift, Copy, Check, MessageSquare,
  ExternalLink, Undo2, ChevronLeft, QrCode, Phone,
} from "lucide-react";
import {
  BG, BG2, BG3, CARD_BG, ICE, ICE_LIGHT, TEXT, MUTED, BORDER, BORDER_GLOW, FONT_DISPLAY,
  inputStyle, labelStyle, api, cardUrl, formatDate, getStaffPin, saveStaffPin, clearStaffPin,
  QR, StampGrid, Notice, type Summary,
} from "../_shared";

type Program = { programName: string; memberPerk: string | null; services: string[] };
type CustomerRow = { id: string; name: string; phone: string | null; created_at: string; stamps: number; last_visit: string | null };
type Detail = Summary & {
  customer: { id: string; name: string; phone: string | null; email: string | null; notes: string | null; created_at: string };
  stamps: { id: number; service: string | null; note: string | null; created_at: string }[];
  redemptions: { id: number; reward_key: string; reward_title: string; created_at: string }[];
};

const card: React.CSSProperties = { background: BG3, border: BORDER, borderRadius: "1rem", padding: "1.5rem" };
const btnBase: React.CSSProperties = { borderRadius: "9999px", fontWeight: 600, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", cursor: "pointer" };

export default function StaffPage() {
  const [pin, setPin] = useState<string | null>(null);
  const [program, setProgram] = useState<Program | null>(null);
  const [checking, setChecking] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const verify = useCallback(async (candidate: string) => {
    const res = await api<Program>("staff/login", { body: {}, pin: candidate });
    if (res.ok) { setProgram(res); setPin(candidate); return null; }
    return res.error ?? "Couldn't sign in.";
  }, []);

  useEffect(() => {
    const t = setTimeout(async () => {
      const params = new URLSearchParams(window.location.search);
      setSelectedId(params.get("id"));
      const saved = getStaffPin();
      if (saved && !(await verify(saved))) { setChecking(false); return; }
      if (saved) clearStaffPin();
      setChecking(false);
    }, 0);
    return () => clearTimeout(t);
  }, [verify]);

  const logout = () => { clearStaffPin(); setPin(null); setProgram(null); };

  return (
      <section style={{ background: BG, minHeight: "80vh", padding: "2.5rem 1rem 5rem" }}>
        <div style={{ maxWidth: "64rem", margin: "0 auto" }}>
          {checking ? (
              <p style={{ color: MUTED, textAlign: "center", padding: "4rem 0" }}>Loading...</p>
          ) : !pin || !program ? (
              <Login onLogin={async (p, remember) => {
                const err = await verify(p);
                if (!err) saveStaffPin(p, remember);
                return err;
              }} />
          ) : (
              <Dashboard pin={pin} program={program} onLogout={logout} selectedId={selectedId} setSelectedId={setSelectedId} />
          )}
        </div>
      </section>
  );
}

/* ══ Login ═════════════════════════════════════════════════════ */
function Login({ onLogin }: { onLogin: (pin: string, remember: boolean) => Promise<string | null> }) {
  const [value, setValue] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
      <form onSubmit={async (e) => { e.preventDefault(); setBusy(true); setError((await onLogin(value, remember)) ?? ""); setBusy(false); }}
            style={{ ...card, maxWidth: "24rem", margin: "3rem auto", background: CARD_BG, border: BORDER_GLOW, display: "flex", flexDirection: "column", gap: "1rem" }}>
        <div style={{ textAlign: "center" }}>
          <Lock size={26} color={ICE} style={{ margin: "0 auto 0.75rem" }} />
          <h1 style={{ fontFamily: FONT_DISPLAY, color: TEXT, fontSize: "1.75rem", fontWeight: 700 }}>Rewards Staff</h1>
          <p style={{ color: MUTED, fontSize: "0.875rem" }}>Enter the staff PIN to manage loyalty cards.</p>
        </div>
        <div>
          <label style={labelStyle} htmlFor="pin">Staff PIN</label>
          <input id="pin" type="password" autoComplete="current-password" required value={value} onChange={(e) => setValue(e.target.value)} style={inputStyle} />
        </div>
        <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: MUTED, fontSize: "0.8125rem", cursor: "pointer" }}>
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} style={{ accentColor: ICE }} />
          Keep me signed in on this device
        </label>
        {error && <Notice>{error}</Notice>}
        <button type="submit" disabled={busy} className="btn-ice" style={{ ...btnBase, padding: "0.9rem", opacity: busy ? 0.6 : 1 }}>
          {busy ? "Checking..." : "Sign In"}
        </button>
      </form>
  );
}

/* ══ Dashboard ═════════════════════════════════════════════════ */
function Dashboard({ pin, program, onLogout, selectedId, setSelectedId }: {
  pin: string; program: Program; onLogout: () => void;
  selectedId: string | null; setSelectedId: (id: string | null) => void;
}) {
  const select = (id: string | null) => {
    setSelectedId(id);
    const url = id ? `/loyalty/staff/?id=${id}` : "/loyalty/staff/";
    window.history.replaceState(null, "", url);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const exportCsv = async () => {
    const res = await fetch("/api/loyalty/staff/export", { headers: { "x-staff-pin": pin } });
    if (!res.ok) { alert("Export failed."); return; }
    const blob = await res.blob();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `icelux-loyalty-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
      <>
        <header style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "1rem", marginBottom: "1.75rem" }}>
          <div>
            <p style={{ color: ICE, fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase" }}>Staff</p>
            <h1 style={{ fontFamily: FONT_DISPLAY, color: TEXT, fontSize: "2rem", fontWeight: 700 }}>{program.programName}</h1>
          </div>
          <div style={{ display: "flex", gap: "0.625rem" }}>
            <button onClick={exportCsv} className="btn-outline-ice" style={{ ...btnBase, padding: "0.55rem 1rem", fontSize: "0.8125rem", background: "transparent" }}>
              <Download size={14} /> Export
            </button>
            <button onClick={onLogout} className="btn-outline-ice" style={{ ...btnBase, padding: "0.55rem 1rem", fontSize: "0.8125rem", background: "transparent" }}>
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </header>

        {selectedId ? (
            <CustomerDetail id={selectedId} pin={pin} program={program} onBack={() => select(null)} />
        ) : (
            <div className="staff-grid">
              <NewCustomer pin={pin} onCreated={(id) => select(id)} />
              <CustomerList pin={pin} onSelect={(id) => select(id)} />
            </div>
        )}

        <style>{`
          .staff-grid { display: grid; grid-template-columns: 1fr; gap: 1.25rem; align-items: start; }
          .detail-grid { display: grid; grid-template-columns: 1fr; gap: 1.25rem; align-items: start; }
          @media (min-width: 860px) {
            .staff-grid { grid-template-columns: 2fr 3fr; }
            .detail-grid { grid-template-columns: 3fr 2fr; }
          }
          .stamp-inputs { display: grid; grid-template-columns: 1fr; gap: 0.625rem; }
          @media (min-width: 480px) { .stamp-inputs { grid-template-columns: 1fr 1fr; } }
        `}</style>
      </>
  );
}

/* ══ New customer ══════════════════════════════════════════════ */
function NewCustomer({ pin, onCreated }: { pin: string; onCreated: (id: string) => void }) {
  const [f, setF] = useState({ name: "", phone: "", email: "", notes: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError("");
    const res = await api<{ id: string }>("staff/customers", { body: f, pin });
    setBusy(false);
    if (res.ok) { setF({ name: "", phone: "", email: "", notes: "" }); onCreated(res.id); }
    else setError(res.error ?? "Couldn't create the card.");
  };
  return (
      <form onSubmit={submit} style={{ ...card, display: "flex", flexDirection: "column", gap: "0.875rem" }}>
        <h2 style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: TEXT, fontWeight: 700, fontSize: "1.0625rem" }}>
          <UserPlus size={18} color={ICE} /> New Rewards Card
        </h2>
        <div>
          <label style={labelStyle} htmlFor="n-name">Customer Name *</label>
          <input id="n-name" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} style={inputStyle} placeholder="First and last name" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="n-phone">Phone</label>
          <input id="n-phone" type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} style={inputStyle} placeholder="To text them their card" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="n-email">Email</label>
          <input id="n-email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} style={inputStyle} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="n-notes">Notes</label>
          <input id="n-notes" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} style={inputStyle} placeholder="Vehicle, preferences..." />
        </div>
        {error && <Notice>{error}</Notice>}
        <button type="submit" disabled={busy} className="btn-ice" style={{ ...btnBase, padding: "0.85rem", opacity: busy ? 0.6 : 1 }}>
          <Plus size={16} /> {busy ? "Creating..." : "Create Card"}
        </button>
      </form>
  );
}

/* ══ Customer list / search ════════════════════════════════════ */
function CustomerList({ pin, onSelect }: { pin: string; onSelect: (id: string) => void }) {
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<CustomerRow[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const t = setTimeout(async () => {
      const res = await api<{ customers: CustomerRow[] }>(`staff/customers?q=${encodeURIComponent(q)}`, { pin });
      if (res.ok) { setRows(res.customers); setError(""); } else setError(res.error ?? "Couldn't load customers.");
    }, q ? 250 : 0);
    return () => clearTimeout(t);
  }, [q, pin]);

  return (
      <div style={card}>
        <h2 style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: TEXT, fontWeight: 700, fontSize: "1.0625rem", marginBottom: "0.875rem" }}>
          <Search size={18} color={ICE} /> Customers
        </h2>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, phone, or email" aria-label="Search customers" style={{ ...inputStyle, marginBottom: "0.875rem" }} />
        {error && <Notice>{error}</Notice>}
        {rows && rows.length === 0 && <p style={{ color: MUTED, fontSize: "0.875rem", padding: "1rem 0" }}>{q ? "No matches." : "No cards yet. Create the first one."}</p>}
        <ul style={{ display: "flex", flexDirection: "column" }}>
          {rows?.map((r, i) => (
              <li key={r.id}>
                <button onClick={() => onSelect(r.id)}
                        style={{ width: "100%", textAlign: "left", display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.8rem 0.25rem", background: "none", border: "none", borderTop: i === 0 ? "none" : "1px solid rgba(43,203,255,0.1)", cursor: "pointer" }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ color: TEXT, fontWeight: 600, fontSize: "0.9375rem" }}>{r.name}</p>
                    <p style={{ color: MUTED, fontSize: "0.78rem" }}>
                      {r.phone || "No phone"} · {r.last_visit ? `Last visit ${formatDate(r.last_visit)}` : `Joined ${formatDate(r.created_at)}`}
                    </p>
                  </div>
                  <span style={{ color: ICE, fontWeight: 700, fontSize: "0.875rem", whiteSpace: "nowrap" }}>{r.stamps} ★</span>
                </button>
              </li>
          ))}
        </ul>
      </div>
  );
}

/* ══ Customer detail ═══════════════════════════════════════════ */
function CustomerDetail({ id, pin, program, onBack }: { id: string; pin: string; program: Program; onBack: () => void }) {
  const [d, setD] = useState<Detail | null>(null);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  const [service, setService] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);

  const load = useCallback(async () => {
    const res = await api<Detail>(`staff/customer?id=${encodeURIComponent(id)}`, { pin });
    if (res.ok) { setD(res); setError(""); } else setError(res.error ?? "Couldn't load this customer.");
  }, [id, pin]);

  useEffect(() => { const t = setTimeout(load, 0); return () => clearTimeout(t); }, [load]);

  const act = async (path: string, body: unknown, success: string) => {
    setBusy(true); setMsg(null);
    const res = await api(path, { body, pin });
    setBusy(false);
    if (res.ok) { setMsg({ tone: "success", text: success }); await load(); return true; }
    setMsg({ tone: "error", text: res.error ?? "Something went wrong." });
    return false;
  };

  const link = cardUrl(id);
  const copy = async () => { try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* ignore */ } };

  if (error) return (<><BackLink onBack={onBack} /><Notice>{error}</Notice></>);
  if (!d) return <p style={{ color: MUTED, padding: "2rem 0" }}>Loading...</p>;

  const first = d.customer.name.split(/\s+/)[0];
  const smsBody = `Hi ${first}! Here's your ${program.programName} card from IceLux Detailing. Save it to your home screen and show it at each detail to earn stamps: ${link}`;
  const smsHref = d.customer.phone ? `sms:${d.customer.phone.replace(/[^\d+]/g, "")}?&body=${encodeURIComponent(smsBody)}` : null;

  return (
      <>
        <BackLink onBack={onBack} />
        <div className="detail-grid">
          {/* Left: card + actions */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            <div style={{ ...card, background: CARD_BG, border: BORDER_GLOW }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", marginBottom: "1.25rem" }}>
                <div>
                  <h2 style={{ fontFamily: FONT_DISPLAY, color: TEXT, fontSize: "1.75rem", fontWeight: 700, lineHeight: 1.1 }}>{d.customer.name}</h2>
                  <p style={{ color: MUTED, fontSize: "0.8125rem", marginTop: "0.25rem" }}>
                    {d.customer.phone && <a href={`tel:${d.customer.phone}`} style={{ color: ICE_LIGHT }}><Phone size={12} style={{ display: "inline", marginRight: 4 }} />{d.customer.phone}</a>}
                    {d.customer.phone && " · "}Joined {formatDate(d.customer.created_at)}
                  </p>
                  {d.customer.notes && <p style={{ color: MUTED, fontSize: "0.8125rem", marginTop: "0.375rem" }}>{d.customer.notes}</p>}
                </div>
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <p style={{ color: TEXT, fontSize: "1.5rem", fontWeight: 700 }}>{d.onCard}/{d.cardSize}</p>
                  <p style={{ color: MUTED, fontSize: "0.72rem" }}>Card {d.cardNumber} · {d.totalStamps} total</p>
                </div>
              </div>
              <StampGrid summary={d} />

              <div style={{ marginTop: "1.5rem", paddingTop: "1.25rem", borderTop: "1px solid rgba(43,203,255,0.12)", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <div className="stamp-inputs">
                  <select value={service} onChange={(e) => setService(e.target.value)} aria-label="Service" style={{ ...inputStyle, appearance: "none" }}>
                    <option value="">Service (optional)</option>
                    {program.services.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note (optional)" aria-label="Note" style={inputStyle} />
                </div>
                <button disabled={busy} className="btn-ice" style={{ ...btnBase, padding: "0.9rem", fontWeight: 700, opacity: busy ? 0.6 : 1 }}
                        onClick={async () => { if (await act("staff/stamp", { id, service, note }, "Stamp added.")) { setService(""); setNote(""); } }}>
                  <Plus size={17} /> Add Stamp
                </button>
                {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
              </div>
            </div>

            {/* Rewards */}
            <div style={card}>
              <h3 style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: TEXT, fontWeight: 700, marginBottom: "0.875rem" }}><Gift size={17} color={ICE} /> Rewards</h3>
              <ul style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {d.rewards.map((r) => (
                    <li key={r.key} style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      <div style={{ flex: 1 }}>
                        <p style={{ color: TEXT, fontWeight: 600, fontSize: "0.9rem" }}>{r.title} <span style={{ color: MUTED, fontWeight: 400 }}>at {r.stamps} stamps</span></p>
                        <p style={{ color: MUTED, fontSize: "0.75rem" }}>Earned {r.earned} · Used {r.used}{r.stampsAway > 0 ? ` · ${r.stampsAway} away` : ""}</p>
                      </div>
                      <button disabled={busy || r.available < 1} className={r.available > 0 ? "btn-ice" : "btn-outline-ice"}
                              onClick={() => { if (confirm(`Mark "${r.title}" as used for ${first}?`)) act("staff/redeem", { id, rewardKey: r.key }, "Reward marked as used."); }}
                              style={{ ...btnBase, padding: "0.5rem 0.9rem", fontSize: "0.8rem", opacity: r.available > 0 ? 1 : 0.4, background: r.available > 0 ? undefined : "transparent", cursor: r.available > 0 ? "pointer" : "not-allowed" }}>
                        {r.available > 0 ? `Redeem${r.available > 1 ? ` (${r.available})` : ""}` : "Not yet"}
                      </button>
                    </li>
                ))}
              </ul>
            </div>

            {/* History */}
            <div style={card}>
              <h3 style={{ color: TEXT, fontWeight: 700, marginBottom: "0.875rem" }}>History</h3>
              {d.stamps.length === 0 && d.redemptions.length === 0 && <p style={{ color: MUTED, fontSize: "0.875rem" }}>No visits yet.</p>}
              <ul style={{ display: "flex", flexDirection: "column" }}>
                {[
                  ...d.stamps.map((s) => ({ kind: "stamp" as const, id: s.id, when: s.created_at, text: [s.service, s.note].filter(Boolean).join(" · ") || "Stamp" })),
                  ...d.redemptions.map((r) => ({ kind: "reward" as const, id: r.id, when: r.created_at, text: `Redeemed: ${r.reward_title}` })),
                ].sort((a, b) => b.when.localeCompare(a.when)).map((h, i) => (
                    <li key={`${h.kind}-${h.id}`} style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.625rem 0", borderTop: i === 0 ? "none" : "1px solid rgba(43,203,255,0.1)" }}>
                      {h.kind === "stamp" ? <span style={{ color: ICE }}>★</span> : <Gift size={14} color={ICE_LIGHT} />}
                      <div style={{ flex: 1 }}>
                        <p style={{ color: TEXT, fontSize: "0.85rem" }}>{h.text}</p>
                        <p style={{ color: MUTED, fontSize: "0.72rem" }}>{formatDate(h.when)}</p>
                      </div>
                      {h.kind === "stamp" && (
                          <button disabled={busy} onClick={() => { if (confirm("Remove this stamp?")) act("staff/undo-stamp", { stampId: h.id }, "Stamp removed."); }}
                                  aria-label="Remove stamp" style={{ background: "none", border: "none", color: MUTED, cursor: "pointer", display: "flex", alignItems: "center", gap: "0.25rem", fontSize: "0.75rem" }}>
                            <Undo2 size={13} /> Undo
                          </button>
                      )}
                    </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: share the card */}
          <div style={{ ...card, display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <h3 style={{ color: TEXT, fontWeight: 700 }}>Share Their Card</h3>
            <p style={{ color: MUTED, fontSize: "0.8125rem", lineHeight: 1.55 }}>
              Text the link, or show the QR code so they can scan it and save the card to their phone.
            </p>
            {smsHref && (
                <a href={smsHref} className="btn-ice" style={{ ...btnBase, padding: "0.8rem" }}><MessageSquare size={16} /> Text Card Link</a>
            )}
            <button onClick={copy} className="btn-outline-ice" style={{ ...btnBase, padding: "0.75rem", background: "transparent" }}>
              {copied ? <><Check size={15} /> Copied</> : <><Copy size={15} /> Copy Link</>}
            </button>
            <button onClick={() => setShowQr((v) => !v)} className="btn-outline-ice" style={{ ...btnBase, padding: "0.75rem", background: "transparent" }}>
              <QrCode size={15} /> {showQr ? "Hide QR Code" : "Show QR Code"}
            </button>
            {showQr && <div style={{ display: "flex", justifyContent: "center", padding: "0.5rem 0" }}><QR value={link} size={220} /></div>}
            <a href={link} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "0.375rem", color: ICE, fontSize: "0.8125rem", marginTop: "0.25rem" }}>
              <ExternalLink size={13} /> Open their card
            </a>
            <p style={{ color: MUTED, fontSize: "0.72rem", lineHeight: 1.5, wordBreak: "break-all", background: BG2, borderRadius: "0.5rem", padding: "0.5rem 0.625rem" }}>{link}</p>
          </div>
        </div>
      </>
  );
}

function BackLink({ onBack }: { onBack: () => void }) {
  return (
      <button onClick={onBack} style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem", color: ICE, background: "none", border: "none", cursor: "pointer", fontSize: "0.875rem", fontWeight: 600, marginBottom: "1rem" }}>
        <ChevronLeft size={16} /> All customers
      </button>
  );
}

