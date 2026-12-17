"use client";

import { useRef } from "react";
import { signals } from "@/lib/signals";
import { NAV_TARGETS, scrollToUnit } from "@/lib/navigation";
import { useRaf } from "@/lib/useRaf";
import styles from "./footer.module.css";

/**
 * The closing footer — rises from the bottom after the title reveal, driven by
 * `signals.footer`. Minimal + elegant, in the same dark-green cinematic language.
 * Links are placeholders for now.
 */
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const NAV = [
  { label: "Overview", unit: NAV_TARGETS.overview },
  { label: "Characters", unit: NAV_TARGETS.heroes },
  { label: "Story", unit: NAV_TARGETS.universe },
  { label: "Timeline", unit: NAV_TARGETS.trailers },
] as const;
const SOCIAL = ["Instagram", "X", "YouTube"];

export default function SiteFooter() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const footRef = useRef<HTMLElement>(null);

  useRaf(() => {
    const foot = signals.footer;
    const wrap = wrapRef.current;
    if (!wrap) return;
    if (foot <= 0.0006) {
      if (wrap.style.visibility !== "hidden") wrap.style.visibility = "hidden";
      return;
    }
    wrap.style.visibility = "visible";
    if (footRef.current) {
      footRef.current.style.transform = `translateY(${((1 - foot) * 100).toFixed(2)}%)`;
      footRef.current.style.opacity = smoothstep(0, 0.42, foot).toFixed(3);
    }
  });

  const noop = (e: React.MouseEvent) => e.preventDefault();
  const handleNav = (e: React.MouseEvent, unit: number) => {
    e.preventDefault();
    scrollToUnit(unit);
  };

  return (
    <div className={styles.wrap} ref={wrapRef} style={{ visibility: "hidden" }}>
      <footer className={styles.footer} ref={footRef} style={{ opacity: 0 }}>
        <span className={styles.glow} />
        <div className={styles.inner}>
          <div className={styles.brand}>
            <a
              href="#top"
              className={styles.mark}
              onClick={(e) => handleNav(e, NAV_TARGETS.top)}
              aria-label="Back to top"
            >
              Doomsday<span>.</span>
            </a>
            <span className={styles.tag}>A scroll-driven cinematic concept experience.</span>
          </div>

          <nav aria-label="Footer">
            <div className={styles.colHead}>Explore</div>
            <div className={styles.links}>
              {NAV.map((item) => (
                <a
                  key={item.label}
                  href={`#${item.label.toLowerCase()}`}
                  onClick={(e) => handleNav(e, item.unit)}
                >
                  {item.label}
                </a>
              ))}
            </div>
          </nav>

          <div>
            <div className={styles.colHead}>Follow</div>
            <div className={styles.social}>
              {SOCIAL.map((l) => (
                <a key={l} href="#" onClick={noop}>
                  {l}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.rule} />
        <div className={styles.base}>
          <span>© 2026 Shreyansh · Fan concept, not affiliated with Marvel.</span>
          <span>Built by Shreyansh as a cinematic web experience.</span>
        </div>
      </footer>
    </div>
  );
}
