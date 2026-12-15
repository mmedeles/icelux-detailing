"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CheckCircle, ChevronRight, ChevronDown, Phone, AlertTriangle,
  Shield, Droplets, Sparkles, Wind, Truck, ClipboardList,
  PawPrint, Armchair, Layers,
} from "lucide-react";
import { siteConfig } from "@/app/lib/data";
import { allPackages, vehicleSizes } from "@/app/lib/pricing";
import {
  RubberMatIcon, LeatherIcon, InteriorGlowIcon, StainOdorIcon,
  TrimRestoreIcon, EngineBayIcon, SmoothSurfaceIcon,
} from "@/app/components/EnhancementIcons";

/* ─── Style constants ────────────────────────────────────────── */
const BG             = "#050912";
const BG2            = "#07101C";
const BG3            = "#09111F";
const BG4            = "#0B1628";
const ICE            = "#0BBFFF";
const ICE_LIGHT      = "#8EDFFF";
const TEXT           = "#EAF8FF";
const MUTED          = "#8CA9BD";
const BORDER         = "1px solid rgba(43,203,255,0.18)";
const BORDER_GLOW    = "1px solid rgba(43,203,255,0.50)";
const SECTION_BORDER = "1px solid rgba(43,203,255,0.10)";
const FONT_DISPLAY   = "var(--font-display,serif)";

/* ─── Intersection observer ──────────────────────────────────── */
function useInView(threshold = 0.12) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
        ([e]) => { if (e.isIntersecting) { setInView(true); obs.disconnect(); } },
        { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

/* ─── FadeIn ─────────────────────────────────────────────────── */
function FadeIn({
                  children, delay = 0, style: extra = {}, className = "",
                }: {
  children: React.ReactNode;
  delay?: number;
  style?: React.CSSProperties;
  className?: string;
}) {
  const { ref, inView } = useInView();
  return (
      <div ref={ref} className={className} style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(24px)",
        transition: `opacity 0.6s ease ${delay}ms, transform 0.6s ease ${delay}ms`,
        ...extra,
      }}>
        {children}
      </div>
  );
}

/* ─── Section header ─────────────────────────────────────────── */
function SectionHeader({ eyebrow, title, subtitle }: {
  eyebrow: string; title: string; subtitle?: string;
}) {
  return (
      <FadeIn style={{ width: "100%", maxWidth: "72rem", margin: "0 auto", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", marginBottom: "2.75rem" }}>
        <p style={{ color: ICE, fontSize: "0.6875rem", fontWeight: 600, letterSpacing: "0.22em", textTransform: "uppercase", marginBottom: "0.875rem" }}>{eyebrow}</p>
        <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: "clamp(2rem,5vw,2.75rem)", fontWeight: 700, color: TEXT, marginBottom: subtitle ? "1rem" : 0, lineHeight: 1.1 }}>{title}</h2>
        {subtitle && <p style={{ color: MUTED, maxWidth: "36rem", fontSize: "0.9375rem", lineHeight: 1.7 }}>{subtitle}</p>}
      </FadeIn>
  );
}

/* ─── Paint protection ───────────────────────────────────────── */
// `price` is what the customer pays; `regular` (when set) is shown struck through.
type TierPrice = { label: string; price: string; regular?: string };
const paintProtection: {
  Icon: typeof Shield; name: string; description: string;
  saleBadge: string | null; pricing: TierPrice[];
}[] = [
  {
    Icon: Droplets, name: "Ceramic Protective Wash",
    description: "Ceramic-infused wash for extra gloss, water beading, and a slick finish between details.",
    saleBadge: "50% Off",
    pricing: [{ label: "All vehicles", price: "$20", regular: "$40" }],
  },
  {
    Icon: Shield, name: "IceLux Shield",
    description: "Full-body clay decontamination plus a premium paint sealant for lasting hydrophobic protection.",
    saleBadge: "50% Off",
    pricing: [
      { label: "Cars, SUVs & Trucks", price: "$65" },
      { label: "3rd Row SUVs",        price: "$80" },
      { label: "Sprinter Vans",       price: "$100" },
    ],
  },
  {
    Icon: Sparkles, name: "IceLux Crystal Coat",
    description: "Our highest level of protection: clay decontamination plus advanced ceramic wax for deep, lasting shine.",
    saleBadge: null,
    pricing: [
      { label: "Cars, SUVs & Trucks", price: "$90" },
      { label: "3rd Row SUVs",        price: "$110" },
      { label: "Sprinter Vans",       price: "$130" },
    ],
  },
];

