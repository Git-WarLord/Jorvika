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
import { AMBER_CORE_SERVICES } from "./crystalGeometry";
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
  const [inView, setInView] = useState(true);
  const [activeShard, setActiveShard] = useState(-1);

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

  // Pause WebGL rendering completely when off-screen or tab hidden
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

    const onVisibility = () => {
      setInView(!document.hidden);
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // Pinned GSAP ScrollTrigger sequence: seamless 6-shard cinematic showcase → reassembly
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    gsap.registerPlugin(ScrollTrigger);

    const scrollDist =
      tier === "mobile" ? "+=260%" : tier === "tablet" ? "+=320%" : "+=390%";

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
            if (p > 0.03 && p < 0.89) {
              const t = Math.min((p - 0.03) / 0.08, 1);
              opacity = 1 - t;
              y = -28 * t;
            } else if (p >= 0.89) {
              const t = Math.min((p - 0.89) / 0.09, 1);
              opacity = t;
              y = 18 * (1 - t);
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
  }, [tier]);

  // Allow clicking any 01..06 shard indicator tick to smoothly glide straight to that service
  const jumpToShard = useCallback((index: number) => {
    const st = scrollTriggerRef.current;
    if (!st) return;
    const progressTarget = 0.08 + ((index + 0.5) / 6) * 0.8;
    const scrollTarget = st.start + (st.end - st.start) * progressTarget;
    window.scrollTo({ top: scrollTarget, behavior: "smooth" });
  }, []);

  // Passive cursor & touch swipe handlers (never blocks vertical scrolling!)
  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      pointerRef.current.x = nx;
      pointerRef.current.y = ny;

      if (e.pointerType === "touch" && touchStartRef.current) {
        const dx = e.clientX - touchStartRef.current.x;
        const dy = e.clientY - touchStartRef.current.y;
        if (Math.abs(dx) > Math.abs(dy) * 0.85) {
          impulseRef.current.vx = Math.max(-0.4, Math.min(0.4, dx * 0.004));
        }
        touchStartRef.current = { x: e.clientX, y: e.clientY };
      } else if (e.pointerType === "mouse" && e.buttons === 1) {
        impulseRef.current.vx = Math.max(-0.5, Math.min(0.5, e.movementX * 0.008));
        impulseRef.current.vy = Math.max(-0.35, Math.min(0.35, e.movementY * 0.005));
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

  const currentService =
    activeShard >= 0 ? AMBER_CORE_SERVICES[activeShard] : null;

  return (
    <section
      ref={sectionRef}
      id="amber-core-hero"
      aria-label="The Amber Core — Jorvika Studio"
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
                onActiveShardChange={setActiveShard}
              />
            </AmberErrorBoundary>
          </div>
        ) : null}
      </div>

      {/* Subtle directional legibility vignette keeping overlapping typography razor sharp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20"
        style={{
          background:
            tier === "desktop"
              ? "linear-gradient(90deg, rgba(14,13,11,0.78) 0%, rgba(14,13,11,0.38) 44%, rgba(14,13,11,0) 74%)"
              : "linear-gradient(0deg, rgba(14,13,11,0.92) 0%, rgba(14,13,11,0.56) 44%, rgba(14,13,11,0) 74%)",
        }}
      />

      {/* Editorial Real HTML Layer */}
      <div className="studio-container relative z-30 flex h-full flex-col justify-between py-6 md:py-9 lg:py-10 pointer-events-none">
        {/* Top Datum Bar */}
        <div className="flex items-center justify-between gap-4">
          <SectionLabel>
            {currentService ? `Shard ${currentService.number}` : "The Amber Core"}
          </SectionLabel>
          <span className="text-meta text-ink-muted">
            {currentService
              ? `${currentService.number} / 06 — ${currentService.title}`
              : "Six services · One core"}
          </span>
        </div>

        {/* Resting Hero Headline + Supporting Line + CTA */}
        <div
          ref={headlineWrapRef}
          className={[
            "flex flex-col transition-opacity duration-200 will-change-transform",
            tier === "desktop"
              ? "items-start justify-center my-auto max-w-[660px]"
              : tier === "tablet"
              ? "items-center text-center justify-end mt-auto mb-6 max-w-[680px] mx-auto"
              : "items-start text-left justify-end mt-auto mb-5 max-w-[420px]",
          ].join(" ")}
        >
          <h1
            className={[
              "font-display font-semibold text-ink tracking-[-0.04em] leading-[0.91] text-balance",
              tier === "mobile"
                ? "text-[clamp(2.5rem,11vw,3.35rem)]"
                : tier === "tablet"
                ? "text-[clamp(3.25rem,8vw,4.75rem)]"
                : "text-[clamp(3.75rem,6.4vw,6.75rem)]",
            ].join(" ")}
            style={{ textShadow: "0 2px 30px rgba(14, 13, 11, 0.8)" }}
          >
            Built as one.
            <br />
            Made to grow.
          </h1>

          <p
            className={[
              "text-lead text-ink/90 mt-5 md:mt-6",
              tier === "tablet" ? "max-w-[44ch]" : "max-w-[38ch]",
            ].join(" ")}
            style={{ textShadow: "0 1px 18px rgba(14, 13, 11, 0.88)" }}
          >
            Marketing and software held inside one studio core — built to move
            together.
          </p>

          <div className="mt-7 md:mt-8 pointer-events-auto">
            <Button href="/contact" variant="primary" size="lg" withArrow>
              Start a project
            </Button>
          </div>
        </div>

        {/* Cinematic Unboxed Service Showcase Overlay (Active during 6-shard scroll) */}
        {currentService ? (
          <div
            key={currentService.number}
            aria-live="polite"
            className={[
              "pointer-events-none absolute z-30 animate-editorial-enter",
              tier === "desktop"
                ? "left-[var(--page-gutter)] top-1/2 -translate-y-1/2 max-w-[520px]"
                : "inset-x-[var(--page-gutter)] bottom-24 mx-auto max-w-[500px] text-center flex flex-col items-center",
            ].join(" ")}
          >
            <div className="flex items-baseline gap-4">
              <span className="font-display text-[clamp(1.75rem,3vw,2.75rem)] font-normal leading-none tracking-[-0.03em] text-accent tabular-nums">
                {currentService.number}
              </span>
              <span
                aria-hidden="true"
                className="h-[1px] w-10 bg-accent/60 self-center"
              />
              <span className="text-meta text-ink-muted">of 06 Services</span>
            </div>

            <h2
              className="font-display font-semibold text-ink tracking-[-0.04em] leading-[0.95] text-balance mt-4 text-[clamp(2.35rem,5.2vw,4.75rem)]"
              style={{ textShadow: "0 4px 36px rgba(14, 13, 11, 0.88)" }}
            >
              {currentService.title}
            </h2>

            <p
              className="text-lead text-ink/90 mt-4 max-w-[40ch]"
              style={{ textShadow: "0 2px 18px rgba(14, 13, 11, 0.9)" }}
            >
              {currentService.line}
            </p>

            <Link
              href={`/services#${currentService.slug}`}
              className="pointer-events-auto group mt-6 inline-flex min-h-[44px] items-center gap-2 text-[0.9375rem] font-medium text-accent hover:text-ink transition-colors duration-200 link-underline"
            >
              <span>Explore {currentService.title}</span>
              <ArrowUpRight
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]"
              />
            </Link>
          </div>
        ) : null}

        {/* Bottom Datum Rail with Interactive 01–06 Shard Jump Ticks */}
        <div className="flex items-center justify-between gap-4 border-t border-line/90 pt-4 pointer-events-auto">
          <a
            href="#services-index"
            className="group inline-flex min-h-[44px] items-center gap-2.5 text-meta text-ink-muted hover:text-accent transition-colors duration-200"
          >
            <ArrowDown
              size={14}
              className="transition-transform duration-300 group-hover:translate-y-1"
            />
            <span className="hidden xs:inline sm:inline">
              {currentService ? "Keep scrolling" : "Scroll to split the core"}
            </span>
            <span className="sm:hidden">Scroll</span>
          </a>

          {/* Interactive 01–06 Shard Index Strip (desktop & tablet) */}
          <div
            role="group"
            aria-label="Jump to service shard"
            className="hidden md:flex items-center gap-1"
          >
            {AMBER_CORE_SERVICES.map((svc, idx) => {
              const active = activeShard === idx;
              return (
                <button
                  key={svc.number}
                  type="button"
                  onClick={() => jumpToShard(idx)}
                  aria-label={`Jump to ${svc.number} ${svc.title}`}
                  aria-pressed={active}
                  className={[
                    "inline-flex h-[44px] min-w-[40px] items-center justify-center px-2 text-[0.6875rem] tracking-[0.09em] tabular-nums transition-colors duration-200 cursor-pointer",
                    active
                      ? "text-accent font-semibold"
                      : "text-ink-muted hover:text-ink",
                  ].join(" ")}
                >
                  {svc.number}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden lg:inline text-meta text-ink-muted">
              {useWebGL ? "Move or swipe to turn" : "Still preview"}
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
  );
}
