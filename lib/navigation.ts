import type Lenis from "lenis";
import { TIMELINE_UNITS } from "./constants";

let lenisInstance: Lenis | null = null;

export function setLenisInstance(instance: Lenis | null) {
  lenisInstance = instance;
}

/** Smooth quintic ease-in-out for cinematic programmatic scroll transitions. */
const easeInOutQuint = (t: number) =>
  t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;

/**
 * Timeline unit targets (matching T in Experience.tsx, where 100vh = 1 unit).
 */
export const NAV_TARGETS = {
  top: 0,
  overview: 8.6, // Section 2b — Hero trailer & overview
  heroes: 13.8, // Section 2 — Character Orbit
  universe: 18.4, // Section 3 — Cinematic Story Stack
  trailers: 26.5, // Section 4 — Horizontal Cinematic Timeline
  saga: 39.8, // Section 6 — MCU Timeline
  tickets: TIMELINE_UNITS, // Section 7 + Footer
} as const;

export type NavTargetKey = keyof typeof NAV_TARGETS;

/**
 * Smoothly glides the viewport along the scroll timeline to a given unit.
 * Duration scales gently with distance so short hops feel crisp and long
 * cross-experience travels feel unhurried and cinematic.
 */
export function scrollToUnit(unit: number) {
  if (typeof window === "undefined") return;
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const clamped = Math.max(0, Math.min(TIMELINE_UNITS, unit));
  const targetY = (clamped / TIMELINE_UNITS) * maxScroll;

  if (lenisInstance) {
    const viewports = Math.abs(targetY - window.scrollY) / Math.max(1, window.innerHeight);
    const duration = Math.min(2.6, Math.max(1.05, 0.85 + viewports * 0.065));
    lenisInstance.scrollTo(targetY, {
      duration,
      easing: easeInOutQuint,
    });
    return;
  }

  window.scrollTo({ top: targetY, behavior: "smooth" });
}