/* ─── Enhancements ───────────────────────────────────────────── */
const signatureEnhancements: {
  Icon: React.ComponentType<{ size?: number; color?: string }>;
  name: string; price: string; regular?: string; description: string;
}[] = [
  { Icon: SmoothSurfaceIcon, name: "Clay Bar Decontamination",    price: "$10", regular: "$20", description: "Removes bonded contaminants for smoother paint, ready for protection." },
  { Icon: LeatherIcon,       name: "Leather Treatment",           price: "$40",                description: "Nourishes leather and protects against drying and cracking." },
  { Icon: RubberMatIcon,     name: "Rubber Mat Renewal",          price: "$20", regular: "$40", description: "Restores faded rubber floor mats with UV protection." },
  { Icon: TrimRestoreIcon,   name: "Black Trim Restoration",      price: "$40", regular: "$80", description: "Brings faded exterior trim back to a rich, deep black." },
  { Icon: EngineBayIcon,     name: "Engine Bay Clean & Dressing", price: "$40",                description: "Cleans and dresses accessible engine bay surfaces." },
  { Icon: InteriorGlowIcon,  name: "Interior Glow-Up",            price: "$20",                description: "Revives plastic, vinyl, and trim with UV protection." },
  { Icon: Wind,              name: "Steam Cleaning",              price: "$40",                description: "Sanitizes vents, crevices, and hard-to-reach interior surfaces." },
];

/* ─── Custom quote services ──────────────────────────────────── */
const customQuoteServices: {
  Icon: React.ComponentType<{ size?: number; color?: string }>; name: string; description: string;
}[] = [
  { Icon: StainOdorIcon, name: "Stain Removal",                       description: "Targeted treatment for stains in carpets, seats, and upholstery." },
  { Icon: Wind,          name: "Odor Elimination",                    description: "Neutralizes lingering odors at the source for a fresh cabin." },
  { Icon: PawPrint,      name: "Pet Hair Removal",                    description: "Removes embedded pet hair from carpets, seats, and cargo areas." },
  { Icon: Layers,        name: "Carpet Shampooing & Extraction",      description: "Breaks down embedded dirt and stains, then extracts contaminants and excess moisture." },
  { Icon: Armchair,      name: "Upholstery Shampooing & Extraction",  description: "Lifts dirt, stains, and buildup from fabric seats with professional extraction." },
];

/* ─── Pricing & service policies ─────────────────────────────── */
const policies = [
  { title: "Vehicle Condition", text: "All listed prices are based on vehicles in standard condition. Excessive dirt, staining, pet hair, odors, debris, or other conditions requiring additional labor may result in additional charges." },
  { title: "Custom Quotes",     text: "Certain services require an individual assessment. Final pricing is determined by vehicle size, condition, severity, and labor required." },
  { title: "Additional Work",   text: "Customers must be informed of and approve any additional charges before work begins." },
  { title: "Travel Fees",       text: "Travel fees may apply to appointments requiring more than 20 minutes of travel." },
  { title: "Results",           text: "IceLux uses professional detailing methods to improve vehicle cleanliness and appearance. Complete removal of every stain, odor, or imperfection cannot be guaranteed." },
];

/* ─── Jump bar links ─────────────────────────────────────────── */
const jumpLinks = [
  { href: "#packages",              label: "Packages" },
  { href: "#paint-protection",      label: "Protection & Add-Ons" },
  { href: "#custom-quote-services", label: "Custom Quotes" },
  { href: "#policies",              label: "Policies" },
];

