"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { useLenis } from "@/lib/useLenis";
import { useExperience } from "@/lib/store";
import { signals } from "@/lib/signals";
import { getVideoEl, scrubEl } from "@/lib/videos";
import { VIDEO, SCROLL, TIMELINE_UNITS } from "@/lib/constants";

import CinematicCanvas from "@/components/webgl/CinematicCanvas";
import VideoLayer from "@/components/overlays/VideoLayer";
import CharacterOrbit from "@/components/overlays/CharacterOrbit";
import StoryStack from "@/components/overlays/StoryStack";
import HorizontalReel from "@/components/overlays/HorizontalReel";
import TimelineImage from "@/components/overlays/TimelineImage";
import TitleReveal from "@/components/overlays/TitleReveal";
import FlashOverlay from "@/components/overlays/FlashOverlay";
import CinematicText from "@/components/overlays/CinematicText";
import ScrollCue from "@/components/ui/ScrollCue";
import SiteHeader from "@/components/ui/SiteHeader";
import HeroOverlay from "@/components/ui/HeroOverlay";
import SiteFooter from "@/components/ui/SiteFooter";

// Master timeline positions (arbitrary units; ScrollTrigger scrubs scroll→time).
// Matches the SCROLL section heights (vh/100) so the scrub feels even.
const T = {
  introEnd: 1.4,
  marvelEnd: 3.8,
  portalStart: 3.9,
  heroEnter: 4.7, // Section 2 begins — website chrome enters
  textStart: 5.2, // Section 2a — cinematic text sequence
  textEnd: 7.8,
  videoStart: 7.7, // Hero — Doom video fades in softly + scrubs
  videoEnd: 11.4,
  showcaseStart: 11.5, // Section 2 rises smoothly as the hero crossfades out
  showcaseEnd: 16.4, // the 6-card orbit completes
  showcaseOutStart: 16.45, // Section 2 dissolves cleanly into Section 3
  storyStart: 16.7, // Section 3 (story stack) begins
  storyEnd: 23.4, // Panel 6 fully revealed (brief settle before reel)
  reelStart: 23.8, // Section 4 — horizontal cinematic timeline crossfades in
  reelEnd: 31.1, // the strip finishes its right→left travel
  finaleStart: 30.5, // Section 5 — the battle crossfades in as the reel exits
  finaleFadeEnd: 31.45, // opacity reaches 1
  finaleScrubStart: 31.45, // the battle video begins scrubbing frame-by-frame
  finaleScrubEnd: 38.4, // Cap frame; then the battle melts into the timeline artwork
  mcuStart: 38.45, // Section 6 — the MCU timeline image pans vertically
  mcuEnd: 44.1,
  titleStart: 43.65, // Section 7 — AVENGERS DOOMSDAY title reveal crossfades in
  titleFadeEnd: 44.85,
  footerStart: 47.2, // the minimal footer rises smoothly at the very end
  // total is derived from SCROLL so the scroll↔time map never drifts; the last
  // tween (footer) ends here to pad the timeline.
  total: TIMELINE_UNITS,
};

/**
 * The director — but the user holds the reins. A single scrubbed ScrollTrigger
 * master maps scroll position onto every cinematic value: the storm builds, the
 * Marvel intro scrubs frame-by-frame, a portal dive carries the camera into the
 * Hero, then the Doom trailer scrubs. Nothing plays on its own.
 */
