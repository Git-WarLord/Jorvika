"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Button } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ArrowDown, ArrowUpRight } from "@/components/icons/Icons";
import { AmberCoreStill } from "./AmberCoreStill";
import { JOURNEY_CHAPTERS } from "./journeyScroll";
import type { LayoutTier } from "./AmberCoreScene";

const AmberCoreScene = dynamic(() => import("./AmberCoreScene"), {
  ssr: false,
  loading: () => null,
});

class AmberErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function AmberCoreHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineWrapRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const scrollProgressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const impulseRef = useRef({ vx: 0, vy: 0 });
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const [tier, setTier] = useState<LayoutTier>("desktop");
  const [weakDevice, setWeakDevice] = useState(false);
  const [useWebGL, setUseWebGL] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [inView, setInView] = useState(true);
  const [activeChapter, setActiveChapter] = useState(-1);
  const [stillIndex, setStillIndex] = useState(0);

  useEffect(() => {
    const updateTier = () => {
      const w = window.innerWidth;
      if (w < 768) setTier("mobile");
      else if (w < 1024) setTier("tablet");
      else setTier("desktop");
    };
    updateTier();
    window.addEventListener("resize", updateTier, { passive: true });

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    setReducedMotion(prefersReduced);

    const cores =
      typeof navigator.hardwareConcurrency === "number"
        ? navigator.hardwareConcurrency
        : 8;
    const mem =
      "deviceMemory" in navigator &&
      typeof (navigator as { deviceMemory?: number }).deviceMemory === "number"
        ? (navigator as { deviceMemory?: number }).deviceMemory ?? 8
        : 8;
    setWeakDevice(cores <= 4 || mem <= 4);

    if (prefersReduced) {
      setUseWebGL(false);
    } else {
      try {
        const canvas = document.createElement("canvas");
        const gl =
          canvas.getContext("webgl2") || canvas.getContext("webgl");
        setUseWebGL(Boolean(gl));
      } catch {
        setUseWebGL(false);
      }
    }

    return () => window.removeEventListener("resize", updateTier);
  }, []);

  // Pause rendering when off-screen or tab hidden
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setInView(Boolean(entry?.isIntersecting) && !document.hidden);
      },
      { threshold: 0.01 }
    );
    observer.observe(el);

    const onVisibility = () => setInView(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // Pinned ScrollTrigger journey (shorter on mobile, smooth forward & backward)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion || !useWebGL) return;

    gsap.registerPlugin(ScrollTrigger);

    const scrollDist =
      tier === "mobile" ? "+=360%" : tier === "tablet" ? "+=440%" : "+=540%";

    const ctx = gsap.context(() => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: scrollDist,
        pin: true,
        scrub: 0.55,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress;
          scrollProgressRef.current = p;

          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${p})`;
          }

          if (headlineWrapRef.current) {
            let opacity = 1;
            let y = 0;
            if (p > 0.03 && p < 0.90) {
              const t = Math.min((p - 0.03) / 0.08, 1);
              opacity = 1 - t;
              y = -24 * t;
            } else if (p >= 0.90) {
              const t = Math.min((p - 0.90) / 0.08, 1);
              opacity = t;
              y = 14 * (1 - t);
            }
            headlineWrapRef.current.style.opacity = String(opacity);
            headlineWrapRef.current.style.transform = `translate3d(0, ${y}px, 0)`;
            headlineWrapRef.current.style.pointerEvents =
              opacity < 0.25 ? "none" : "auto";
          }
        },
      });
      scrollTriggerRef.current = st;
    }, el);

    return () => {
      scrollTriggerRef.current = null;
      ctx.revert();
    };
  }, [tier, reducedMotion, useWebGL]);

  // Smooth jump to any chapter via slim 01–06 rail
  const jumpToChapter = useCallback(
    (index: number) => {
      if (!useWebGL || reducedMotion) {
        setStillIndex(index);
        return;
      }
      const st = scrollTriggerRef.current;
      const ch = JOURNEY_CHAPTERS[index];
      if (!st || !ch) return;
      const mid = (ch.start + ch.end) * 0.5;
      const targetY = st.start + (st.end - st.start) * mid;
      window.scrollTo({ top: targetY, behavior: "smooth" });
    },
    [useWebGL, reducedMotion]
  );

  // Skip button bypasses the entire pinned sequence cleanly
  const skipJourney = useCallback(() => {
    const next = document.getElementById("services-index");
    if (next) {
      next.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
    }
  }, [reducedMotion]);

  // Subtle cursor tilt & horizontal touch rotation (never blocks vertical scrolling!)
  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      pointerRef.current.x = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      pointerRef.current.y = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;

      if (e.pointerType === "touch" && touchStartRef.current) {
        const dx = e.clientX - touchStartRef.current.x;
        const dy = e.clientY - touchStartRef.current.y;
        if (Math.abs(dx) > Math.abs(dy) * 0.85) {
          impulseRef.current.vx = Math.max(-0.4, Math.min(0.4, dx * 0.0045));
        }
        touchStartRef.current = { x: e.clientX, y: e.clientY };
      } else if (e.pointerType === "mouse" && e.buttons === 1) {
        impulseRef.current.vx = Math.max(-0.5, Math.min(0.5, e.movementX * 0.008));
      }
    },
    []
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType === "touch") {
        touchStartRef.current = { x: e.clientX, y: e.clientY };
      }
    },
    []
  );

  const handlePointerUp = useCallback(() => {
    touchStartRef.current = null;
  }, []);

  const currentChapter =
    activeChapter >= 0 ? JOURNEY_CHAPTERS[activeChapter] : null;
  const isFallbackMode = !useWebGL || reducedMotion;

  return (
    <>
      <section
        ref={sectionRef}
        id="amber-core-hero"
        aria-label="The Amber Core — 3D Service Journey"
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative -mt-[var(--header-height)] pt-[var(--header-height)] h-[100svh] min-h-[600px] w-full overflow-hidden border-b border-line bg-bg touch-pan-y"
      >
        {/* Full-Screen 3D Canvas Stage */}
        <div className="absolute inset-0 z-10 w-full h-full" aria-hidden={!useWebGL}>
          <AmberCoreStill
            tier={tier}
            scene={isFallbackMode ? stillIndex : -1}
            className={useWebGL ? "opacity-0 pointer-events-none" : "opacity-100"}
          />

          {useWebGL ? (
            <div className="absolute inset-0 h-full w-full">
              <AmberErrorBoundary fallback={<AmberCoreStill tier={tier} />}>
                <AmberCoreScene
                  scrollProgressRef={scrollProgressRef}
                  pointerRef={pointerRef}
                  impulseRef={impulseRef}
                  tier={tier}
                  weakDevice={weakDevice}
                  active={inView}
                  onActiveChapterChange={setActiveChapter}
                />
              </AmberErrorBoundary>
            </div>
          ) : null}
        </div>

        {/* Subtle directional legibility wash (keeps text sharp without covering the sculpture) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            background:
              tier === "desktop"
                ? "linear-gradient(90deg, rgba(14,13,11,0.82) 0%, rgba(14,13,11,0.34) 40%, rgba(14,13,11,0) 64%)"
                : "linear-gradient(0deg, rgba(14,13,11,0.94) 0%, rgba(14,13,11,0.58) 38%, rgba(14,13,11,0) 66%)",
          }}
        />

        {/* Real HTML Editorial Layer */}
        <div className="studio-container relative z-30 flex h-full flex-col justify-between py-6 md:py-8 lg:py-10 pointer-events-none">
          {/* Top Datum Bar + Skip Control */}
          <div className="flex items-center justify-between gap-4">
            <SectionLabel>
              {currentChapter ? `${currentChapter.number} — ${currentChapter.title}` : "The Amber Core"}
            </SectionLabel>

            <button
              type="button"
              onClick={skipJourney}
              className="pointer-events-auto inline-flex min-h-[44px] items-center gap-2 px-3 text-meta text-ink-muted hover:text-accent transition-colors duration-200 cursor-pointer"
            >
              <span>Skip</span>
              <ArrowDown size={13} />
            </button>
          </div>

          {/* Intro & Finale Hero Headline + CTA */}
          <div
            ref={headlineWrapRef}
            className={[
              "flex flex-col transition-opacity duration-200 will-change-transform",
              tier === "desktop"
                ? "items-start justify-center my-auto max-w-[540px]"
                : tier === "tablet"
                ? "items-center text-center justify-end mt-auto mb-6 max-w-[640px] mx-auto"
                : "items-start text-left justify-end mt-auto mb-4 max-w-[400px]",
            ].join(" ")}
          >
            <h1
              className={[
                "font-display font-semibold text-ink tracking-[-0.04em] leading-[0.91] text-balance",
                tier === "mobile"
                  ? "text-[clamp(2.4rem,10.5vw,3.25rem)]"
                  : tier === "tablet"
                  ? "text-[clamp(3.15rem,7.8vw,4.5rem)]"
                  : "text-[clamp(3.5rem,5.8vw,6.25rem)]",
              ].join(" ")}
              style={{ textShadow: "0 2px 30px rgba(14, 13, 11, 0.8)" }}
            >
              Built as one.
              <br />
              Made to grow.
            </h1>

            <p
              className={[
                "text-lead text-ink/90 mt-5",
                tier === "tablet" ? "max-w-[42ch]" : "max-w-[36ch]",
              ].join(" ")}
              style={{ textShadow: "0 1px 18px rgba(14, 13, 11, 0.88)" }}
            >
              Marketing and software held inside one studio core — scroll to
              explore every service in 3D.
            </p>

            <div className="mt-7 pointer-events-auto">
              <Button href="/contact" variant="primary" size="lg" withArrow>
                Start a project
              </Button>
            </div>
          </div>

          {/* Active Service Chapter Copy — Strictly beside sculpture on desktop, below on tablet/mobile */}
          {currentChapter ? (
            <div
              key={currentChapter.number}
              aria-live="polite"
              className={[
                "pointer-events-none absolute z-30 animate-editorial-enter",
                tier === "desktop"
                  ? "left-[var(--page-gutter)] top-1/2 -translate-y-1/2 max-w-[440px] pr-4"
                  : "inset-x-[var(--page-gutter)] bottom-24 mx-auto max-w-[480px] text-center flex flex-col items-center",
              ].join(" ")}
            >
              <div className="flex items-baseline gap-3">
                <span className="font-display text-[clamp(2.25rem,4vw,3.5rem)] font-normal leading-none tracking-[-0.04em] text-accent tabular-nums">
                  {currentChapter.number}
                </span>
                <span aria-hidden="true" className="h-[1px] w-8 bg-accent/60 self-center" />
                <span className="text-meta text-ink-muted">
                  {currentChapter.built ? "Interactive 3D" : "Phase 2 next"}
                </span>
              </div>

              <h2
                className="font-display font-semibold text-ink tracking-[-0.035em] leading-[0.98] text-balance mt-3 text-[clamp(2rem,4vw,3.5rem)]"
                style={{ textShadow: "0 4px 30px rgba(14, 13, 11, 0.88)" }}
              >
                {currentChapter.title}
              </h2>

              <p
                className="text-body text-ink/90 mt-3 max-w-[38ch]"
                style={{ textShadow: "0 2px 18px rgba(14, 13, 11, 0.9)" }}
              >
                {currentChapter.line}
              </p>

              <Link
                href={`/services#${currentChapter.slug}`}
                className="pointer-events-auto group mt-5 inline-flex min-h-[44px] items-center gap-2 text-[0.9375rem] font-medium text-accent hover:text-ink transition-colors duration-200 link-underline"
              >
                <span>Explore</span>
                <ArrowUpRight
                  size={15}
                  className="transition-transform duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]"
                />
              </Link>
            </div>
          ) : null}

          {/* Slim Vertical 01–06 Rail on Desktop */}
          <nav
            aria-label="Service journey chapters"
            className="hidden lg:flex pointer-events-auto absolute right-6 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-1"
          >
            {JOURNEY_CHAPTERS.map((ch, idx) => {
              const active = activeChapter === idx;
              return (
                <button
                  key={ch.number}
                  type="button"
                  onClick={() => jumpToChapter(idx)}
                  aria-label={`Jump to ${ch.number} ${ch.title}`}
                  aria-pressed={active}
                  className="group flex h-[38px] items-center gap-2.5 px-1 cursor-pointer"
                >
                  <span
                    className={[
                      "text-[0.6875rem] tracking-[0.09em] tabular-nums transition-colors duration-200",
                      active
                        ? "text-accent font-semibold"
                        : "text-ink-muted group-hover:text-ink",
                    ].join(" ")}
                  >
                    {ch.number}
                  </span>
                  <span
                    aria-hidden="true"
                    className={[
                      "h-[2px] transition-all duration-300",
                      active
                        ? "w-6 bg-accent"
                        : "w-2.5 bg-line group-hover:w-4 group-hover:bg-ink-muted",
                    ].join(" ")}
                  />
                </button>
              );
            })}
          </nav>

          {/* Bottom Datum Rail + Mobile/Tablet 01–06 Jump Strip */}
          <div className="flex items-center justify-between gap-4 border-t border-line/90 pt-3 pointer-events-auto">
            <div className="flex items-center gap-1 lg:hidden">
              {JOURNEY_CHAPTERS.map((ch, idx) => {
                const active = activeChapter === idx;
                return (
                  <button
                    key={ch.number}
                    type="button"
                    onClick={() => jumpToChapter(idx)}
                    aria-label={`Jump to ${ch.number} ${ch.title}`}
                    aria-pressed={active}
                    className={[
                      "inline-flex h-[44px] min-w-[36px] items-center justify-center px-1.5 text-[0.6875rem] tracking-[0.08em] tabular-nums cursor-pointer",
                      active ? "text-accent font-semibold" : "text-ink-muted",
                    ].join(" ")}
                  >
                    {ch.number}
                  </button>
                );
              })}
            </div>

            <a
              href="#services-index"
              className="hidden lg:inline-flex min-h-[44px] items-center gap-2.5 text-meta text-ink-muted hover:text-accent transition-colors duration-200"
            >
              <ArrowDown size={14} />
              <span>{currentChapter ? "Keep scrolling" : "Scroll to enter the core"}</span>
            </a>

            <div className="flex items-center gap-3 ml-auto">
              <span className="hidden md:inline text-meta text-ink-muted">
                {useWebGL ? "Tilt or swipe" : "Still mode"}
              </span>
              <div
                aria-hidden="true"
                className="relative h-[2px] w-20 sm:w-28 bg-line overflow-hidden"
              >
                <div
                  ref={progressBarRef}
                  className="h-full w-full bg-accent origin-left"
                  style={{ transform: "scaleX(0)" }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Reduced-Motion / No-WebGL Accessible Six-Service Still Gallery */}
      {isFallbackMode ? (
        <section
          aria-label="Service visual overview"
          className="border-b border-line bg-surface py-14 md:py-20"
        >
          <div className="studio-container">
            <div className="studio-grid gap-y-8">
              {JOURNEY_CHAPTERS.map((ch, idx) => (
                <article
                  key={ch.number}
                  className="col-span-4 md:col-span-4 lg:col-span-4 border border-line bg-bg p-5 flex flex-col gap-4"
                >
                  <div className="h-[180px] overflow-hidden border border-line bg-bg">
                    <AmberCoreStill tier="mobile" scene={idx} />
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-meta text-accent">{ch.number}</span>
                    <Link
                      href={`/services#${ch.slug}`}
                      className="inline-flex min-h-[44px] items-center gap-1.5 text-[0.875rem] text-ink hover:text-accent transition-colors"
                    >
                      <span>Explore</span>
                      <ArrowUpRight size={14} />
                    </Link>
                  </div>
                  <h2 className="text-h3 font-medium text-ink">{ch.title}</h2>
                  <p className="text-[0.9375rem] text-ink-muted">{ch.line}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