/* ══════════════════════════════════════════════════════════════
   PAGE
══════════════════════════════════════════════════════════════ */
export default function PackagesPage() {
  const [loaded, setLoaded] = useState(false);
  const [navH, setNavH] = useState(72);
  const [addOnTab, setAddOnTab] = useState<"enhancements" | "protection">("enhancements");

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 80);
    const nav = document.querySelector("nav, header") as HTMLElement | null;
    const measure = () => { if (nav) setNavH(nav.getBoundingClientRect().height); };
    measure();
    window.addEventListener("resize", measure);
    if (window.location.hash === "#paint-protection") {
      document.getElementById("paint-protection")?.scrollIntoView({ behavior: "smooth" });
    }
    return () => { clearTimeout(t); window.removeEventListener("resize", measure); };
  }, []);

  const h = (delay: number): React.CSSProperties => ({
    opacity: loaded ? 1 : 0,
    transform: loaded ? "translateY(0)" : "translateY(20px)",
    transition: `all 0.7s ease ${delay}ms`,
  });

  return (
      <>
        {/* ══ HERO ════════════════════════════════════════════════ */}
        <section style={{ position: "relative", background: BG, overflow: "hidden" }}>
          <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(11,191,255,0.07) 0%, transparent 70%)" }} />
          <div style={{ position: "relative", width: "100%", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", padding: "4.5rem 1.25rem 2.75rem" }}>
            <p style={{ color: ICE, fontSize: "0.6875rem", fontWeight: 600, letterSpacing: "0.22em", textTransform: "uppercase", marginBottom: "1rem", ...h(100) }}>
              IceLux Services
            </p>
            <h1 style={{ fontFamily: FONT_DISPLAY, fontSize: "clamp(2.5rem,6vw,4rem)", fontWeight: 700, color: TEXT, marginBottom: "1rem", lineHeight: 1.05, ...h(200) }}>
              Detailing Packages
            </h1>
            <p style={{ color: MUTED, fontSize: "1.0625rem", maxWidth: "34rem", lineHeight: 1.7, ...h(320) }}>
              Every package is built for a specific level of care. Choose the one that fits your vehicle, or contact us for a custom quote.
            </p>
            <p style={{ color: ICE_LIGHT, fontSize: "0.875rem", lineHeight: 1.6, marginTop: "1.25rem", padding: "0.625rem 1.25rem", borderRadius: "9999px", border: "1px solid rgba(11,191,255,0.25)", background: "rgba(11,191,255,0.06)", ...h(420) }}>
              Prices shown are <strong>starting prices</strong> for vehicles in standard condition.
            </p>
          </div>
        </section>

        {/* ══ JUMP BAR ════════════════════════════════════════════ */}
        <div className="jump-bar" style={{ position: "sticky", top: navH, zIndex: 30, background: "rgba(5,9,18,0.92)", backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)", borderTop: SECTION_BORDER, borderBottom: SECTION_BORDER }}>
          <div style={{ maxWidth: "72rem", margin: "0 auto", display: "flex", gap: "0.5rem", padding: "0.625rem 1.25rem", overflowX: "auto", justifyContent: "flex-start" }} className="jump-inner">
            {jumpLinks.map((l) => (
                <a key={l.href} href={l.href} className="jump-pill">{l.label}</a>
            ))}
            <Link href="/commercial" className="jump-pill jump-pill-alt">
              <Truck size={13} /> Commercial / Fleet
            </Link>
          </div>
        </div>

        {/* ══ PACKAGES GRID ═══════════════════════════════════════ */}
        <section id="packages" style={{ background: BG, paddingTop: "3rem", paddingBottom: "4rem" }}>
          <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", padding: "0 1.25rem" }}>
            <div style={{ width: "100%", maxWidth: "72rem", display: "grid", gap: "1.5rem", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))" }}>
              {allPackages.map((pkg, i) => (
                  <FadeIn key={pkg.id} delay={i * 70} style={{ display: "flex" }}>
                    <div style={{ position: "relative", background: pkg.featured ? "#0A1A2E" : BG3, border: pkg.featured ? BORDER_GLOW : BORDER, boxShadow: pkg.featured ? "0 0 50px rgba(11,191,255,0.10)" : "none", borderRadius: "1rem", padding: "1.625rem", display: "flex", flexDirection: "column", width: "100%" }} className="card-hover">

                      {pkg.featured && (
                          <div style={{ position: "absolute", top: "-0.8rem", left: "50%", transform: "translateX(-50%)", padding: "0.25rem 1rem", borderRadius: "9999px", background: `linear-gradient(135deg,${ICE},${ICE_LIGHT})`, color: BG, fontSize: "0.625rem", fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase", whiteSpace: "nowrap" }}>
                            ★ Most Popular
                          </div>
                      )}

                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", marginBottom: "0.875rem" }}>
                        <span style={{ ...pkg.badgeStyle, fontSize: "0.625rem", fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase", padding: "0.3rem 0.75rem", borderRadius: "9999px" }}>{pkg.badge}</span>
                        <span style={{ color: ICE, fontSize: "0.8125rem", fontWeight: 500 }}>{pkg.label}</span>
                      </div>

                      <h2 style={{ fontFamily: FONT_DISPLAY, color: TEXT, fontSize: "1.5rem", fontWeight: 700, marginBottom: "0.5rem" }}>{pkg.name}</h2>
                      <p style={{ color: MUTED, fontSize: "0.875rem", lineHeight: 1.6, marginBottom: "1.125rem" }}>{pkg.description}</p>

                      {/* Starting prices: one compact row */}
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "0.5rem", marginBottom: "1.125rem" }}>
                        {vehicleSizes.map((size, idx) => (
                            <div key={size} style={{ background: BG2, border: "1px solid rgba(43,203,255,0.14)", borderRadius: "0.625rem", padding: "0.5rem 0.25rem", textAlign: "center" }}>
                              <p style={{ color: TEXT, fontSize: "1.125rem", fontWeight: 700, lineHeight: 1.2 }}>${pkg.prices[idx]}</p>
                              <p style={{ color: MUTED, fontSize: "0.6875rem", marginTop: "0.125rem" }}>{size}</p>
                            </div>
                        ))}
                      </div>
                      <p style={{ color: ICE, fontSize: "0.625rem", fontWeight: 600, letterSpacing: "0.15em", textTransform: "uppercase", marginTop: "-0.75rem", marginBottom: "1rem", textAlign: "center" }}>Starting at</p>

                      <ul className="svc-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem 0.875rem", flex: 1, alignContent: "start" }}>
                        {pkg.services.map((s) => (
                            <li key={s} style={{ display: "flex", alignItems: "flex-start", gap: "0.45rem" }}>
                              <CheckCircle size={12} color={ICE} style={{ flexShrink: 0, marginTop: "0.2rem" }} />
                              <span style={{ color: MUTED, fontSize: "0.8125rem", lineHeight: 1.45 }}>{s}</span>
                            </li>
                        ))}
                      </ul>

                      {pkg.warning && (
                          <div style={{ display: "flex", gap: "0.625rem", alignItems: "flex-start", background: "rgba(11,191,255,0.05)", border: "1px solid rgba(11,191,255,0.2)", borderRadius: "0.625rem", padding: "0.625rem 0.75rem", marginTop: "1rem" }}>
                            <AlertTriangle size={13} color={ICE} style={{ flexShrink: 0, marginTop: "0.15rem" }} />
                            <p style={{ color: MUTED, fontSize: "0.75rem", lineHeight: 1.55 }}>
                              <span style={{ color: ICE, fontWeight: 600 }}>Eligibility: </span>{pkg.warning}
                            </p>
                          </div>
                      )}

                      <Link href="/contact" className={pkg.featured ? "btn-ice" : "btn-outline-ice"}
                            style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", padding: "0.75rem", borderRadius: "9999px", fontSize: "0.9375rem", fontWeight: 600, letterSpacing: "0.04em", marginTop: "1.25rem" }}>
                        Book This Package <ChevronRight size={15} />
                      </Link>
                    </div>
                  </FadeIn>
              ))}
            </div>

            {/* Notice + commercial banner */}
            <div style={{ width: "100%", maxWidth: "72rem", display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))", marginTop: "2rem" }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem", background: "rgba(255,200,50,0.04)", border: "1px solid rgba(255,200,50,0.18)", borderRadius: "0.75rem", padding: "1rem 1.25rem" }}>
                <AlertTriangle size={15} color="#F5C842" style={{ flexShrink: 0, marginTop: "0.125rem" }} />
                <p style={{ color: MUTED, fontSize: "0.8125rem", lineHeight: 1.6 }}>
                  <span style={{ color: "#F5C842", fontWeight: 600 }}>Important: </span>
                  Vehicle pricing is based on standard vehicle condition. Additional charges may apply depending on vehicle size, condition, and labor required.
                </p>
              </div>
              <Link href="/commercial" className="card-hover" style={{ display: "flex", alignItems: "center", gap: "0.875rem", background: "rgba(11,191,255,0.05)", border: "1px solid rgba(11,191,255,0.25)", borderRadius: "0.75rem", padding: "1rem 1.25rem" }}>
                <div style={{ width: "2.5rem", height: "2.5rem", borderRadius: "0.625rem", background: "rgba(11,191,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Truck size={18} color={ICE} />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ color: TEXT, fontSize: "0.9375rem", fontWeight: 600 }}>Commercial or fleet vehicle?</p>
                  <p style={{ color: MUTED, fontSize: "0.8125rem" }}>See van pricing and fleet quotes</p>
                </div>
                <ChevronRight size={18} color={ICE} />
              </Link>
            </div>

            {/* Scroll prompt */}
            <a href="#paint-protection"
               style={{ marginTop: "2.5rem", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.375rem", color: ICE_LIGHT, textAlign: "center" }}>
              <span style={{ fontSize: "0.75rem", fontWeight: 600, letterSpacing: "0.18em", textTransform: "uppercase" }}>
                Scroll down for paint protection &amp; enhancements
              </span>
              <ChevronDown size={20} color={ICE} className="scroll-bounce" />
            </a>
          </div>
        </section>

        {/* ══ PROTECTION & ADD-ONS (two columns) ══════════════════ */}
        <section id="paint-protection" style={{ background: BG2, borderTop: SECTION_BORDER, paddingTop: "4.5rem", paddingBottom: "4.5rem" }}>
          <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", padding: "0 1.25rem" }}>
            <SectionHeader eyebrow="Upgrade Any Package" title="Enhancements & Paint Protection"
                           subtitle="Add targeted enhancements or a layer of paint protection to any detail." />

            {/* Mobile toggle */}
            <div className="addon-toggle" role="tablist" aria-label="Add-on type">
              {([["enhancements", "Enhancements"], ["protection", "Paint Protection"]] as const).map(([key, label]) => (
                  <button key={key} role="tab" aria-selected={addOnTab === key} onClick={() => setAddOnTab(key)}
                          className={addOnTab === key ? "addon-tab active" : "addon-tab"}>
                    {label}
                  </button>
              ))}
            </div>

            <div className="addon-grid" style={{ width: "100%", maxWidth: "72rem" }}>

              {/* LEFT: Signature Enhancements */}
              <div className="addon-col" data-active={addOnTab === "enhancements"}>
                <div style={{ background: BG3, border: BORDER, borderRadius: "1rem", padding: "1.5rem", height: "100%" }}>
                  <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                    <h3 style={{ fontFamily: FONT_DISPLAY, color: TEXT, fontSize: "1.5rem", fontWeight: 700 }}>Signature Enhancements</h3>
                  </div>
                  <p style={{ color: MUTED, fontSize: "0.8125rem", marginBottom: "0.75rem" }}>For a deeper clean, inside and out.</p>
                  <ul style={{ display: "flex", flexDirection: "column" }}>
                    {signatureEnhancements.map((enh, i) => {
                      const IconComp = enh.Icon;
                      return (
                          <li key={enh.name} style={{ display: "flex", alignItems: "center", gap: "0.875rem", padding: "0.8rem 0", borderTop: i === 0 ? "none" : SECTION_BORDER }}>
                            <div style={{ width: "2.25rem", height: "2.25rem", borderRadius: "0.5rem", background: "rgba(11,191,255,0.07)", border: "1px solid rgba(11,191,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                              <IconComp size={16} color={ICE} />
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <p style={{ color: TEXT, fontWeight: 600, fontSize: "0.9rem" }}>{enh.name}</p>
                              <p style={{ color: MUTED, fontSize: "0.78rem", lineHeight: 1.45 }}>{enh.description}</p>
                            </div>
                            <div style={{ textAlign: "right", flexShrink: 0 }}>
                              {enh.regular && <p style={{ color: MUTED, fontSize: "0.72rem", textDecoration: "line-through", lineHeight: 1 }}>{enh.regular}</p>}
                              <p style={{ color: TEXT, fontWeight: 700, fontSize: "1rem" }}>{enh.price}</p>
                            </div>
                          </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              {/* RIGHT: Paint Protection */}
              <div className="addon-col" data-active={addOnTab === "protection"}>
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem", height: "100%" }}>
                  <div className="addon-col-title">
                    <h3 style={{ fontFamily: FONT_DISPLAY, color: TEXT, fontSize: "1.5rem", fontWeight: 700 }}>Paint Protection</h3>
                    <p style={{ color: MUTED, fontSize: "0.8125rem" }}>Protect your investment, from a quick ceramic wash to a crystal coat.</p>
                  </div>
                  {paintProtection.map((item) => {
                    const IconComp = item.Icon;
                    return (
                        <div key={item.name} style={{ background: BG3, border: BORDER, borderRadius: "1rem", padding: "1.25rem", flex: 1 }} className="card-hover">
                          <div style={{ display: "flex", alignItems: "flex-start", gap: "0.875rem", marginBottom: "0.875rem" }}>
                            <div style={{ width: "2.5rem", height: "2.5rem", borderRadius: "0.625rem", background: "rgba(11,191,255,0.07)", border: "1px solid rgba(11,191,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                              <IconComp size={18} color={ICE} />
                            </div>
                            <div style={{ flex: 1 }}>
                              <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                                <h4 style={{ fontFamily: FONT_DISPLAY, color: TEXT, fontSize: "1.2rem", fontWeight: 700 }}>{item.name}</h4>
                                {item.saleBadge && (
                                    <span style={{ background: "rgba(11,191,255,0.18)", color: ICE, fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", padding: "0.2rem 0.55rem", borderRadius: "9999px" }}>{item.saleBadge}</span>
                                )}
                              </div>
                              <p style={{ color: MUTED, fontSize: "0.8rem", lineHeight: 1.5, marginTop: "0.25rem" }}>{item.description}</p>
                            </div>
                          </div>
                          <div style={{ display: "grid", gridTemplateColumns: `repeat(${item.pricing.length},1fr)`, gap: "0.5rem" }}>
                            {item.pricing.map((p) => (
                                <div key={p.label} style={{ background: BG2, border: "1px solid rgba(43,203,255,0.14)", borderRadius: "0.625rem", padding: "0.45rem 0.25rem", textAlign: "center" }}>
                                  <p style={{ whiteSpace: "nowrap" }}>
                                    {p.regular && <span style={{ color: MUTED, fontSize: "0.75rem", textDecoration: "line-through", marginRight: "0.375rem" }}>{p.regular}</span>}
                                    <span style={{ color: TEXT, fontWeight: 700, fontSize: "1rem" }}>{p.price}</span>
                                  </p>
                                  <p style={{ color: MUTED, fontSize: "0.65rem", marginTop: "0.1rem" }}>{p.label}</p>
                                </div>
                            ))}
                          </div>
                        </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <Link href="/contact" className="btn-outline-ice"
                  style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", padding: "0.75rem 1.5rem", borderRadius: "9999px", fontSize: "0.875rem", fontWeight: 600, marginTop: "2rem" }}>
              Add to Your Detail <ChevronRight size={14} />
            </Link>
          </div>
        </section>

        {/* ══ CUSTOM QUOTE SERVICES ═══════════════════════════════ */}
        <section id="custom-quote-services" style={{ background: BG, borderTop: SECTION_BORDER, paddingTop: "4.5rem", paddingBottom: "4.5rem" }}>
          <div style={{ width: "100%", display: "flex", justifyContent: "center", padding: "0 1.25rem" }}>
            <div className="cq-grid" style={{ width: "100%", maxWidth: "72rem" }}>
              <FadeIn style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
                <p style={{ color: ICE, fontSize: "0.6875rem", fontWeight: 600, letterSpacing: "0.22em", textTransform: "uppercase", marginBottom: "0.875rem" }}>Individually Assessed</p>
                <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: "clamp(2rem,5vw,2.75rem)", fontWeight: 700, color: TEXT, lineHeight: 1.1, marginBottom: "1rem" }}>Custom Quote Services</h2>
                <p style={{ color: MUTED, fontSize: "0.9375rem", lineHeight: 1.7, marginBottom: "1.25rem" }}>
                  These services must be individually assessed. Pricing will depend on severity, vehicle size, time required, materials, and labor.
                </p>
                <p style={{ color: ICE_LIGHT, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", lineHeight: 1.6, borderLeft: `2px solid ${ICE}`, paddingLeft: "0.875rem", marginBottom: "1.75rem" }}>
                  Custom quote: pricing depends on vehicle condition and severity.
                </p>
                <div>
                  <Link href="/contact#custom-quote" className="btn-ice"
                        style={{ padding: "0.9rem 1.75rem", borderRadius: "9999px", fontSize: "0.9375rem", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                    <ClipboardList size={16} /> Request a Custom Quote
                  </Link>
                  <p style={{ color: MUTED, fontSize: "0.78rem", lineHeight: 1.6, marginTop: "0.75rem" }}>
                    Upload photos and describe your vehicle&apos;s condition.
                  </p>
                </div>
              </FadeIn>

              <FadeIn delay={100}>
                <ul style={{ background: BG3, border: BORDER, borderRadius: "1rem", padding: "0.5rem 1.5rem" }}>
                  {customQuoteServices.map((svc, i) => {
                    const IconComp = svc.Icon;
                    return (
                        <li key={svc.name} style={{ display: "flex", alignItems: "flex-start", gap: "0.875rem", padding: "1rem 0", borderTop: i === 0 ? "none" : SECTION_BORDER }}>
                          <div style={{ width: "2.25rem", height: "2.25rem", borderRadius: "0.5rem", background: "rgba(11,191,255,0.07)", border: "1px solid rgba(11,191,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            <IconComp size={16} color={ICE} />
                          </div>
                          <div style={{ flex: 1 }}>
                            <p style={{ color: TEXT, fontWeight: 600, fontSize: "0.9375rem" }}>{svc.name}</p>
                            <p style={{ color: MUTED, fontSize: "0.8rem", lineHeight: 1.5 }}>{svc.description}</p>
                          </div>
                          <span style={{ color: ICE, fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", whiteSpace: "nowrap", marginTop: "0.2rem" }}>Quote</span>
                        </li>
                    );
                  })}
                </ul>
              </FadeIn>
            </div>
          </div>
        </section>

        {/* ══ POLICIES ════════════════════════════════════════════ */}
        <section id="policies" style={{ background: BG4, borderTop: SECTION_BORDER, paddingTop: "4rem", paddingBottom: "4rem" }}>
          <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", padding: "0 1.25rem" }}>
            <SectionHeader eyebrow="Good to Know" title="Pricing & Service Policies" />
            <div style={{ width: "100%", maxWidth: "72rem", display: "grid", gap: "1rem", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,200px),1fr))" }}>
              {policies.map((p, i) => (
                  <FadeIn key={p.title} delay={i * 50} style={{ display: "flex" }}>
                    <div style={{ background: BG3, border: BORDER, borderRadius: "0.875rem", padding: "1.125rem", width: "100%" }}>
                      <h3 style={{ color: ICE, fontSize: "0.6875rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: "0.5rem" }}>{p.title}</h3>
                      <p style={{ color: MUTED, fontSize: "0.8rem", lineHeight: 1.6 }}>{p.text}</p>
                    </div>
                  </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* ══ FINAL CTA ═══════════════════════════════════════════ */}
        <section style={{ position: "relative", background: BG, borderTop: SECTION_BORDER, padding: "5rem 1.25rem", overflow: "hidden" }}>
          <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(ellipse 70% 50% at 50% 50%, rgba(11,191,255,0.07) 0%, transparent 70%)" }} />
          <FadeIn style={{ position: "relative", width: "100%", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
            <p style={{ color: ICE, fontSize: "0.6875rem", fontWeight: 600, letterSpacing: "0.22em", textTransform: "uppercase", marginBottom: "1rem" }}>Get Started</p>
            <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: "clamp(2rem,5vw,3rem)", fontWeight: 700, color: TEXT, maxWidth: "40rem", marginBottom: "1rem", lineHeight: 1.1 }}>
              Not Sure Which Package Is Right?
            </h2>
            <p style={{ color: MUTED, maxWidth: "30rem", fontSize: "1rem", lineHeight: 1.7, marginBottom: "2.25rem" }}>
              Message us or give us a call, and we&apos;ll help you pick the right detail for your vehicle and budget.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", justifyContent: "center" }}>
              <Link href="/contact" className="btn-ice"
                    style={{ padding: "1rem 2.25rem", borderRadius: "9999px", fontSize: "1rem", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                Book Now <ChevronRight size={16} />
              </Link>
              <a href={`tel:${siteConfig.phone}`} className="btn-outline-ice"
                 style={{ padding: "1rem 2.25rem", borderRadius: "9999px", fontSize: "1rem", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                <Phone size={16} /> {siteConfig.phone}
              </a>
            </div>
          </FadeIn>
        </section>

        <style>{`
        @keyframes icelux-bounce { 0%,100% { transform: translateY(0); } 50% { transform: translateY(6px); } }
        .scroll-bounce { animation: icelux-bounce 1.6s ease-in-out infinite; }
        #packages, #paint-protection, #custom-quote-services, #policies { scroll-margin-top: ${navH + 56}px; }

        .jump-inner { scrollbar-width: none; }
        .jump-inner::-webkit-scrollbar { display: none; }
        .jump-pill { display: inline-flex; align-items: center; gap: 0.375rem; flex-shrink: 0; white-space: nowrap; padding: 0.45rem 0.95rem; border-radius: 9999px; font-size: 0.8125rem; font-weight: 500; color: ${MUTED}; border: 1px solid rgba(43,203,255,0.18); background: ${BG3}; transition: all 0.2s; }
        .jump-pill:hover { color: ${TEXT}; border-color: rgba(43,203,255,0.5); }
        .jump-pill-alt { color: ${ICE}; border-color: rgba(11,191,255,0.35); margin-left: auto; }
        @media (min-width: 900px) { .jump-inner { justify-content: center !important; } .jump-pill-alt { margin-left: 0.5rem; } }

        .addon-grid { display: grid; grid-template-columns: 1fr; gap: 1.5rem; }
        .addon-toggle { display: inline-flex; gap: 0.25rem; padding: 0.25rem; border-radius: 9999px; border: 1px solid rgba(43,203,255,0.25); background: ${BG3}; margin-bottom: 1.5rem; }
        .addon-tab { padding: 0.55rem 1.1rem; border-radius: 9999px; font-size: 0.8125rem; font-weight: 600; color: ${MUTED}; background: transparent; border: none; cursor: pointer; transition: all 0.2s; }
        .addon-tab.active { background: ${ICE}; color: ${BG}; }
        .addon-col[data-active="false"] { display: none; }
        .addon-col-title { display: none; }
        @media (min-width: 1024px) {
          .addon-toggle { display: none; }
          .addon-grid { grid-template-columns: 1fr 1fr; align-items: stretch; }
          .addon-col[data-active="false"] { display: block; }
          .addon-col-title { display: block; padding: 0 0.25rem; }
        }

        .cq-grid { display: grid; grid-template-columns: 1fr; gap: 2rem; }
        @media (min-width: 900px) { .cq-grid { grid-template-columns: 5fr 7fr; gap: 3rem; align-items: center; } }

        @media (max-width: 380px) { .svc-grid { grid-template-columns: 1fr !important; } }
      `}</style>
      </>
  );
}
