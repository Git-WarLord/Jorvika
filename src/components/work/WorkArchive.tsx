"use client";

import React, { useState } from "react";
import Link from "next/link";
import { workCategories, workItems, type WorkCategory } from "@/data/work";
import { MediaPlaceholder } from "@/components/ui/MediaPlaceholder";
import { ArrowUpRight } from "@/components/icons/Icons";

export function WorkArchive() {
  const [filter, setFilter] = useState<"All" | WorkCategory>("All");

  const filtered =
    filter === "All"
      ? workItems
      : workItems.filter((item) => item.categories.includes(filter));

  return (
    <div>
      {/* Minimal Hairline Filter Tabs (min 44px touch target) */}
      <div
        role="tablist"
        aria-label="Filter work by discipline"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar border-y border-line py-2"
      >
        {workCategories.map((cat) => {
          const active = filter === cat;
          return (
            <button
              key={cat}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setFilter(cat)}
              className={[
                "relative inline-flex min-h-[44px] items-center px-4 text-[0.875rem] font-medium whitespace-nowrap transition-colors duration-200 cursor-pointer shrink-0",
                active
                  ? "text-accent"
                  : "text-ink-muted hover:text-ink",
              ].join(" ")}
            >
              <span>{cat}</span>
              {active ? (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-4 bottom-1 h-[2px] bg-accent"
                />
              ) : null}
            </button>
          );
        })}

        <span className="ml-auto hidden sm:inline pr-2 text-meta text-ink-muted whitespace-nowrap">
          {filtered.length} {filtered.length === 1 ? "slot" : "slots"}
        </span>
      </div>

      {/* Asymmetric Editorial Archive */}
      <div className="mt-14 md:mt-20 space-y-16 md:space-y-24">
        {filtered.map((item, idx) => {
          const variant = idx % 3;

          if (variant === 0) {
            // Wide lead composition
            return (
              <article
                key={item.slug}
                className="studio-grid gap-y-6 items-end border-b border-line pb-14 md:pb-20"
              >
                <div className="col-span-4 md:col-span-8 lg:col-span-8">
                  <Link href={`/work/${item.slug}`} className="group block">
                    <div className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[0.992]">
                      <MediaPlaceholder
                        ratio={item.aspectRatio}
                        mediaType={item.mediaType}
                        label={item.mediaLabel}
                        cursorLabel="Open"
                      />
                    </div>
                  </Link>
                </div>

                <div className="col-span-4 md:col-span-8 lg:col-span-4 lg:pl-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between text-meta">
                    <span className="text-accent">{item.index}</span>
                    <span className="text-ink-muted">{item.year}</span>
                  </div>
                  <h2 className="text-h3 font-medium text-ink">
                    <Link
                      href={`/work/${item.slug}`}
                      className="hover:text-accent transition-colors duration-200"
                    >
                      {item.title}
                    </Link>
                  </h2>
                  <p className="text-meta text-ink-muted">{item.serviceLabel}</p>
                  <p className="text-[0.9375rem] text-ink-muted">{item.summary}</p>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 mt-1">
                    <Link
                      href={`/work/${item.slug}`}
                      className="inline-flex min-h-[44px] items-center gap-2 text-[0.875rem] font-medium text-ink hover:text-accent transition-colors duration-200 link-underline w-fit"
                    >
                      <span>Project details</span>
                      <ArrowUpRight size={15} />
                    </Link>
                    {item.liveUrl ? (
                      <a
                        href={item.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-1.5 text-[0.875rem] text-accent hover:text-ink transition-colors duration-200 link-underline w-fit"
                      >
                        <span>{item.liveLabel ?? "Visit live"}</span>
                        <ArrowUpRight size={14} />
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          }

          if (variant === 1) {
            // Reversed asymmetric composition
            return (
              <article
                key={item.slug}
                className="studio-grid gap-y-6 items-start border-b border-line pb-14 md:pb-20"
              >
                <div className="col-span-4 md:col-span-3 lg:col-span-4 order-2 md:order-1 flex flex-col gap-3">
                  <div className="flex items-center gap-4 text-meta">
                    <span className="text-accent">{item.index}</span>
                    <span className="text-ink-muted">{item.year}</span>
                  </div>
                  <h2 className="text-h3 font-medium text-ink">
                    <Link
                      href={`/work/${item.slug}`}
                      className="hover:text-accent transition-colors duration-200"
                    >
                      {item.title}
                    </Link>
                  </h2>
                  <p className="text-meta text-ink-muted">{item.serviceLabel}</p>
                  <p className="text-[0.9375rem] text-ink-muted">{item.summary}</p>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 mt-1">
                    <Link
                      href={`/work/${item.slug}`}
                      className="inline-flex min-h-[44px] items-center gap-2 text-[0.875rem] font-medium text-ink hover:text-accent transition-colors duration-200 link-underline w-fit"
                    >
                      <span>Project details</span>
                      <ArrowUpRight size={15} />
                    </Link>
                    {item.liveUrl ? (
                      <a
                        href={item.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-1.5 text-[0.875rem] text-accent hover:text-ink transition-colors duration-200 link-underline w-fit"
                      >
                        <span>{item.liveLabel ?? "Visit live"}</span>
                        <ArrowUpRight size={14} />
                      </a>
                    ) : null}
                  </div>
                </div>

                <div className="col-span-4 md:col-span-5 lg:col-span-6 lg:col-start-7 order-1 md:order-2">
                  <Link href={`/work/${item.slug}`} className="group block">
                    <div className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[0.992]">
                      <MediaPlaceholder
                        ratio={item.aspectRatio}
                        mediaType={item.mediaType}
                        label={item.mediaLabel}
                        cursorLabel="Open"
                      />
                    </div>
                  </Link>
                </div>
              </article>
            );
          }

          // Offset center-right editorial band
          return (
            <article
              key={item.slug}
              className="studio-grid gap-y-6 items-end border-b border-line pb-14 md:pb-20"
            >
              <div className="col-span-4 md:col-span-7 md:col-start-2 lg:col-span-7 lg:col-start-2">
                <Link href={`/work/${item.slug}`} className="group block">
                  <div className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[0.992]">
                    <MediaPlaceholder
                      ratio={item.aspectRatio}
                      mediaType={item.mediaType}
                      label={item.mediaLabel}
                      cursorLabel="Open"
                    />
                  </div>
                </Link>
              </div>
              <div className="col-span-4 md:col-span-7 md:col-start-2 lg:col-span-3 lg:col-start-10 flex flex-col gap-3">
                <span className="text-meta text-accent">{item.index}</span>
                <h2 className="text-h3 font-medium text-ink">
                  <Link
                    href={`/work/${item.slug}`}
                    className="hover:text-accent transition-colors duration-200"
                  >
                    {item.title}
                  </Link>
                </h2>
                <p className="text-meta text-ink-muted">{item.serviceLabel}</p>
                <p className="text-[0.9375rem] text-ink-muted">{item.summary}</p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 mt-1">
                  <Link
                    href={`/work/${item.slug}`}
                    className="inline-flex min-h-[44px] items-center gap-2 text-[0.875rem] font-medium text-ink hover:text-accent transition-colors duration-200 link-underline w-fit"
                  >
                    <span>Project details</span>
                    <ArrowUpRight size={15} />
                  </Link>
                  {item.liveUrl ? (
                    <a
                      href={item.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1.5 text-[0.875rem] text-accent hover:text-ink transition-colors duration-200 link-underline w-fit"
                    >
                      <span>{item.liveLabel ?? "Visit live"}</span>
                      <ArrowUpRight size={14} />
                    </a>
                  ) : null}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
