"use client";

import React, { useState } from "react";
import Link from "next/link";
import { services } from "@/data/services";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { MediaPlaceholder } from "@/components/ui/MediaPlaceholder";
import {
  ArrowUpRight,
  MinusIcon,
  PlusIcon,
  ServiceIcon,
} from "@/components/icons/Icons";

/**
 * Large numbered editorial services index.
 * - Desktop (lg+): hover/focus swaps the sticky architectural preview pane.
 * - Mobile & tablet: tapping any row expands an inline preview accordion so
 *   every hover interaction has a full touch equivalent.
 */
export function ServicesIndex() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [expandedMobile, setExpandedMobile] = useState<number | null>(0);
  const activeService = services[activeIndex];

  return (
    <section
      id="services-index"
      aria-labelledby="services-heading"
      className="border-b border-line py-20 md:py-28 lg:py-32"
    >
      <div className="studio-container">
        {/* Section Header */}
        <div className="studio-grid gap-y-6 mb-12 md:mb-16">
          <div className="col-span-4 md:col-span-5 lg:col-span-6">
            <SectionLabel index="01">Services</SectionLabel>
            <h2
              id="services-heading"
              className="text-h2 font-medium text-ink mt-5"
            >
              Six disciplines, connected from the first brief.
            </h2>
          </div>
          <div className="col-span-4 md:col-span-3 lg:col-span-4 lg:col-start-9 flex md:items-end md:justify-end">
            <Link
              href="/services"
              className="group inline-flex min-h-[44px] items-center gap-2 text-[0.9375rem] font-medium text-ink hover:text-accent transition-colors duration-200 link-underline"
            >
              <span>View full service breakdown</span>
              <ArrowUpRight
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]"
              />
            </Link>
          </div>
        </div>

        {/* Asymmetric Split: Ruled Index (Col 1–8) + Sticky Preview (Col 9–12) */}
        <div className="studio-grid gap-y-12 items-start">
          <div className="col-span-4 md:col-span-8 lg:col-span-8 border-t border-line">
            {services.map((service, idx) => {
              const isActive = activeIndex === idx;
              const isMobileOpen = expandedMobile === idx;

              return (
                <div
                  key={service.id}
                  className="border-b border-line"
                  onMouseEnter={() => setActiveIndex(idx)}
                >
                  {/* Desktop Row (hover/focus updates right sticky panel) */}
                  <Link
                    href={`/services#${service.id}`}
                    onFocus={() => setActiveIndex(idx)}
                    className={[
                      "hidden lg:grid grid-cols-12 items-center gap-4 py-7 transition-colors duration-200 group",
                      isActive ? "bg-surface/60" : "bg-transparent",
                    ].join(" ")}
                  >
                    <span
                      className={[
                        "col-span-2 text-index pl-3 transition-colors duration-200",
                        isActive ? "text-accent" : "text-ink-muted",
                      ].join(" ")}
                    >
                      {service.number}
                    </span>

                    <div className="col-span-8 flex flex-col gap-1.5 pr-4">
                      <span
                        className={[
                          "font-display text-[clamp(1.5rem,2.1vw,2.125rem)] font-medium leading-[1.1] tracking-[-0.025em] transition-colors duration-200",
                          isActive ? "text-ink" : "text-ink/85 group-hover:text-ink",
                        ].join(" ")}
                      >
                        {service.title}
                      </span>
                      <span className="text-[0.9375rem] text-ink-muted max-w-[52ch]">
                        {service.summary}
                      </span>
                    </div>

                    <div className="col-span-2 flex items-center justify-end gap-3 pr-3">
                      <ServiceIcon
                        name={service.icon}
                        size={20}
                        className={[
                          "transition-colors duration-200",
                          isActive ? "text-accent" : "text-ink-muted",
                        ].join(" ")}
                      />
                      <ArrowUpRight
                        size={18}
                        className={[
                          "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                          isActive
                            ? "text-accent translate-x-[2px] -translate-y-[2px]"
                            : "text-ink-muted",
                        ].join(" ")}
                      />
                    </div>
                  </Link>

                  {/* Mobile / Tablet Touch Accordion Row */}
                  <div className="lg:hidden">
                    <button
                      type="button"
                      aria-expanded={isMobileOpen}
                      aria-controls={`service-panel-${service.id}`}
                      onClick={() => {
                        setActiveIndex(idx);
                        setExpandedMobile(isMobileOpen ? null : idx);
                      }}
                      className="flex min-h-[72px] w-full items-center justify-between gap-4 py-5 text-left cursor-pointer"
                    >
                      <div className="flex items-baseline gap-4 min-w-0">
                        <span
                          className={[
                            "text-index shrink-0",
                            isMobileOpen ? "text-accent" : "text-ink-muted",
                          ].join(" ")}
                        >
                          {service.number}
                        </span>
                        <span className="font-display text-[1.375rem] sm:text-[1.625rem] font-medium leading-[1.15] tracking-[-0.02em] text-ink">
                          {service.title}
                        </span>
                      </div>

                      <span
                        aria-hidden="true"
                        className={[
                          "flex h-[44px] w-[44px] shrink-0 items-center justify-center border transition-colors duration-200",
                          isMobileOpen
                            ? "border-accent text-accent"
                            : "border-line text-ink-muted",
                        ].join(" ")}
                      >
                        {isMobileOpen ? (
                          <MinusIcon size={16} />
                        ) : (
                          <PlusIcon size={16} />
                        )}
                      </span>
                    </button>

                    <div
                      id={`service-panel-${service.id}`}
                      hidden={!isMobileOpen}
                      className={isMobileOpen ? "block pb-7" : "hidden"}
                    >
                      <div className="grid grid-cols-1 md:grid-cols-8 gap-6 items-start">
                        <div className="md:col-span-4">
                          <MediaPlaceholder
                            ratio="4/3"
                            mediaType={service.mediaType}
                            label={service.mediaLabel}
                            compact
                          />
                        </div>
                        <div className="md:col-span-4 flex flex-col gap-4">
                          <div className="inline-flex items-center gap-2.5 text-accent">
                            <ServiceIcon name={service.icon} size={18} />
                            <span className="text-meta">
                              {service.shortTitle}
                            </span>
                          </div>
                          <p className="text-body text-ink-muted">
                            {service.summary}
                          </p>
                          <Link
                            href={`/services#${service.id}`}
                            className="inline-flex min-h-[44px] items-center gap-2 text-[0.9375rem] font-medium text-ink hover:text-accent transition-colors duration-200 link-underline w-fit"
                          >
                            <span>Explore {service.shortTitle}</span>
                            <ArrowUpRight size={16} />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Sticky Visual Preview Panel */}
          <aside
            aria-label="Active service preview"
            className="hidden lg:block lg:col-span-4 sticky top-[calc(var(--header-height)+32px)]"
          >
            <div key={activeService.id} className="border border-line bg-surface p-4 animate-editorial-enter">
              <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
                <span className="inline-flex items-center gap-2 text-meta text-accent">
                  <ServiceIcon name={activeService.icon} size={16} />
                  <span>{activeService.number}</span>
                </span>
                <span className="text-meta text-ink-muted">
                  {activeService.shortTitle}
                </span>
              </div>

              <MediaPlaceholder
                ratio="4/5"
                mediaType={activeService.mediaType}
                label={activeService.mediaLabel}
                compact
              />

              <div className="mt-4 flex items-start justify-between gap-4">
                <p className="text-[0.875rem] leading-relaxed text-ink-muted">
                  {activeService.previewNote}
                </p>
                <Link
                  href={`/services#${activeService.id}`}
                  aria-label={`Read details for ${activeService.title}`}
                  className="flex h-[44px] w-[44px] shrink-0 items-center justify-center border border-line text-ink hover:border-accent hover:text-accent transition-colors duration-200"
                >
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
