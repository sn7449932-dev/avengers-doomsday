"use client";

import { useRef } from "react";
import { signals } from "@/lib/signals";
import { TIMELINE_UNITS } from "@/lib/constants";
import { NAV_TARGETS, scrollToUnit } from "@/lib/navigation";
import { useRaf } from "@/lib/useRaf";
import styles from "./ui.module.css";

const NAV = [
  { label: "Overview", unit: NAV_TARGETS.overview },
  { label: "Universe", unit: NAV_TARGETS.universe },
  { label: "Heroes", unit: NAV_TARGETS.heroes },
  { label: "Trailers", unit: NAV_TARGETS.trailers },
  { label: "Tickets", unit: NAV_TARGETS.tickets },
] as const;

function getActiveLabel(u: number) {
  if (u >= 43.65) return "Tickets";
  if (u >= 23.8) return "Trailers";
  if (u >= 16.7) return "Universe";
  if (u >= 11.5) return "Heroes";
  return "Overview";
}

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/**
 * The website header + navigation. It doesn't exist during the Marvel intro —
 * it slides in as the camera exits the portal into the Hero, keyed off the
 * scroll-driven `signals.header`. It retires again as the horizontal timeline
 * begins so the cinematic back-half (reel → finale) stays immersive; the footer
 * carries the nav at the very end.
 */
export default function SiteHeader() {
  const ref = useRef<HTMLElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  useRaf(() => {
    const el = ref.current;
    if (!el) return;
    const h = signals.header * (1 - smoothstep(0.01, 0.16, signals.reel));
    el.style.opacity = h.toFixed(3);
    el.style.transform = `translateY(${((1 - h) * -18).toFixed(2)}px)`;
    el.style.pointerEvents = h > 0.5 ? "auto" : "none";
    el.style.visibility = h < 0.008 ? "hidden" : "visible";

    const active = getActiveLabel(signals.scroll * TIMELINE_UNITS);
    for (let i = 0; i < NAV.length; i++) {
      const a = linkRefs.current[i];
      if (!a) continue;
      const isAct = NAV[i].label === active;
      if (a.dataset.active !== (isAct ? "true" : "false")) {
        a.dataset.active = isAct ? "true" : "false";
      }
    }
  });

  const handleNav = (e: React.MouseEvent, unit: number) => {
    e.preventDefault();
    scrollToUnit(unit);
  };

  return (
    <header ref={ref} className={styles.header} style={{ opacity: 0, visibility: "hidden" }}>
      <a
        href="#top"
        className={styles.brand}
        onClick={(e) => handleNav(e, NAV_TARGETS.top)}
        aria-label="Back to top"
      >
        <span className={styles.mark} aria-hidden />
        <span className={styles.brandText}>
          MARVEL<b>STUDIOS</b>
        </span>
      </a>
      <nav className={styles.nav} aria-label="Primary">
        {NAV.map((item, i) => (
          <a
            key={item.label}
            ref={(el) => {
              linkRefs.current[i] = el;
            }}
            href={`#${item.label.toLowerCase()}`}
            className={styles.navLink}
            data-active="false"
            onClick={(e) => handleNav(e, item.unit)}
          >
            {item.label}
          </a>
        ))}
      </nav>
      <button
        className={styles.cta}
        type="button"
        onClick={() => scrollToUnit(NAV_TARGETS.tickets)}
      >
        Get Tickets
      </button>
    </header>
  );
}
