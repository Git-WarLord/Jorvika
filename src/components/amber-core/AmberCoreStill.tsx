import React from "react";

interface AmberCoreStillProps {
  tier?: "mobile" | "tablet" | "desktop";
  className?: string;
}

/**
 * High-craft procedural still render of "The Amber Core" raw faceted crystal.
 * Shown instantly before WebGL hydrates, when WebGL is unavailable, or when
 * prefers-reduced-motion is enabled. Strictly uses the 6 Jorvika palette hexes.
 */
export function AmberCoreStill({
  tier = "desktop",
  className = "",
}: AmberCoreStillProps) {
  const positionClass =
    tier === "desktop"
      ? "justify-end pr-[4%] xl:pr-[8%] items-center pt-[var(--header-height)]"
      : "justify-center items-start pt-[calc(var(--header-height)+24px)] md:pt-[calc(var(--header-height)+36px)]";

  const sizeClass =
    tier === "mobile"
      ? "w-[260px] h-[340px]"
      : tier === "tablet"
      ? "w-[360px] h-[440px]"
      : "w-[420px] lg:w-[500px] xl:w-[560px] h-[520px] lg:h-[600px]";

  return (
    <div
      aria-hidden="true"
      className={[
        "relative flex h-full w-full bg-bg overflow-hidden select-none",
        positionClass,
        className,
      ].join(" ")}
    >
      {/* Subtle warm radial atmospheric pool behind the crystal */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            tier === "desktop"
              ? "radial-gradient(circle at 68% 48%, rgba(232,147,26,0.16) 0%, rgba(14,13,11,0) 48%)"
              : "radial-gradient(circle at 50% 34%, rgba(232,147,26,0.16) 0%, rgba(14,13,11,0) 52%)",
        }}
      />

      <svg
        viewBox="0 0 480 560"
        fill="none"
        className={["relative z-10", sizeClass].join(" ")}
      >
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
          <linearGradient id="rayGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E8931A" stopOpacity="0" />
            <stop offset="45%" stopColor="#E8931A" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#E8931A" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="incGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E8931A" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#E8931A" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Restrained soft volumetric rays */}
        <polygon points="150,0 265,0 390,560 110,560" fill="url(#rayGrad)" opacity="0.65" />
        <polygon points="220,0 300,0 440,560 205,560" fill="url(#rayGrad)" opacity="0.4" />

        {/* Subtle suspended dust motes */}
        <circle cx="92" cy="148" r="1.5" fill="#EDE6D8" opacity="0.35" />
        <circle cx="388" cy="112" r="2" fill="#E8931A" opacity="0.4" />
        <circle cx="348" cy="392" r="1.5" fill="#EDE6D8" opacity="0.28" />
        <circle cx="122" cy="404" r="1.8" fill="#E8931A" opacity="0.32" />
        <circle cx="412" cy="244" r="1.2" fill="#9C9486" opacity="0.4" />
        <circle cx="68" cy="288" r="1.4" fill="#EDE6D8" opacity="0.25" />

        {/* Irregular raw Baltic amber crystal body (6 interlocking shards) */}
        <g>
          {/* Upper crown shard */}
          <polygon points="256,42 326,118 268,184 196,128" fill="url(#rawCrown)" stroke="#2E2A24" strokeWidth="1" />
          {/* Left rough ridge shard */}
          <polygon points="196,128 268,184 224,296 126,226 154,146" fill="url(#rawFacetL)" stroke="#2E2A24" strokeWidth="1" />
          {/* Right polished cleavage shard */}
          <polygon points="326,118 364,208 294,312 268,184" fill="url(#rawFacetR)" stroke="#2E2A24" strokeWidth="1" />
          {/* Lower-left deep resin shard */}
          <polygon points="126,226 224,296 206,426 138,348" fill="#181613" stroke="#2E2A24" strokeWidth="1" />
          <polygon points="126,226 224,296 178,368" fill="#E8931A" fillOpacity="0.22" />
          {/* Center glowing core plane */}
          <polygon points="268,184 294,312 224,424 206,426 224,296" fill="url(#rawFacetL)" stroke="#E8931A" strokeOpacity="0.45" strokeWidth="1" />
          {/* Lower-right tapered shard */}
          <polygon points="364,208 326,356 224,492 224,424 294,312" fill="url(#rawFacetR)" stroke="#2E2A24" strokeWidth="1" />
          {/* Deep shadow base tip */}
          <polygon points="206,426 224,424 224,492 178,442" fill="#0E0D0B" stroke="#2E2A24" strokeWidth="1" />

          {/* Six softly glowing darker resin inclusions inside the crystal */}
          {[
            [252, 134, 10],
            [184, 212, 12],
            [312, 224, 11],
            [248, 286, 13],
            [178, 336, 9],
            [274, 386, 10],
          ].map(([cx, cy, r], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r={r * 2.6} fill="url(#incGlow)" />
              <polygon
                points={`${cx},${cy - r} ${cx + r * 0.7},${cy - r * 0.1} ${cx + r * 0.3},${cy + r} ${cx - r * 0.8},${cy + r * 0.3}`}
                fill="#181613"
                stroke="#E8931A"
                strokeOpacity="0.65"
                strokeWidth="0.8"
              />
            </g>
          ))}

          {/* Razor-thin crystalline rim specular ridges */}
          <line x1="256" y1="42" x2="268" y2="184" stroke="#EDE6D8" strokeOpacity="0.55" strokeWidth="1.1" />
          <line x1="268" y1="184" x2="224" y2="296" stroke="#EDE6D8" strokeOpacity="0.32" strokeWidth="0.9" />
          <line x1="326" y1="118" x2="364" y2="208" stroke="#EDE6D8" strokeOpacity="0.45" strokeWidth="1" />
          <line x1="268" y1="184" x2="294" y2="312" stroke="#E8931A" strokeOpacity="0.72" strokeWidth="1" />
        </g>
      </svg>
    </div>
  );
}
