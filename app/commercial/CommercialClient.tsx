"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Truck, MapPin, CalendarClock, BadgeCheck, Camera, ChevronRight,
  Phone, ClipboardList, Shield, CheckCircle, Bus, Briefcase, Wrench, Car,
} from "lucide-react";
import { siteConfig } from "@/app/lib/data";
import { allPackages } from "@/app/lib/pricing";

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

/* ─── Fade-in on scroll ──────────────────────────────────────── */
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

function FadeIn({ children, delay = 0, style: extra = {}, className = "" }: {
  children: React.ReactNode; delay?: number; style?: React.CSSProperties; className?: string;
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

function SectionHeader({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return (
      <FadeIn style={{ width: "100%", maxWidth: "72rem", margin: "0 auto", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", marginBottom: "2.75rem" }}>
        <p style={{ color: ICE, fontSize: "0.6875rem", fontWeight: 600, letterSpacing: "0.22em", textTransform: "uppercase", marginBottom: "0.875rem" }}>{eyebrow}</p>
        <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: "clamp(2rem,5vw,2.75rem)", fontWeight: 700, color: TEXT, marginBottom: subtitle ? "1rem" : 0, lineHeight: 1.1 }}>{title}</h2>
        {subtitle && <p style={{ color: MUTED, maxWidth: "38rem", fontSize: "0.9375rem", lineHeight: 1.7 }}>{subtitle}</p>}
      </FadeIn>
  );
}

/* ─── Content ────────────────────────────────────────────────── */
const benefits = [
  { Icon: MapPin,        title: "We Come to You",        text: "Mobile service at your business, lot, or home base. No downtime driving to a shop." },
  { Icon: CalendarClock, title: "Flexible Scheduling",   text: "Book around your routes, shifts, and business hours." },
  { Icon: BadgeCheck,    title: "A Professional Image",  text: "Your vehicles are rolling billboards. Keep every one of them looking sharp." },
  { Icon: Camera,        title: "Before & After Photos", text: "Photo documentation of the work done on each vehicle." },
];

const customQuoteVehicles = [
  { Icon: Truck,     label: "Large commercial vehicles" },
  { Icon: Bus,       label: "Sprinter & passenger vans" },
  { Icon: Briefcase, label: "Fleet vehicles" },
  { Icon: Wrench,    label: "Work vehicles & trucks" },
];

const steps = [
  { n: "01", title: "Send Your Vehicle Details", text: "Request a quote with your vehicle type, how many vehicles you have, and a few photos." },
  { n: "02", title: "Get Your Quote",            text: "We review size, interior configuration, and condition, then send a clear quote." },
  { n: "03", title: "We Detail On-Site",         text: "We arrive at your location and get your vehicles back on the road looking their best." },
];

const showcase = [
  { src: "/after silver van full.jpg",   alt: "Mercedes Sprinter passenger van exterior after an IceLux detail" },
  { src: "/after silver van 3.jpg",      alt: "Rear view of a Sprinter van after detailing" },
  { src: "/after 3.jpg",                 alt: "Sprinter van cab interior after detailing" },
];

/* ══════════════════════════════════════════════════════════════
   PAGE
══════════════════════════════════════════════════════════════ */
export default function CommercialClient() {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { const t = setTimeout(() => setLoaded(true), 80); return () => clearTimeout(t); }, []);

  // Hero videos (background + collage): muted autoplay; still images when motion is reduced.
  const sprinterVideo = useRef<HTMLVideoElement>(null);
  const heroBgVideo = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (const v of [sprinterVideo.current, heroBgVideo.current]) {
      if (!v) continue;
      if (reduce) { v.pause(); continue; }
      v.muted = true;
      v.play().catch(() => { /* autoplay blocked: poster stays */ });
    }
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
          {/* Background video: fleet Sprinter detailing, kept dark so the text and collage stay readable */}
          <video ref={heroBgVideo} className="cm-bg-video" muted autoPlay loop playsInline preload="auto"
                 poster="/commercial-hero-poster.jpg" aria-hidden="true" tabIndex={-1}>
            <source src="/commercial-hero.mp4" type="video/mp4" media="(min-width: 768px)" />
            <source src="/commercial-hero-mobile.mp4" type="video/mp4" />
          </video>
          <div aria-hidden className="cm-bg-shade" />
          <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(ellipse 60% 60% at 20% 20%, rgba(11,191,255,0.08) 0%, transparent 70%)" }} />
          <div aria-hidden style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "6rem", pointerEvents: "none", background: `linear-gradient(to top, ${BG}, transparent)` }} />
          <div className="cm-hero" style={{ position: "relative", maxWidth: "72rem", margin: "0 auto", padding: "4rem 1.25rem 4.5rem" }}>
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
              <p style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: ICE, fontSize: "0.6875rem", fontWeight: 600, letterSpacing: "0.22em", textTransform: "uppercase", marginBottom: "1rem", ...h(100) }}>
                <Truck size={14} /> Commercial &amp; Fleet
              </p>
              <h1 style={{ fontFamily: FONT_DISPLAY, fontSize: "clamp(2.5rem,6vw,4rem)", fontWeight: 700, color: TEXT, lineHeight: 1.05, marginBottom: "1.25rem", ...h(200) }}>
                Detailing for the Vehicles That <span style={{ color: ICE }}>Run Your Business</span>
              </h1>
              <p style={{ color: MUTED, fontSize: "1.0625rem", lineHeight: 1.7, maxWidth: "32rem", marginBottom: "2rem", ...h(320) }}>
                Your vans and trucks are your brand on the road. IceLux brings professional mobile detailing to your commercial and fleet vehicles, right where they&apos;re parked.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.875rem", marginBottom: "2rem", ...h(420) }}>
                <Link href="/contact?service=fleet#custom-quote" className="btn-ice"
                      style={{ padding: "0.95rem 1.75rem", borderRadius: "9999px", fontSize: "0.9375rem", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                  <ClipboardList size={16} /> Request a Fleet Quote
                </Link>
                <a href="#van-pricing" className="btn-outline-ice"
                   style={{ padding: "0.95rem 1.75rem", borderRadius: "9999px", fontSize: "0.9375rem", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                  See Van Pricing <ChevronRight size={15} />
                </a>
              </div>
              <ul style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem 1.25rem", ...h(520) }}>
                {["Mobile service", "Small vans from $175", "Custom fleet quotes"].map((t) => (
                    <li key={t} style={{ display: "flex", alignItems: "center", gap: "0.4rem", color: MUTED, fontSize: "0.8125rem" }}>
                      <CheckCircle size={13} color={ICE} /> {t}
                    </li>
                ))}
              </ul>
            </div>

            {/* Photo collage */}
            <div className="cm-collage" style={h(250)}>
              <div className="cm-photo cm-photo-main">
                <video ref={sprinterVideo} muted autoPlay loop playsInline preload="auto"
                       poster="/commercial-sprinter-poster.jpg" aria-label="IceLux detailing a Mercedes Sprinter van, inside and out"
                       style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}>
                  <source src="/commercial-sprinter.mp4" type="video/mp4" />
                </video>
              </div>
              <div className="cm-photo cm-photo-side">
                <Image src="/detail-truck.jpeg" alt="White pickup truck with clean wheels and paint after detailing" fill className="object-cover" style={{ objectPosition: "60% center" }} sizes="(min-width:1024px) 20vw, 40vw" />
              </div>
              <div className="cm-badge">
                <Truck size={18} color={BG} />
                <div>
                  <p style={{ fontSize: "0.6875rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase" }}>Fleet Ready</p>
                  <p style={{ fontSize: "0.75rem", opacity: 0.8 }}>Vans · Trucks · Fleets</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ══ BENEFITS ════════════════════════════════════════════ */}
        <section style={{ background: BG2, borderTop: SECTION_BORDER, padding: "4rem 1.25rem" }}>
          <div style={{ maxWidth: "72rem", margin: "0 auto", display: "grid", gap: "1.25rem", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,230px),1fr))" }}>
            {benefits.map((b, i) => {
              const IconComp = b.Icon;
              return (
                  <FadeIn key={b.title} delay={i * 70} style={{ display: "flex" }}>
                    <div className="card-hover" style={{ background: BG3, border: BORDER, borderRadius: "1rem", padding: "1.5rem", width: "100%" }}>
                      <div style={{ width: "2.75rem", height: "2.75rem", borderRadius: "0.75rem", background: "rgba(11,191,255,0.08)", border: "1px solid rgba(11,191,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "1rem" }}>
                        <IconComp size={20} color={ICE} />
                      </div>
                      <h3 style={{ color: TEXT, fontWeight: 700, fontSize: "1rem", marginBottom: "0.375rem" }}>{b.title}</h3>
                      <p style={{ color: MUTED, fontSize: "0.85rem", lineHeight: 1.6 }}>{b.text}</p>
                    </div>
                  </FadeIn>
              );
            })}
          </div>
        </section>

        {/* ══ PRICING ═════════════════════════════════════════════ */}
        <section id="van-pricing" style={{ background: BG, borderTop: SECTION_BORDER, padding: "4.5rem 1.25rem", scrollMarginTop: "90px" }}>
          <SectionHeader eyebrow="Commercial Vehicle Pricing" title="Small Commercial Van Pricing"
                         subtitle="Starting prices for small commercial vans in standard condition." />
          <div className="cm-price-grid" style={{ maxWidth: "72rem", margin: "0 auto" }}>

            {/* Van price list */}
            <FadeIn>
              <div style={{ background: "#0A1A2E", border: BORDER_GLOW, boxShadow: "0 0 50px rgba(11,191,255,0.08)", borderRadius: "1rem", padding: "1.75rem", height: "100%" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.625rem", marginBottom: "1rem" }}>
                  <Truck size={20} color={ICE} />
                  <span style={{ color: TEXT, fontWeight: 600 }}>Small Commercial Van</span>
                  <span style={{ marginLeft: "auto", color: ICE, fontSize: "0.625rem", fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase" }}>Starting at</span>
                </div>
                <ul>
                  {allPackages.map((pkg, i) => (
                      <li key={pkg.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", padding: "0.875rem 0", borderTop: i === 0 ? "none" : SECTION_BORDER }}>
                        <div>
                          <p style={{ color: TEXT, fontSize: "0.9375rem", fontWeight: 600 }}>{pkg.name}</p>
                          <p style={{ color: MUTED, fontSize: "0.75rem" }}>{pkg.label}</p>
                        </div>
                        <span style={{ color: TEXT, fontSize: "1.375rem", fontWeight: 700 }}>${pkg.commercialVan}</span>
                      </li>
                  ))}
                </ul>
                <Link href="/packages" style={{ display: "inline-flex", alignItems: "center", gap: "0.375rem", color: ICE, fontSize: "0.8125rem", fontWeight: 600, marginTop: "1rem" }}>
                  See what each package includes <ChevronRight size={14} />
                </Link>
              </div>
            </FadeIn>

            {/* Custom quote vehicles */}
            <FadeIn delay={100}>
              <div style={{ background: BG3, border: BORDER, borderRadius: "1rem", padding: "1.75rem", height: "100%", display: "flex", flexDirection: "column" }}>
                <p style={{ color: ICE, fontSize: "0.6875rem", fontWeight: 600, letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: "0.625rem" }}>Custom Quote</p>
                <h3 style={{ fontFamily: FONT_DISPLAY, color: TEXT, fontSize: "1.6rem", fontWeight: 700, lineHeight: 1.15, marginBottom: "0.75rem" }}>Larger Vehicles &amp; Fleets</h3>
                <p style={{ color: TEXT, fontSize: "0.875rem", fontWeight: 600, lineHeight: 1.6, marginBottom: "1.25rem" }}>
                  Large commercial vehicles, Sprinter vans, passenger vans, fleet vehicles, and work vehicles require a custom quote.
                </p>
                <ul style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,190px),1fr))", gap: "0.625rem", marginBottom: "1.25rem" }}>
                  {customQuoteVehicles.map((v) => {
                    const IconComp = v.Icon;
                    return (
                        <li key={v.label} style={{ display: "flex", alignItems: "center", gap: "0.625rem", background: BG2, border: "1px solid rgba(43,203,255,0.14)", borderRadius: "0.625rem", padding: "0.7rem 0.875rem" }}>
                          <IconComp size={16} color={ICE} style={{ flexShrink: 0 }} />
                          <span style={{ color: MUTED, fontSize: "0.8125rem" }}>{v.label}</span>
                        </li>
                    );
                  })}
                </ul>
                <p style={{ color: MUTED, fontSize: "0.8125rem", lineHeight: 1.65, marginBottom: "1.5rem" }}>
                  Final pricing depends on vehicle dimensions, interior configuration, condition, and service requirements.
                </p>
                <div style={{ marginTop: "auto" }}>
                  <Link href="/contact?service=fleet#custom-quote" className="btn-ice"
                        style={{ padding: "0.875rem 1.5rem", borderRadius: "9999px", fontSize: "0.9375rem", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                    <ClipboardList size={16} /> Request a Fleet Quote
                  </Link>
                </div>
              </div>
            </FadeIn>
          </div>

          {/* Paint protection note */}
          <FadeIn style={{ maxWidth: "72rem", margin: "1.25rem auto 0" }}>
            <Link href="/packages#paint-protection" className="card-hover" style={{ display: "flex", alignItems: "center", gap: "0.875rem", background: "rgba(11,191,255,0.05)", border: "1px solid rgba(11,191,255,0.22)", borderRadius: "0.875rem", padding: "1rem 1.25rem" }}>
              <Shield size={18} color={ICE} style={{ flexShrink: 0 }} />
              <p style={{ color: MUTED, fontSize: "0.875rem", flex: 1 }}>
                <span style={{ color: TEXT, fontWeight: 600 }}>Paint protection for Sprinter vans: </span>
                IceLux Shield and Crystal Coat are available. See paint protection pricing.
              </p>
              <ChevronRight size={16} color={ICE} />
            </Link>
          </FadeIn>
        </section>

        {/* ══ RESULTS ═════════════════════════════════════════════ */}
        <section style={{ background: BG4, borderTop: SECTION_BORDER, padding: "4.5rem 1.25rem" }}>
          <SectionHeader eyebrow="Real Results" title="Commercial Work We've Done"
                         subtitle="From passenger vans to work trucks, every vehicle gets the same attention to detail." />

          {/* Before / after */}
          <FadeIn style={{ maxWidth: "72rem", margin: "0 auto 1.25rem" }}>
            <div className="cm-ba">
              {[
                { src: "/before van 1.jpg", tag: "Before", alt: "Sprinter van cab before detailing, with debris on the floor and seats" },
                { src: "/after 2.jpg",      tag: "After",  alt: "Sprinter van cab after detailing, clean floor and seats" },
              ].map((p) => (
                  <div key={p.tag} className="cm-ba-photo">
                    <Image src={p.src} alt={p.alt} fill className="object-cover" sizes="(min-width:768px) 36rem, 100vw" />
                    <span style={{ position: "absolute", top: "0.875rem", left: "0.875rem", padding: "0.3rem 0.8rem", borderRadius: "9999px", fontSize: "0.6875rem", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", background: p.tag === "After" ? ICE : "rgba(5,9,18,0.85)", color: p.tag === "After" ? BG : TEXT, border: p.tag === "After" ? "none" : BORDER }}>{p.tag}</span>
                  </div>
              ))}
            </div>
          </FadeIn>

          {/* Photo strip */}
          <div className="cm-strip" style={{ maxWidth: "72rem", margin: "0 auto" }}>
            {showcase.map((p, i) => (
                <FadeIn key={p.src} delay={i * 60}>
                  <div className="cm-strip-photo">
                    <Image src={p.src} alt={p.alt} fill className="object-cover" sizes="(min-width:768px) 18rem, 50vw" />
                  </div>
                </FadeIn>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "center", marginTop: "1.75rem" }}>
            <Link href="/gallery" style={{ display: "inline-flex", alignItems: "center", gap: "0.375rem", color: ICE, fontSize: "0.875rem", fontWeight: 600 }}>
              View the full gallery <ChevronRight size={14} />
            </Link>
          </div>
        </section>

        {/* ══ HOW IT WORKS ════════════════════════════════════════ */}
        <section style={{ background: BG, borderTop: SECTION_BORDER, padding: "4.5rem 1.25rem" }}>
          <SectionHeader eyebrow="How It Works" title="Fleet Detailing in Three Steps" />
          <div style={{ maxWidth: "72rem", margin: "0 auto", display: "grid", gap: "1.25rem", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,260px),1fr))" }}>
            {steps.map((s, i) => (
                <FadeIn key={s.n} delay={i * 90} style={{ display: "flex" }}>
                  <div style={{ background: BG3, border: BORDER, borderRadius: "1rem", padding: "1.75rem", width: "100%", position: "relative", overflow: "hidden" }}>
                    <span aria-hidden style={{ position: "absolute", right: "1rem", top: "0.25rem", fontFamily: FONT_DISPLAY, fontSize: "4.5rem", fontWeight: 700, color: "rgba(11,191,255,0.08)", lineHeight: 1 }}>{s.n}</span>
                    <p style={{ color: ICE, fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.15em", marginBottom: "0.625rem" }}>STEP {s.n}</p>
                    <h3 style={{ color: TEXT, fontWeight: 700, fontSize: "1.0625rem", marginBottom: "0.5rem" }}>{s.title}</h3>
                    <p style={{ color: MUTED, fontSize: "0.875rem", lineHeight: 1.6 }}>{s.text}</p>
                  </div>
                </FadeIn>
            ))}
          </div>
        </section>

        {/* ══ FINAL CTA ═══════════════════════════════════════════ */}
        <section style={{ position: "relative", borderTop: SECTION_BORDER, padding: "5.5rem 1.25rem", overflow: "hidden" }}>
          <Image src="/after silver van full.jpg" alt="" fill aria-hidden className="object-cover" style={{ objectPosition: "center 40%" }} sizes="100vw" />
          <div aria-hidden style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(5,9,18,0.88) 0%, rgba(5,9,18,0.94) 100%)" }} />
          <FadeIn style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
            <Car size={26} color={ICE} style={{ marginBottom: "1rem" }} />
            <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: "clamp(2rem,5vw,3rem)", fontWeight: 700, color: TEXT, maxWidth: "40rem", lineHeight: 1.1, marginBottom: "1rem" }}>
              Keep Your Fleet Looking Its Best
            </h2>
            <p style={{ color: MUTED, maxWidth: "32rem", fontSize: "1rem", lineHeight: 1.7, marginBottom: "2.25rem" }}>
              Tell us about your vehicles and we&apos;ll put together a quote that fits your business.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", justifyContent: "center" }}>
              <Link href="/contact?service=fleet#custom-quote" className="btn-ice"
                    style={{ padding: "1rem 2.25rem", borderRadius: "9999px", fontSize: "1rem", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                Request a Fleet Quote <ChevronRight size={16} />
              </Link>
              <a href={`tel:${siteConfig.phone}`} className="btn-outline-ice"
                 style={{ padding: "1rem 2.25rem", borderRadius: "9999px", fontSize: "1rem", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "0.5rem", background: "rgba(5,9,18,0.6)" }}>
                <Phone size={16} /> {siteConfig.phone}
              </a>
            </div>
          </FadeIn>
        </section>

        <style>{`
        .cm-hero { display: grid; grid-template-columns: 1fr; gap: 2.5rem; }
        .cm-bg-video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center; }
        .cm-bg-shade { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(180deg, rgba(5,9,18,0.86) 0%, rgba(5,9,18,0.80) 55%, rgba(5,9,18,0.92) 100%); }
        @media (min-width: 1024px) {
          .cm-bg-shade { background: linear-gradient(100deg, rgba(5,9,18,0.94) 0%, rgba(5,9,18,0.84) 50%, rgba(5,9,18,0.70) 100%); }
        }
        .cm-collage { position: relative; display: grid; grid-template-columns: 3fr 2fr; gap: 0.875rem; height: 420px; }
        .cm-photo { position: relative; overflow: hidden; border-radius: 1rem; border: ${BORDER}; }
        .cm-photo-side { margin-top: 3rem; margin-bottom: -1rem; }
        .cm-badge { position: absolute; left: -0.5rem; bottom: 1.25rem; display: flex; align-items: center; gap: 0.625rem; padding: 0.7rem 1rem; border-radius: 0.875rem; background: linear-gradient(135deg, ${ICE}, ${ICE_LIGHT}); color: ${BG}; box-shadow: 0 12px 30px rgba(0,0,0,0.35); }
        @media (min-width: 1024px) {
          .cm-hero { grid-template-columns: 1.1fr 1fr; gap: 3.5rem; align-items: center; }
          .cm-collage { height: 500px; }
        }
        @media (max-width: 560px) {
          .cm-collage { height: 340px; }
          .cm-badge { left: 0.5rem; }
        }

        .cm-price-grid { display: grid; grid-template-columns: 1fr; gap: 1.25rem; }
        @media (min-width: 900px) { .cm-price-grid { grid-template-columns: 1fr 1fr; } }

        .cm-ba { display: grid; grid-template-columns: 1fr 1fr; gap: 0.875rem; }
        .cm-ba-photo { position: relative; overflow: hidden; border-radius: 1rem; border: ${BORDER}; aspect-ratio: 4 / 5; }
        @media (min-width: 768px) { .cm-ba-photo { aspect-ratio: 4 / 3; } }

        .cm-strip { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.625rem; }
        @media (min-width: 768px) { .cm-strip { grid-template-columns: repeat(3, 1fr); } }
        .cm-strip-photo { position: relative; overflow: hidden; border-radius: 0.875rem; border: ${BORDER}; aspect-ratio: 3 / 4; }
      `}</style>
      </>
  );
}
