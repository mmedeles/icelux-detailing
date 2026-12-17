"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Truck, MapPin, CalendarClock, Camera, ChevronRight, Phone,
  ClipboardList, Bus, Wrench, Car, Shield,
} from "lucide-react";
import { siteConfig } from "@/app/lib/data";
import { allPackages } from "@/app/lib/pricing";

/* ─── Brand tokens (shared with the rest of the site) ─────────── */
const BG       = "#050912";
const BG2      = "#07101C";
const BG3      = "#09111F";
const ICE      = "#0BBFFF";
const ICE_SOFT = "#8EDFFF";
const TEXT     = "#EAF8FF";
const MUTED    = "#8CA9BD";
const LINE     = "rgba(43,203,255,0.14)";
const DISPLAY  = "var(--font-display,serif)";

/* ─── Content ────────────────────────────────────────────────── */
const vehicleTypes = [
  { Icon: Bus,   label: "Sprinter & passenger vans" },
  { Icon: Truck, label: "Cargo & work vans" },
  { Icon: Wrench, label: "Pickups & work trucks" },
  { Icon: Car,   label: "Company cars" },
];

const reasons = [
  { Icon: MapPin,        title: "On your lot", text: "We detail where your vehicles park, so nobody loses a morning driving to a shop." },
  { Icon: CalendarClock, title: "Around your routes", text: "Book early, late, or between runs. We work around your schedule." },
  { Icon: Camera,        title: "Photos of every vehicle", text: "Before and after photos for each van, so you can see exactly what was done." },
];

const steps = [
  { title: "Tell us about your vehicles", text: "Send the vehicle types, how many you have, and a few photos." },
  { title: "Get a clear quote", text: "We look at size, seating layout, and condition, then send a clear quote." },
  { title: "We detail on site", text: "We arrive on the day you choose and hand your vehicles back ready to work." },
];

/* ── Muted, looping video that respects reduced motion ── */
function useAutoplay(ref: React.RefObject<HTMLVideoElement | null>) {
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { v.pause(); return; }
    v.muted = true;
    v.play().catch(() => { /* autoplay blocked: the poster image stays */ });
  }, [ref]);
}

