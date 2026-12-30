"use client";

import React, { useState } from "react";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ArrowRight } from "@/components/icons/Icons";

interface SystemNode {
  id: "software" | "tracking" | "distribution" | "iteration";
  index: string;
  label: string;
  shortRole: string;
  description: string;
  connectedTo: string;
}

const nodes: SystemNode[] = [
  {
    id: "software",
    index: "A",
    label: "Software",
    shortRole: "Websites, apps & landing pages",
    description:
      "Fast pages, clear information architecture, and custom tools built to remove friction when a visitor decides to get in touch or buy.",
    connectedTo: "Feeds clean user events into Tracking & Data.",
  },
  {
    id: "tracking",
    index: "B",
    label: "Tracking & data",
    shortRole: "Events, APIs & attribution",
    description:
      "Server-side events, analytics, and CRM handoffs wired directly into the software so campaigns read real actions instead of guesswork.",
    connectedTo: "Guides budget and creative choices inside Distribution.",
  },
  {
    id: "distribution",
    index: "C",
    label: "Distribution & content",
    shortRole: "Meta Ads, Google Ads, social & edits",
    description:
      "Paid search, paid social, organic calendars, and edited photo or video assets send qualified attention directly to purpose-built pages.",
    connectedTo: "Surfaces real audience signals for Iteration.",
  },
  {
    id: "iteration",
    index: "D",
    label: "Iteration",
    shortRole: "Testing, polish & updates",
    description:
      "What we learn from ad queries, scroll behaviour, and replies goes straight back into copy, edits, and software improvements.",
    connectedTo: "Closes the loop back into Software releases.",
  },
];

/**
 * Interactive diagram presenting software and marketing as one connected system.
 * Full click/tap/keyboard equivalence across desktop, tablet, and mobile.
 */
export function ConnectedSystem() {
  const [activeId, setActiveId] = useState<SystemNode["id"]>("software");
  const activeNode = nodes.find((n) => n.id === activeId) ?? nodes[0];

  const isHighlighted = (id: SystemNode["id"]) => activeId === id;

  return (
    <section
      aria-labelledby="system-heading"
      className="border-b border-line bg-surface py-20 md:py-28 lg:py-32"
    >
      <div className="studio-container">
        <div className="studio-grid gap-y-6 mb-14">
          <div className="col-span-4 md:col-span-6 lg:col-span-7">
            <SectionLabel index="04">One connected system</SectionLabel>
            <h2
              id="system-heading"
              className="text-h2 font-medium text-ink mt-5"
            >
              Software and marketing work better when they share one brain.
            </h2>
          </div>
          <div className="col-span-4 md:col-span-4 lg:col-span-4 lg:col-start-9 flex items-end">
            <p className="text-[0.9375rem] text-ink-muted">
              Select any part of the loop to see how engineering, creative, and
              acquisition inform each other.
            </p>
          </div>
        </div>

        <div className="studio-grid gap-y-10 items-stretch">
          {/* Interactive Architectural Loop Diagram */}
          <div className="col-span-4 md:col-span-8 lg:col-span-7 border border-line bg-bg p-6 sm:p-8 lg:p-10">
            <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              {/* Hairline connecting lines on sm+ */}
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="pointer-events-none hidden sm:block absolute inset-0 h-full w-full"
              >
                <rect
                  x="25"
                  y="25"
                  width="50"
                  height="50"
                  fill="none"
                  stroke="#2E2A24"
                  strokeWidth="0.4"
                />
                <rect
                  x="25"
                  y="25"
                  width="50"
                  height="50"
                  fill="none"
                  stroke="#E8931A"
                  strokeWidth="0.65"
                  strokeDasharray="22 178"
                  className="animate-loop-flow"
                />
              </svg>

              {nodes.map((node) => {
                const active = isHighlighted(node.id);
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setActiveId(node.id)}
                    onMouseEnter={() => setActiveId(node.id)}
                    onFocus={() => setActiveId(node.id)}
                    aria-pressed={active}
                    className={[
                      "relative z-10 flex min-h-[132px] flex-col justify-between border p-5 text-left transition-colors duration-200 cursor-pointer",
                      active
                        ? "border-accent bg-surface"
                        : "border-line bg-bg hover:border-ink-muted",
                    ].join(" ")}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className={[
                          "text-meta",
                          active ? "text-accent" : "text-ink-muted",
                        ].join(" ")}
                      >
                        Node {node.index}
                      </span>
                      <span
                        aria-hidden="true"
                        className={[
                          "h-2 w-2 transition-colors duration-200",
                          active ? "bg-accent" : "border border-line",
                        ].join(" ")}
                      />
                    </div>

                    <div className="mt-6">
                      <p className="font-display text-[1.25rem] sm:text-[1.375rem] font-medium leading-tight text-ink">
                        {node.label}
                      </p>
                      <p className="mt-1.5 text-[0.8125rem] text-ink-muted">
                        {node.shortRole}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 border-t border-line pt-4 flex items-center justify-between text-meta text-ink-muted">
              <span>Closed feedback loop</span>
              <span>A → B → C → D → A</span>
            </div>
          </div>

          {/* Active Node Explanation Ledger */}
          <div
            aria-live="polite"
            className="col-span-4 md:col-span-8 lg:col-span-5 border border-line bg-bg p-6 sm:p-8 lg:p-10 flex flex-col justify-between"
          >
            <div key={activeNode.id} className="animate-editorial-enter">
              <div className="flex items-center gap-3 mb-6">
                <span className="h-[6px] w-[6px] bg-accent" />
                <span className="text-meta text-accent">
                  Node {activeNode.index} — Active
                </span>
              </div>

              <h3 className="text-h2 font-medium text-ink">
                {activeNode.label}
              </h3>
              <p className="mt-2 text-meta text-ink-muted">
                {activeNode.shortRole}
              </p>

              <p className="mt-6 text-body text-ink/90 max-w-[44ch]">
                {activeNode.description}
              </p>
            </div>

            <div className="mt-10 border-t border-line pt-5 flex items-start gap-3 text-[0.9375rem] text-ink-muted">
              <ArrowRight
                size={16}
                className="mt-1 text-accent shrink-0"
              />
              <span>{activeNode.connectedTo}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
