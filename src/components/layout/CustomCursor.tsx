"use client";

import React, { useEffect, useRef, useState } from "react";

/**
 * Minimal architectural cursor reticle for fine-pointer desktop devices only.
 * Hidden automatically on touch devices and when prefers-reduced-motion is set.
 * Keeps the native cursor intact for full accessibility.
 */
export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [interactive, setInteractive] = useState(false);
  const [visible, setVisible] = useState(false);
  const reticleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!finePointer || reduced) return;
    setEnabled(true);

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let rafId = 0;

    const tick = () => {
      currentX += (targetX - currentX) * 0.18;
      currentY += (targetY - currentY) * 0.18;
      if (reticleRef.current) {
        reticleRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const cursorEl = target.closest("[data-cursor]") as HTMLElement | null;
      if (cursorEl) {
        setLabel(cursorEl.getAttribute("data-cursor"));
        setInteractive(true);
        return;
      }

      const clickable = target.closest("a, button, [role='button'], input, textarea, select");
      setLabel(null);
      setInteractive(Boolean(clickable));
    };

    const onLeave = () => setVisible(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={reticleRef}
      aria-hidden="true"
      className={[
        "pointer-events-none fixed top-0 left-0 z-[120] -translate-x-1/2 -translate-y-1/2",
        "transition-opacity duration-200",
        visible ? "opacity-100" : "opacity-0",
      ].join(" ")}
    >
      {label ? (
        <div className="flex items-center gap-1.5 border border-accent bg-bg px-2.5 py-1 text-[0.6875rem] font-medium uppercase tracking-[0.1em] text-accent">
          <span className="h-1.5 w-1.5 bg-accent" />
          <span>{label}</span>
        </div>
      ) : (
        <div
          className={[
            "border transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
            interactive
              ? "h-8 w-8 border-accent bg-transparent"
              : "h-2.5 w-2.5 border-ink/70 bg-transparent",
          ].join(" ")}
        />
      )}
    </div>
  );
}