/* ══════════════════════════════════════════════════════════════
   PAGE
══════════════════════════════════════════════════════════════ */
export default function CommercialClient() {
  const heroVideo = useRef<HTMLVideoElement>(null);
  const reelVideo = useRef<HTMLVideoElement>(null);
  useAutoplay(heroVideo);
  useAutoplay(reelVideo);

  const [loaded, setLoaded] = useState(false);
  useEffect(() => { const t = setTimeout(() => setLoaded(true), 60); return () => clearTimeout(t); }, []);

  const quoteHref = "/contact?service=fleet#custom-quote";

  return (
      <div className="cm">
        {/* ══ HERO: the film is the hero ══════════════════════════ */}
        <section className="cm-hero" data-loaded={loaded}>
          <video ref={heroVideo} className="cm-hero-video" muted autoPlay loop playsInline preload="auto"
                 poster="/commercial-hero-poster.jpg" aria-hidden="true" tabIndex={-1}>
            <source src="/commercial-hero.mp4" type="video/mp4" media="(min-width: 768px)" />
            <source src="/commercial-hero-mobile.mp4" type="video/mp4" />
          </video>
          <div className="cm-hero-fade" aria-hidden="true" />

          <div className="cm-hero-copy">
            <h1 className="cm-h1">Detailing for the vans and trucks that run your business</h1>
            <p className="cm-hero-lede">
              Mobile detailing for commercial vehicles and fleets in Iowa Colony and the surrounding area.
              Small vans start at ${Math.min(...allPackages.map((p) => p.commercialVan))}.
            </p>
            <div className="cm-hero-ctas">
              <Link href={quoteHref} className="btn-ice cm-btn">
                <ClipboardList size={17} /> Request a fleet quote
              </Link>
              <a href="#van-pricing" className="btn-outline-ice cm-btn cm-btn-ghost">
                See van pricing
              </a>
            </div>
          </div>
        </section>

        {/* ══ WHAT WE DETAIL ═══════════════════════════════════════ */}
        <section className="cm-strip" aria-label="Vehicles we detail">
          <ul className="cm-strip-list">
            {vehicleTypes.map(({ Icon, label }) => (
                <li key={label}><Icon size={18} color={ICE} aria-hidden="true" /> {label}</li>
            ))}
          </ul>
        </section>

        {/* ══ WHY ═════════════════════════════════════════════════ */}
        <section className="cm-section cm-why">
          <h2 className="cm-h2 cm-why-title">Built for vehicles that can&apos;t sit idle</h2>
          <ul className="cm-why-list">
            {reasons.map(({ Icon, title, text }) => (
                <li key={title}>
                  <Icon size={22} color={ICE} aria-hidden="true" />
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
            ))}
          </ul>
        </section>

        {/* ══ RATE SHEET ══════════════════════════════════════════ */}
        <section id="van-pricing" className="cm-section cm-rates">
          <div className="cm-rates-intro">
            <h2 className="cm-h2">Small commercial van pricing</h2>
            <p>Starting prices for small commercial vans in standard condition. Each package matches the service on our Packages page, sized for a van.</p>
            <Link href="/packages" className="cm-textlink">What each package includes <ChevronRight size={15} /></Link>
          </div>

          <ol className="cm-rate-list">
            {allPackages.map((pkg) => (
                <li key={pkg.id}>
                  <span className="cm-rate-name">
                    {pkg.name}
                    <small>{pkg.label}</small>
                  </span>
                  <span className="cm-rate-dots" aria-hidden="true" />
                  <span className="cm-rate-price"><span className="cm-rate-from">from</span> ${pkg.commercialVan}</span>
                </li>
            ))}
          </ol>
        </section>

        {/* ══ CUSTOM QUOTE BAND ═══════════════════════════════════ */}
        <section className="cm-quote-band">
          <div className="cm-quote-inner">
            <div>
              <h2 className="cm-h2">Larger vehicles and whole fleets are quoted individually</h2>
              <p>
                Large commercial vehicles, Sprinter vans, passenger vans, fleet vehicles, and work vehicles require a custom quote.
                Final pricing depends on vehicle dimensions, interior configuration, condition, and service requirements.
              </p>
              <Link href="/packages#paint-protection" className="cm-textlink">
                <Shield size={15} /> IceLux Shield and Crystal Coat are available for Sprinter vans
              </Link>
            </div>
            <Link href={quoteHref} className="btn-ice cm-btn cm-quote-btn">
              <ClipboardList size={17} /> Request a fleet quote
            </Link>
          </div>
        </section>

        {/* ══ RESULTS: reel + before/after ════════════════════════ */}
        <section className="cm-section cm-results">
          <div className="cm-results-head">
            <h2 className="cm-h2">One Sprinter, inside and out</h2>
            <p>A Sprinter passenger van, start to finish: foam wash, wheels, glass, and every seat row.</p>
          </div>

          <div className="cm-results-grid">
            <figure className="cm-reel">
              <video ref={reelVideo} muted autoPlay loop playsInline preload="metadata"
                     poster="/commercial-sprinter-poster.jpg"
                     aria-label="Video of IceLux detailing a Mercedes Sprinter passenger van, inside and out">
                <source src="/commercial-sprinter.mp4" type="video/mp4" />
              </video>
            </figure>

            <div className="cm-ba">
              <figure>
                <Image src="/before van 1.jpg" alt="Sprinter cab before detailing, with debris on the floor and dust on the seat" fill sizes="(min-width: 900px) 22rem, 50vw" className="object-cover" />
                <figcaption>Before</figcaption>
              </figure>
              <figure>
                <Image src="/after 2.jpg" alt="A Sprinter cab after detailing, with clean floor mats and seats" fill sizes="(min-width: 900px) 22rem, 50vw" className="object-cover" />
                <figcaption className="is-after">After</figcaption>
              </figure>
              <figure className="cm-ba-wide">
                <Image src="/after silver van full.jpg" alt="Silver Sprinter passenger van after its exterior detail" fill sizes="(min-width: 900px) 45rem, 100vw" className="object-cover" style={{ objectPosition: "center 60%" }} />
              </figure>
              <Link href="/gallery" className="cm-textlink cm-ba-link">See more in the gallery <ChevronRight size={15} /></Link>
            </div>
          </div>
        </section>

        {/* ══ HOW IT WORKS: a real sequence ═══════════════════════ */}
        <section className="cm-section cm-steps">
          <h2 className="cm-h2">How fleet detailing works</h2>
          <ol className="cm-timeline">
            {steps.map((s, i) => (
                <li key={s.title}>
                  <span className="cm-node" aria-hidden="true">{i + 1}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
            ))}
          </ol>
        </section>

        {/* ══ CLOSING CTA ═════════════════════════════════════════ */}
        <section className="cm-close">
          <Image src="/after silver van 2 full.jpg" alt="" fill aria-hidden="true" className="object-cover" sizes="100vw" style={{ objectPosition: "center 45%" }} />
          <div className="cm-close-shade" aria-hidden="true" />
          <div className="cm-close-copy">
            <h2 className="cm-h2">Keep every vehicle looking like your brand</h2>
            <p>Tell us what you drive and how many. We&apos;ll send a quote that fits your schedule.</p>
            <div className="cm-hero-ctas">
              <Link href={quoteHref} className="btn-ice cm-btn"><ClipboardList size={17} /> Request a fleet quote</Link>
              <a href={`tel:${siteConfig.phone}`} className="btn-outline-ice cm-btn cm-btn-ghost"><Phone size={16} /> {siteConfig.phone}</a>
            </div>
          </div>
        </section>

        <style>{`
        .cm { background: ${BG}; color: ${TEXT}; }
        .cm-h1 { font-family: ${DISPLAY}; font-weight: 700; font-size: clamp(2.5rem, 6.2vw, 5rem); line-height: 1.02; letter-spacing: -0.015em; max-width: 19ch; text-wrap: balance; }
        .cm-h2 { font-family: ${DISPLAY}; font-weight: 700; font-size: clamp(1.9rem, 4vw, 2.75rem); line-height: 1.08; text-wrap: balance; }
        .cm-btn { display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.95rem 1.6rem; border-radius: 9999px; font-size: 0.975rem; font-weight: 600; }
        .cm-btn-ghost { background: rgba(5,9,18,0.45); }
        .cm-textlink { display: inline-flex; align-items: center; gap: 0.375rem; color: ${ICE}; font-size: 0.9rem; font-weight: 600; }
        .cm-textlink:hover { color: ${ICE_SOFT}; }
        .cm-section { max-width: 72rem; margin: 0 auto; padding: 5.5rem 1.25rem; }
        .cm a:focus-visible, .cm button:focus-visible { outline: 2px solid ${ICE}; outline-offset: 3px; }

        /* Hero: the three-bay film, shown, not hidden */
        .cm-hero { position: relative; min-height: calc(100svh - 72px); display: flex; align-items: flex-end; overflow: hidden; background: ${BG}; }
        .cm-hero-video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
        .cm-hero-fade { position: absolute; inset: 0; background:
            linear-gradient(to top, ${BG} 0%, rgba(5,9,18,0.88) 30%, rgba(5,9,18,0.25) 62%, rgba(5,9,18,0.15) 100%); }
        .cm-hero-copy { position: relative; width: 100%; max-width: 72rem; margin: 0 auto; padding: 0 1.25rem 3.5rem;
            opacity: 0; transform: translateY(18px); transition: opacity 0.8s ease 0.15s, transform 0.8s ease 0.15s; }
        .cm-hero[data-loaded="true"] .cm-hero-copy { opacity: 1; transform: none; }
        .cm-hero-lede { color: rgba(234,248,255,0.82); font-size: 1.0625rem; line-height: 1.7; max-width: 36rem; margin: 1.25rem 0 2rem; }
        .cm-hero-ctas { display: flex; flex-wrap: wrap; gap: 0.875rem; }
        @media (min-width: 1024px) { .cm-hero { min-height: min(86vh, 860px); } .cm-hero-copy { padding-bottom: 4.5rem; } }

        /* Vehicle strip */
        .cm-strip { border-top: 1px solid ${LINE}; border-bottom: 1px solid ${LINE}; background: ${BG2}; }
        .cm-strip-list { max-width: 72rem; margin: 0 auto; padding: 1.1rem 1.25rem; display: grid; grid-template-columns: 1fr 1fr; gap: 0.9rem 1.5rem; }
        .cm-strip-list li { display: flex; align-items: center; gap: 0.6rem; color: ${TEXT}; font-size: 0.9rem; font-weight: 500; }
        @media (min-width: 900px) { .cm-strip-list { display: flex; justify-content: space-between; } }

        /* Why */
        .cm-why { display: grid; gap: 2.5rem; }
        .cm-why-title { max-width: 20ch; }
        .cm-why-list { display: grid; gap: 2rem; }
        .cm-why-list li { border-top: 1px solid ${LINE}; padding-top: 1.25rem; }
        .cm-why-list h3 { font-size: 1.05rem; font-weight: 700; margin: 0.85rem 0 0.4rem; }
        .cm-why-list p { color: ${MUTED}; font-size: 0.925rem; line-height: 1.65; max-width: 32ch; }
        @media (min-width: 900px) { .cm-why { grid-template-columns: 1fr 2fr; align-items: start; } .cm-why-list { grid-template-columns: repeat(3, 1fr); gap: 2rem; } }

        /* Rate sheet */
        .cm-rates { display: grid; gap: 2.5rem; border-top: 1px solid ${LINE}; }
        .cm-rates-intro p { color: ${MUTED}; font-size: 0.975rem; line-height: 1.7; margin: 1rem 0 1.25rem; max-width: 30rem; }
        .cm-rate-list li { display: flex; align-items: baseline; gap: 0.75rem; padding: 1.05rem 0; border-bottom: 1px solid ${LINE}; }
        .cm-rate-list li:first-child { border-top: 1px solid ${LINE}; }
        .cm-rate-name { display: flex; flex-direction: column; font-size: 1.075rem; font-weight: 600; }
        .cm-rate-name small { color: ${MUTED}; font-size: 0.8rem; font-weight: 400; margin-top: 0.15rem; }
        .cm-rate-dots { flex: 1; border-bottom: 1px dotted rgba(140,169,189,0.45); transform: translateY(-0.35rem); min-width: 1.5rem; }
        .cm-rate-price { font-family: ${DISPLAY}; font-size: 2rem; font-weight: 700; line-height: 1; white-space: nowrap; font-variant-numeric: lining-nums; }
        .cm-rate-from { font-family: inherit; font-size: 0.95rem; font-weight: 500; color: ${MUTED}; margin-right: 0.15rem; }
        @media (min-width: 900px) { .cm-rates { grid-template-columns: 2fr 3fr; gap: 4rem; align-items: start; } }

        /* Quote band */
        .cm-quote-band { background: linear-gradient(120deg, #0A1A2E 0%, #071426 100%); border-top: 1px solid rgba(43,203,255,0.3); border-bottom: 1px solid rgba(43,203,255,0.3); }
        .cm-quote-inner { max-width: 72rem; margin: 0 auto; padding: 3.5rem 1.25rem; display: grid; gap: 2rem; align-items: center; }
        .cm-quote-inner h2 { font-size: clamp(1.6rem, 3.2vw, 2.2rem); max-width: 26ch; }
        .cm-quote-inner p { color: ${MUTED}; font-size: 0.95rem; line-height: 1.7; margin: 0.9rem 0 1.1rem; max-width: 40rem; }
        .cm-quote-btn { justify-self: start; }
        @media (min-width: 900px) { .cm-quote-inner { grid-template-columns: 1fr auto; gap: 3rem; } }

        /* Results */
        .cm-results-head { max-width: 38rem; margin-bottom: 2.5rem; }
        .cm-results-head p { color: ${MUTED}; font-size: 0.975rem; line-height: 1.7; margin-top: 0.9rem; }
        .cm-results-grid { display: grid; gap: 1rem; }
        .cm-reel { position: relative; border-radius: 1.25rem; overflow: hidden; border: 1px solid rgba(43,203,255,0.3); aspect-ratio: 9 / 16; max-height: 78vh; background: ${BG3}; justify-self: center; width: min(100%, 24rem); }
        .cm-reel video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
        .cm-ba { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; align-content: start; }
        .cm-ba figure { position: relative; aspect-ratio: 4 / 5; border-radius: 0.875rem; overflow: hidden; background: ${BG3}; }
        .cm-ba figcaption { position: absolute; left: 0.75rem; top: 0.75rem; padding: 0.3rem 0.75rem; border-radius: 9999px; font-size: 0.78rem; font-weight: 600; background: rgba(5,9,18,0.82); color: ${TEXT}; }
        .cm-ba figcaption.is-after { background: ${ICE}; color: ${BG}; }
        .cm-ba .cm-ba-wide { grid-column: 1 / -1; aspect-ratio: 16 / 9; }
        .cm-ba-link { grid-column: 1 / -1; margin-top: 0.25rem; }
        @media (min-width: 900px) {
          .cm-results-grid { grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); gap: 1.5rem; align-items: start; }
          .cm-reel { width: 100%; max-height: none; }
          .cm-ba .cm-ba-wide { aspect-ratio: 16 / 8; }
        }

        /* Timeline */
        .cm-steps { border-top: 1px solid ${LINE}; }
        .cm-timeline { position: relative; display: grid; gap: 2rem; margin-top: 2.75rem; }
        .cm-timeline li { position: relative; padding-left: 3.25rem; }
        .cm-timeline li::before { content: ""; position: absolute; left: 1.05rem; top: 2.4rem; bottom: -2rem; width: 1px; background: ${LINE}; }
        .cm-timeline li:last-child::before { display: none; }
        .cm-node { position: absolute; left: 0; top: 0; width: 2.2rem; height: 2.2rem; border-radius: 9999px; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.95rem; color: ${BG}; background: ${ICE}; }
        .cm-timeline h3 { font-size: 1.1rem; font-weight: 700; margin: 0.2rem 0 0.45rem; }
        .cm-timeline p { color: ${MUTED}; font-size: 0.925rem; line-height: 1.65; max-width: 30ch; }
        @media (min-width: 900px) {
          .cm-timeline { grid-template-columns: repeat(3, 1fr); gap: 2.5rem; }
          .cm-timeline li { padding-left: 0; padding-top: 3.5rem; }
          .cm-timeline li::before { left: 2.6rem; right: -2.5rem; top: 1.1rem; bottom: auto; width: auto; height: 1px; }
        }

        /* Closing */
        .cm-close { position: relative; overflow: hidden; border-top: 1px solid ${LINE}; }
        .cm-close-shade { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(5,9,18,0.95) 0%, rgba(5,9,18,0.86) 55%, rgba(5,9,18,0.6) 100%); }
        .cm-close-copy { position: relative; max-width: 72rem; margin: 0 auto; padding: 6rem 1.25rem; }
        .cm-close-copy h2 { max-width: 18ch; }
        .cm-close-copy p { color: rgba(234,248,255,0.8); font-size: 1rem; line-height: 1.7; margin: 1rem 0 2rem; max-width: 32rem; }

        @media (prefers-reduced-motion: reduce) { .cm-hero-copy { transition: none; opacity: 1; transform: none; } }
      `}</style>
      </div>
  );
}