export default function Experience() {
  const [mounted, setMounted] = useState(false);
  useLenis();
  const trackRef = useRef<HTMLDivElement>(null);
  const builtRef = useRef(false);

  useEffect(() => setMounted(true), []);

  // ── pointer tracking + video decoder priming (no audio) ─────────
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      signals.mtx = (e.clientX / window.innerWidth) * 2 - 1;
      signals.mty = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    // Re-prime the trailers on the first gesture as a safety net so scrubbing
    // always paints real frames. (The experience is completely silent.)
    let started = false;
    const onGesture = () => {
      if (started) return;
      started = true;
      useExperience.getState().start();
    };
    const evs = ["pointerdown", "keydown", "touchstart", "wheel", "scroll"] as const;
    evs.forEach((e) => window.addEventListener(e, onGesture, { passive: true }));

    const rm = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (rm?.matches) useExperience.getState().setReduceMotion(true);

    return () => {
      window.removeEventListener("pointermove", onMove);
      evs.forEach((e) => window.removeEventListener(e, onGesture));
    };
  }, []);

  // ── scroll-scrubbed master ──────────────────────────────────────
  useEffect(() => {
    if (!mounted || builtRef.current || !trackRef.current) return;
    builtRef.current = true;
    useExperience.getState().setPhase("intro");

    const heroThreshold = T.heroEnter / T.total;

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: trackRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.45,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          signals.scroll = self.progress;
          // Drive the DOM trailers directly on the scroll event — synchronous,
          // never rAF-throttled: fade + frame-accurate seek.
          const marvel = getVideoEl("marvel");
          const hero = getVideoEl("hero");
          const finale = getVideoEl("finale");
          if (marvel) {
            marvel.style.opacity = signals.marvelOp.toFixed(3);
            if (signals.marvelOp > 0.002) scrubEl(marvel, signals.marvelT);
          }
          if (hero) {
            hero.style.opacity = signals.heroOp.toFixed(3);
            if (signals.heroOp > 0.002) scrubEl(hero, signals.heroT);
          }
          // Section 5 — the ending video is scroll-scrubbed exactly like the Hero:
          // opacity + frame-accurate currentTime driven on the scroll event.
          if (finale) {
            finale.style.opacity = signals.finale.toFixed(3);
            finale.style.visibility = signals.finale > 0.002 ? "visible" : "hidden";
            if (signals.finale > 0.002) scrubEl(finale, signals.finaleT);
          }
          const next = self.progress >= heroThreshold ? "hero" : "intro";
          if (useExperience.getState().phase !== next) useExperience.getState().setPhase(next);
        },
      },
    });

    // ── Section 1 · the void → the storm ─────────────────────────
    tl.to(signals, { energy: 1, duration: T.introEnd }, 0);
    tl.fromTo(signals, { marvelOp: 0 }, { marvelOp: 1, duration: 0.55 }, T.introEnd - 0.55);

    // ── Section 1 · Marvel intro scrubs ──────────────────────────
    tl.to(signals, { energy: 0.28, duration: 0.6 }, T.introEnd);
    tl.to(signals, { marvelT: VIDEO.marvelDur, duration: T.marvelEnd - T.introEnd }, T.introEnd);

    // ── continuous portal dive into the Hero (Marvel out, Hero NOT shown yet) ──
    tl.to(signals, { energy: 0.6, duration: 0.55, ease: "power1.inOut" }, T.marvelEnd);
    tl.to(signals, { portal: 1, duration: 0.95, ease: "power2.in" }, T.portalStart);
    tl.to(signals, { dolly: 1, duration: 0.95, ease: "power2.in" }, T.portalStart);
    tl.to(signals, { marvelOp: 0, duration: 0.45, ease: "power1.inOut" }, T.heroEnter - 0.35); // dissolves into portal flash
    tl.to(signals, { header: 1, duration: 0.85, ease: "power2.out" }, T.heroEnter); // website chrome enters
    tl.to(signals, { portal: 0, duration: 0.95, ease: "power2.out" }, T.portalStart + 0.95);
    tl.to(signals, { dolly: 0, duration: 1.05, ease: "power2.out" }, T.portalStart + 0.95);

    // ── Section 2a · cinematic text sequence over the atmosphere (video hidden) ──
    tl.to(signals, { energy: 0.12, duration: 0.9, ease: "power1.inOut" }, T.heroEnter + 0.3);
    // (the text beats are driven by CinematicText via scroll windows)

    // ── Section 2b · the Doom video APPEARS (whole, centered) as the focus,
    //    green atmosphere filling the sides (energy 0.15 → richer haze, no strikes) ──
    tl.to(signals, { heroOp: 1, duration: 0.65, ease: "power2.out" }, T.videoStart);
    tl.to(signals, { energy: 0.15, duration: 0.7, ease: "power1.inOut" }, T.videoStart);
    tl.to(signals, { heroT: VIDEO.heroDur, duration: T.videoEnd - T.videoStart }, T.videoStart);
    tl.to(signals, { energy: 0.13, duration: 0.8, ease: "power1.inOut" }, T.videoEnd - 0.2);

    // ── Section 2 (character showcase) rises smoothly as the Hero crossfades out ──
    tl.to(signals, { heroOp: 0, duration: 1.25, ease: "power2.inOut" }, T.videoEnd - 0.15);
    tl.to(signals, { showcase: 1, duration: T.showcaseEnd - T.showcaseStart, ease: "none" }, T.showcaseStart);
    tl.to(signals, { energy: 0.22, duration: 1.3, ease: "power1.inOut" }, T.showcaseStart);

    // ── Section 3 (cinematic story stack) — Section 2 dissolves smoothly without rewinding ──
    tl.to(signals, { showcaseOut: 1, duration: 1.15, ease: "power2.inOut" }, T.showcaseOutStart);
    tl.to(signals, { story: 1, duration: T.storyEnd - T.storyStart, ease: "none" }, T.storyStart);
    // richer, calmer haze behind the panels — no lightning (energy < strike threshold)
    tl.to(signals, { energy: 0.18, duration: 1.1, ease: "power1.inOut" }, T.storyStart);

    // ── Section 3 → 4 · story recedes into the horizontal cinematic timeline ──
    // Panel 6 settles briefly (23.4→23.8), then crossfades into the reel.
    tl.to(signals, { reel: 1, duration: T.reelEnd - T.reelStart, ease: "none" }, T.reelStart);
    tl.to(signals, { energy: 0.19, duration: 1.4, ease: "power1.inOut" }, T.reelStart); // green travel haze (no strikes)

    // ── Section 4 → 5 · the reel exits, the battle video crossfades in then scrubs ──
    tl.to(signals, { finale: 1, duration: T.finaleFadeEnd - T.finaleStart, ease: "power2.inOut" }, T.finaleStart);
    tl.to(signals, { energy: 0.15, duration: 1.6, ease: "power1.inOut" }, T.finaleStart); // calm ending atmosphere
    // Scroll-scrubbed battle (like the Hero): currentTime tracks scroll position —
    // down plays forward, up rewinds — through Thor → Doom → Captain America.
    tl.to(signals, { finaleT: VIDEO.finaleDur, duration: T.finaleScrubEnd - T.finaleScrubStart, ease: "none" }, T.finaleScrubStart);
    tl.to(signals, { finale: 0, duration: 1.0, ease: "power2.inOut" }, T.mcuStart); // battle melts into the timeline artwork

    // ── Section 6 · the MCU timeline artwork pans vertically ──
    tl.to(signals, { mcu: 1, duration: T.mcuEnd - T.mcuStart, ease: "none" }, T.mcuStart);
    tl.to(signals, { energy: 0.13, duration: 1.4, ease: "power1.inOut" }, T.mcuStart);

    // ── Section 7 · the AVENGERS DOOMSDAY title reveal (autoplay + loop) ──
    tl.to(signals, { title: 1, duration: T.titleFadeEnd - T.titleStart, ease: "power1.inOut" }, T.titleStart);
    tl.to(signals, { energy: 0.17, duration: 1.2, ease: "power1.inOut" }, T.titleStart);

    // ── Footer · a minimal close rises at the very end (ends at T.total) ──
    tl.to(signals, { footer: 1, duration: T.total - T.footerStart, ease: "power2.out" }, T.footerStart);

    if (process.env.NODE_ENV !== "production") {
      (window as unknown as Record<string, unknown>).__doom = { signals, tl, store: useExperience };
    }

    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
      builtRef.current = false;
    };
  }, [mounted]);

  const marvelVh = SCROLL.introAtmos + SCROLL.marvelScrub + SCROLL.transition;
  const heroVh = SCROLL.heroText + SCROLL.heroScrub + SCROLL.heroOutro;
  const showcaseVh = SCROLL.showcaseRise + SCROLL.showcaseOrbit + SCROLL.showcaseOut;
  const storyVh = SCROLL.storyStack;
  const reelVh = SCROLL.reelStrip;
  const finaleVh = SCROLL.finaleScrub;
  const mcuVh = SCROLL.mcuPan;
  const titleVh = SCROLL.titleHold;
  const footerVh = SCROLL.footerReveal;

  return (
    <>
      <div className="stage">
        {/* real fullscreen <video> trailers (z-index 1) */}
        <VideoLayer />
        {/* Section 3 — six stacked story panels (z-index 2) */}
        <StoryStack />
        {/* Section 4 — horizontal cinematic timeline (z-index 2) */}
        <HorizontalReel />
        {/* Section 5 — the battle is a scroll-scrubbed <video> in VideoLayer (z1) */}
        {/* Section 6 — the MCU timeline artwork pans vertically (z-index 2) */}
        <TimelineImage />
        {/* Section 7 — the AVENGERS DOOMSDAY title reveal, autoplay/loop (z-index 2) */}
        <TitleReveal />
        {/* Section 2 — character video cards; z-auto wrapper so each card's
            z-index straddles the atmosphere canvas (front over / behind the model) */}
        <CharacterOrbit />
        {/* transparent green atmosphere on top (z-index 3) */}
        {mounted && <CinematicCanvas />}
        <FlashOverlay />
        <CinematicText />
      </div>

      <SiteHeader />
      <HeroOverlay />
      <SiteFooter />
      <ScrollCue />

      {/* invisible scroll track — the distance the scrub travels over */}
      <div className="scroll-track" ref={trackRef} aria-hidden>
        <section style={{ height: `${marvelVh}vh` }} aria-label="Marvel Intro" />
        <section style={{ height: `${heroVh}vh` }} aria-label="Hero" />
        <section style={{ height: `${showcaseVh}vh` }} aria-label="Characters" />
        <section style={{ height: `${storyVh}vh` }} aria-label="Story" />
        <section style={{ height: `${reelVh}vh` }} aria-label="Timeline" />
        <section style={{ height: `${finaleVh}vh` }} aria-label="Finale" />
        <section style={{ height: `${mcuVh}vh` }} aria-label="Saga" />
        <section style={{ height: `${titleVh}vh` }} aria-label="Title" />
        <section style={{ height: `${footerVh}vh` }} aria-label="Footer" />
      </div>
    </>
  );
}
