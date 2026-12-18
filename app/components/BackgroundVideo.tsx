"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Silent, looping background video that never shows the browser's play button.
 *
 * - The still poster is a real image underneath, so visitors always see a picture.
 * - The video fades in only once it is actually playing, so there is no flash of
 *   Safari's play button or a blank frame while it loads.
 * - iPhones in Low Power Mode (and some data-saver modes) block autoplay. Then the
 *   poster stays, and the video starts on the visitor's first tap or swipe,
 *   which browsers allow.
 * - Visitors who ask their device to reduce motion keep the still image.
 */
export default function BackgroundVideo({
  src, mobileSrc, poster, label, className = "", objectPosition = "center",
}: {
  src: string;              // desktop file (and the only file if mobileSrc is not given)
  mobileSrc?: string;       // lighter file for screens under 768px wide
  poster: string;
  label?: string;           // set when the video is content; omit for decoration
  className?: string;
  objectPosition?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { v.pause(); return; }

    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
    v.setAttribute("webkit-playsinline", "");

    const tryPlay = () => { v.play().catch(() => { /* blocked: poster stays until a tap */ }); };
    const onPlaying = () => setPlaying(true);
    const onGesture = () => { if (v.paused) tryPlay(); };
    const onVisible = () => { if (document.visibilityState === "visible" && v.paused) tryPlay(); };

    v.addEventListener("playing", onPlaying);
    v.addEventListener("timeupdate", onPlaying);
    // It may already be playing (autoplay can start before this code runs).
    if (!v.paused && v.readyState >= 2) setTimeout(onPlaying, 0);
    window.addEventListener("touchend", onGesture, { passive: true });
    window.addEventListener("click", onGesture);
    window.addEventListener("scroll", onGesture, { passive: true });
    document.addEventListener("visibilitychange", onVisible);
    tryPlay();

    return () => {
      v.removeEventListener("playing", onPlaying);
      v.removeEventListener("timeupdate", onPlaying);
      window.removeEventListener("touchend", onGesture);
      window.removeEventListener("click", onGesture);
      window.removeEventListener("scroll", onGesture);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return (
      <div className={`bgv ${className}`} aria-hidden={label ? undefined : true}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="bgv-poster" src={poster} alt={label ?? ""} style={{ objectPosition }} />
        <video
            ref={ref}
            className="bgv-video"
            data-playing={playing}
            muted autoPlay loop playsInline preload="auto"
            disablePictureInPicture disableRemotePlayback controls={false}
            tabIndex={-1} aria-hidden="true"
            style={{ objectPosition }}
        >
          {mobileSrc && <source src={src} type="video/mp4" media="(min-width: 768px)" />}
          <source src={mobileSrc ?? src} type="video/mp4" />
        </video>
      </div>
  );
}
