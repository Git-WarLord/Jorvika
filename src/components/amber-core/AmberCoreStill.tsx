import React from "react";

interface AmberCoreStillProps {
  tier?: "mobile" | "tablet" | "desktop";
  /** -1 = Amber Core crystal; 0 = Digital Marketing; 1 = Social Media; 2–5 = Amber Shard still */
  scene?: number;
  className?: string;
}

/**
 * High-craft procedural still renders for "The Amber Core" and its service chapters.
 * Shown instantly before WebGL loads, when WebGL is unavailable, or when reduced motion is enabled.
 * Strictly uses the 6 Jorvika palette hexes.
 */
export function AmberCoreStill({
  tier = "desktop",
  scene = -1,
  className = "",
}: AmberCoreStillProps) {
  const positionClass =
    tier === "desktop"
      ? "justify-end pr-[5%] xl:pr-[9%] items-center pt-[var(--header-height)]"
      : "justify-center items-start pt-[calc(var(--header-height)+18px)]";

  const sizeClass =
    tier === "mobile"
      ? "w-[220px] h-[260px]"
      : tier === "tablet"
      ? "w-[320px] h-[360px]"
      : "w-[400px] lg:w-[480px] xl:w-[540px] h-[480px] lg:h-[560px]";

  return (
    <div
      aria-hidden="true"
      className={[
        "relative flex h-full w-full bg-bg overflow-hidden select-none",
        positionClass,
        className,
      ].join(" ")}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            tier === "desktop"
              ? "radial-gradient(circle at 68% 48%, rgba(232,147,26,0.14) 0%, rgba(14,13,11,0) 48%)"
              : "radial-gradient(circle at 50% 34%, rgba(232,147,26,0.14) 0%, rgba(14,13,11,0) 50%)",
        }}
      />

      {scene === 0 ? (
        /* Still Render — Scene 01: Digital Marketing Orbit System */
        <svg viewBox="0 0 420 420" fill="none" className={["relative z-10", sizeClass].join(" ")}>
          <ellipse cx="210" cy="210" rx="146" ry="62" transform="rotate(-24 210 210)" stroke="#E8931A" strokeOpacity="0.65" strokeWidth="1.2" />
          <ellipse cx="210" cy="210" rx="170" ry="74" transform="rotate(32 210 210)" stroke="#EDE6D8" strokeOpacity="0.3" strokeWidth="1" />
          <ellipse cx="210" cy="210" rx="126" ry="96" transform="rotate(-62 210 210)" stroke="#9C9486" strokeOpacity="0.38" strokeWidth="1" />
          <line x1="210" y1="210" x2="328" y2="148" stroke="#E8931A" strokeWidth="1" strokeOpacity="0.65" />
          <line x1="210" y1="210" x2="96" y2="132" stroke="#E8931A" strokeWidth="1" strokeOpacity="0.55" />
          <line x1="210" y1="210" x2="254" y2="332" stroke="#E8931A" strokeWidth="1" strokeOpacity="0.55" />
          <polygon points="210,136 254,210 210,284 166,210" fill="#E8931A" fillOpacity="0.88" stroke="#EDE6D8" strokeOpacity="0.4" strokeWidth="1" />
          <ellipse cx="210" cy="210" rx="58" ry="18" stroke="#2E2A24" strokeWidth="5" />
          <circle cx="328" cy="148" r="7" fill="#E8931A" />
          <rect x="90" y="126" width="11" height="11" fill="#181613" stroke="#EDE6D8" strokeWidth="1" />
          <circle cx="254" cy="332" r="6" fill="#E8931A" />
        </svg>
      ) : scene === 1 ? (
        /* Still Render — Scene 02: Social Media Spiral Glass Panels */
        <svg viewBox="0 0 420 420" fill="none" className={["relative z-10", sizeClass].join(" ")}>
          <path d="M120 340 C 310 300, 100 220, 290 160 C 350 140, 240 90, 210 68" stroke="#E8931A" strokeOpacity="0.5" strokeWidth="1" />
          {[
            [118, 260, 44, 76, 0.35],
            [236, 238, 48, 84, 0.45],
            [156, 168, 52, 92, 0.58],
            [248, 118, 56, 98, 0.85],
            [184, 62, 42, 74, 0.4],
          ].map(([x, y, w, h, op], idx) => (
            <g key={idx}>
              <rect
                x={x}
                y={y}
                width={w}
                height={h}
                rx="6"
                fill="#E8931A"
                fillOpacity={Number(op) * 0.38}
                stroke={idx === 3 ? "#E8931A" : "#EDE6D8"}
                strokeOpacity={idx === 3 ? 0.9 : 0.4}
                strokeWidth="1"
              />
              <rect x={Number(x) + 8} y={Number(y) + 12} width={Number(w) - 16} height={Number(h) * 0.42} fill="#181613" fillOpacity="0.9" />
              <line x1={Number(x) + 8} y1={Number(y) + Number(h) - 18} x2={Number(x) + Number(w) - 12} y2={Number(y) + Number(h) - 18} stroke="#E8931A" strokeWidth="2" />
            </g>
          ))}
          <circle cx="152" cy="122" r="3" fill="#E8931A" opacity="0.7" />
          <circle cx="312" cy="182" r="2.5" fill="#EDE6D8" opacity="0.55" />
          <circle cx="290" cy="86" r="3.5" fill="#E8931A" opacity="0.65" />
          <circle cx="102" cy="216" r="2" fill="#E8931A" opacity="0.5" />
        </svg>
      ) : (
        /* Still Render — The Amber Core Raw Faceted Crystal */
        <svg viewBox="0 0 480 560" fill="none" className={["relative z-10", sizeClass].join(" ")}>
          <defs>
            <linearGradient id="rawCrown" x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="#EDE6D8" stopOpacity="0.65" />
              <stop offset="32%" stopColor="#E8931A" stopOpacity="0.96" />
              <stop offset="100%" stopColor="#2E2A24" stopOpacity="0.88" />
            </linearGradient>
            <linearGradient id="rawFacetL" x1="0%" y1="10%" x2="90%" y2="90%">
              <stop offset="0%" stopColor="#E8931A" stopOpacity="0.88" />
              <stop offset="52%" stopColor="#E8931A" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#0E0D0B" stopOpacity="0.96" />
            </linearGradient>
            <linearGradient id="rawFacetR" x1="90%" y1="10%" x2="10%" y2="90%">
              <stop offset="0%" stopColor="#EDE6D8" stopOpacity="0.22" />
              <stop offset="36%" stopColor="#E8931A" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#181613" stopOpacity="0.98" />
            </linearGradient>
            <radialGradient id="incGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#E8931A" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#E8931A" stopOpacity="0" />
            </radialGradient>
          </defs>

          <polygon points="256,42 326,118 268,184 196,128" fill="url(#rawCrown)" stroke="#2E2A24" strokeWidth="1" />
          <polygon points="196,128 268,184 224,296 126,226 154,146" fill="url(#rawFacetL)" stroke="#2E2A24" strokeWidth="1" />
          <polygon points="326,118 364,208 294,312 268,184" fill="url(#rawFacetR)" stroke="#2E2A24" strokeWidth="1" />
          <polygon points="126,226 224,296 206,426 138,348" fill="#181613" stroke="#2E2A24" strokeWidth="1" />
          <polygon points="268,184 294,312 224,424 206,426 224,296" fill="url(#rawFacetL)" stroke="#E8931A" strokeOpacity="0.45" strokeWidth="1" />
          <polygon points="364,208 326,356 224,492 224,424 294,312" fill="url(#rawFacetR)" stroke="#2E2A24" strokeWidth="1" />

          {[
            [252, 134, 10],
            [184, 212, 12],
            [312, 224, 11],
            [248, 286, 13],
            [178, 336, 9],
            [274, 386, 10],
          ].map(([cx, cy, r], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r={r * 2.5} fill="url(#incGlow)" />
              <polygon
                points={`${cx},${cy - r} ${cx + r * 0.7},${cy - r * 0.1} ${cx + r * 0.3},${cy + r} ${cx - r * 0.8},${cy + r * 0.3}`}
                fill="#181613"
                stroke="#E8931A"
                strokeOpacity="0.65"
                strokeWidth="0.8"
              />
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}
