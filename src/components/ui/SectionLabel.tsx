import React from "react";

interface SectionLabelProps {
  index?: string;
  children: React.ReactNode;
  accentDot?: boolean;
  className?: string;
}

export function SectionLabel({
  index,
  children,
  accentDot = true,
  className = "",
}: SectionLabelProps) {
  return (
    <div className={["inline-flex items-center gap-3", className].join(" ")}>
      {accentDot ? (
        <span
          aria-hidden="true"
          className="h-[6px] w-[6px] bg-accent shrink-0"
        />
      ) : null}
      {index ? (
        <span className="text-meta text-accent font-medium">{index}</span>
      ) : null}
      <span className="text-meta text-ink-muted">{children}</span>
    </div>
  );
}
