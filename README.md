# AVENGERS: DOOMSDAY — Cinematic Scroll Experience

A scroll-driven cinematic web experience built with **Next.js**, **React Three Fiber (Three.js)**, **GSAP ScrollTrigger**, and **Lenis** smooth scrolling.

- **Live Demo:** https://sn7449932-dev.github.io/avengers-doomsday/
- **Repository:** https://github.com/sn7449932-dev/avengers-doomsday
- **Author:** [Shreyansh](https://github.com/sn7449932-dev) · [LinkedIn](https://www.linkedin.com/in/shreyansh-80b703392/)

---

## Experience Overview

Every transition, trailer playhead, camera move, and 3D effect is synchronized to a single GSAP ScrollTrigger master timeline driven by Lenis smooth scrolling:

1. **Storm & Marvel Intro (`VideoLayer` + WebGL Atmosphere):** Volumetric fog, lightning bolts, particle fields, and frame-accurate scroll scrubbing through the Marvel Studios intro.
2. **Portal Dive & Hero Sequence (`Portal`, `CameraRig`, `CinematicText`, `HeroOverlay`):** A custom GLSL energy rift carries the camera into the Phase 01 Hero trailer with synced narrative beats and a live scrub progress bar.
3. **3D Character Showcase (`DoomModel` + `CharacterOrbit`):** A rim-lit 3D Doctor Doom centerpiece surrounded by 6 orbiting character `<video>` cards (*Doctor Doom, Black Panther, Cyclops, Mystique, Gambit, Namor*) that straddle the WebGL canvas in real z-depth.
4. **Cinematic Story Stack (`StoryStack`):** Six stacked fullscreen poster chapters (*Doctor Doom, Thor, Loki, Cyclops, Shang-Chi, Fantastic Four*) with per-panel accent lighting and depth parallax.
5. **Horizontal Cinematic Reel (`HorizontalReel`):** Scroll-pinned horizontal strip with perspective focus, inner parallax, and eased travel into and out of the sequence.
6. **Finale Scrub & MCU Timeline (`TimelineImage` + `TitleReveal`):** Scroll-scrubbed battle sequence melting into a vertical pan across the MCU timeline artwork, closing on the *Avengers: Doomsday* title reveal and minimal footer.
7. **Smooth Section Navigation (`SiteHeader`, `SiteFooter`, `lib/navigation.ts`):** Header and footer links smoothly glide between sections via Lenis with dynamic active-link tracking.

---

## Tech Stack

- **Framework:** Next.js 16 (`output: "export"` static export), React 19, TypeScript
- **3D & Shaders:** Three.js, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, custom GLSL shaders
- **Motion & Scroll:** GSAP + ScrollTrigger, Lenis, Framer Motion
- **State:** Zustand + mutable per-frame `signals` bus (`lib/signals.ts`)

---

## Project Structure

```text
├── .github/workflows/deploy.yml   # Automated GitHub Pages build & deployment
├── app/
│   ├── globals.css                # Global theme tokens & stage layering
│   ├── layout.tsx                 # Fonts (Anton, Chakra Petch) & SEO metadata
│   └── page.tsx                   # Entry page rendering <Experience />
├── components/
│   ├── Experience.tsx             # Master ScrollTrigger timeline & scroll track
│   ├── overlays/                  # VideoLayer, CharacterOrbit, StoryStack, HorizontalReel, TimelineImage, TitleReveal, CinematicText, FlashOverlay
│   ├── ui/                        # SiteHeader, SiteFooter, HeroOverlay, ScrollCue
│   └── webgl/                     # CinematicCanvas, CameraRig, Portal, Lightning, ParticleField, Sparks, VolumetricFog, Effects, DoomModel
├── lib/
│   ├── constants.ts               # Palette, scroll heights, timeline units, assetPath()
│   ├── navigation.ts              # Lenis section targets & smooth scroll helper
│   ├── signals.ts                 # Per-frame shared animation signal bus
│   ├── useLenis.ts                # Lenis + GSAP ticker integration
│   ├── useRaf.ts                  # Shared requestAnimationFrame hook
│   └── videos.ts                  # Synchronous video element scrubbing & priming
├── public/                        # Trailers, character clips, posters, and story artwork
└── next.config.ts                 # Static export & optional NEXT_PUBLIC_BASE_PATH support
```

---

## Getting Started

### Prerequisites

- Node.js `>= 20.9`

### Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build (Static Export)

```bash
npm run build
```

This generates the static bundle inside `out/`. To build for a subpath (such as GitHub Pages), set `NEXT_PUBLIC_BASE_PATH`:

```bash
NEXT_PUBLIC_BASE_PATH=/avengers-doomsday npm run build
```

---

## Deployment

Pushing to `main` triggers [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which builds the static export with `NEXT_PUBLIC_BASE_PATH` and deploys `out/` to **GitHub Pages** at:

`https://sn7449932-dev.github.io/avengers-doomsday/`

---

## Disclaimer

This is a non-commercial fan concept built by **Shreyansh** ([@sn7449932-dev](https://github.com/sn7449932-dev)) and is not affiliated with Marvel Studios.
