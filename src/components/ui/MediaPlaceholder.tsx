import React from "react";
import { PlayIcon } from "@/components/icons/Icons";

interface MediaPlaceholderProps {
  ratio: "16/9" | "16/10" | "4/5" | "3/2" | "4/3";
  mediaType: "PHOTO" | "VIDEO";
  label: string;
  sublabel?: string;
  className?: string;
  cursorLabel?: string;
  compact?: boolean;
}

const ratioClassMap: Record<MediaPlaceholderProps["ratio"], string> = {
  "16/9": "ratio-16-9",
  "16/10": "ratio-16-10",
  "4/5": "ratio-4-5",
  "3/2": "ratio-3-2",
  "4/3": "ratio-4-3",
};

/**
 * Architectural placeholder frame for supplied real photography and video.
 * Zero stock images, zero AI-generated visuals.
 */
export function MediaPlaceholder({
  ratio,
  mediaType,
  label,
  sublabel,
  className = "",
  cursorLabel,
  compact = false,
}: MediaPlaceholderProps) {
  return (
    <div
      data-cursor={cursorLabel ?? (mediaType === "VIDEO" ? "Play" : "View")}
      className={[
        "relative w-full overflow-hidden bg-surface border border-line",
        ratioClassMap[ratio],
        className,
      ].join(" ")}
    >
      {/* Subtle architectural diagonal hairline grid */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-40 pointer-events-none"
      >
        <line
          x1="0"
          y1="0"
          x2="100"
          y2="100"
          stroke="#2E2A24"
          strokeWidth="0.35"
        />
        <line
          x1="100"
          y1="0"
          x2="0"
          y2="100"
          stroke="#2E2A24"
          strokeWidth="0.35"
        />
      </svg>

      {/* Corner registration marks */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2 left-2 h-3 w-3 border-t border-l border-ink-muted/60"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2 right-2 h-3 w-3 border-t border-r border-ink-muted/60"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 left-2 h-3 w-3 border-b border-l border-ink-muted/60"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 right-2 h-3 w-3 border-b border-r border-ink-muted/60"
      />

      {/* Centered honest placeholder label */}
      <div
        className={[
          "relative z-10 flex h-full w-full flex-col items-center justify-center text-center",
          compact ? "p-4 gap-2" : "p-6 gap-3",
        ].join(" ")}
      >
        {mediaType === "VIDEO" ? (
          <div className="flex h-10 w-10 items-center justify-center border border-line bg-bg text-ink-muted">
            <PlayIcon size={16} />
          </div>
        ) : (
          <div
            aria-hidden="true"
            className="h-2 w-2 bg-accent"
          />
        )}

        <p className="text-meta text-ink-muted max-w-[34ch] leading-relaxed">
          {label}
        </p>

        {sublabel ? (
          <p className="text-[0.8125rem] text-ink-muted/80 max-w-[36ch]">
            {sublabel}
          </p>
        ) : null}
      </div>

      {/* Bottom datum metadata strip */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-line bg-bg/90 px-3 py-1.5 text-[0.6875rem] tracking-[0.09em] uppercase text-ink-muted">
        <span>{mediaType}</span>
        <span>{ratio.replace("/", " : ")}</span>
      </div>
    </div>
  );
}
