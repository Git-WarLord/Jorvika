# Jorvika

Custom website for **Jorvika Studio** — digital marketing and software development built as one connected system.

## Stack

- **Framework:** Next.js 16 (App Router) & TypeScript
- **Styling:** Tailwind CSS v4 (strict 6-color palette, fluid `clamp()` typography)
- **3D & Motion:** React Three Fiber, drei, custom GLSL shaders, `@react-three/postprocessing`, GSAP ScrollTrigger, Lenis
- **Fonts:** Bricolage Grotesque & Instrument Sans (`next/font/google`)

## Pages

- `/` — **The Amber Core** full-screen interactive 3D hero (6-shard scroll choreography), services index, selected work, process, connected system diagram, closing CTA
- `/services` — Detailed breakdown for all six capabilities
- `/work` — Archive with live builds (`www.eusrealty.co.in`, `www.eusinterior.in`, CRM for Lead Management) and labelled placeholder slots
- `/about` — Studio ethos and principles
- `/contact` — Validated inquiry form backed by `/api/contact`

## Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run typecheck
npm run build
npm run start
```
