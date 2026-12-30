import React from "react";
import Link from "next/link";
import { workItems } from "@/data/work";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { MediaPlaceholder } from "@/components/ui/MediaPlaceholder";
import { Reveal } from "@/components/ui/Reveal";
import { ArrowUpRight } from "@/components/icons/Icons";

/**
 * Asymmetric editorial Selected Work spread.
 * Deliberately avoids identical card grids — varies scale, ratio, and column offsets.
 */
export function SelectedWork() {
  const [p1, p2, p3, p4] = workItems.filter((item) => item.featured);

  return (
    <section
      aria-labelledby="selected-work-heading"
      className="border-b border-line py-20 md:py-28 lg:py-32"
    >
      <div className="studio-container">
        {/* Header */}
        <div className="studio-grid gap-y-6 mb-14 md:mb-20">
          <div className="col-span-4 md:col-span-5 lg:col-span-7">
            <SectionLabel index="02">Selected work</SectionLabel>
            <h2
              id="selected-work-heading"
              className="text-h2 font-medium text-ink mt-5"
            >
              Software we have built, plus slots for upcoming work.
            </h2>
          </div>
          <div className="col-span-4 md:col-span-3 lg:col-span-4 lg:col-start-9 flex flex-col justify-end gap-3">
            <p className="text-[0.9375rem] text-ink-muted">
              Featuring live software projects (EUS Realty, EUS Interior, and a
              custom CRM for lead management). Media frames wait for supplied
              real captures.
            </p>
            <Link
              href="/work"
              className="group inline-flex min-h-[44px] items-center gap-2 text-[0.9375rem] font-medium text-ink hover:text-accent transition-colors duration-200 link-underline w-fit"
            >
              <span>View all 6 archive slots</span>
              <ArrowUpRight
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]"
              />
            </Link>
          </div>
        </div>

        {/* Spread 1: Wide 16:9 feature (Cols 1–8) + Editorial Meta Rail (Cols 9–12) */}
        <Reveal>
          <article className="studio-grid gap-y-6 items-end">
            <div className="col-span-4 md:col-span-8 lg:col-span-8">
              <Link href={`/work/${p1.slug}`} className="group block">
                <div className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[0.992]">
                  <MediaPlaceholder
                    ratio={p1.aspectRatio}
                    mediaType={p1.mediaType}
                    label={p1.mediaLabel}
                    cursorLabel="View"
                  />
                </div>
              </Link>
            </div>

            <div className="col-span-4 md:col-span-8 lg:col-span-4 lg:pl-4 flex flex-col gap-4 border-t lg:border-t-0 lg:border-l border-line pt-5 lg:pt-0">
              <div className="flex items-center justify-between text-meta">
                <span className="text-accent">{p1.index}</span>
                <span className="text-ink-muted">{p1.serviceLabel}</span>
              </div>
              <h3 className="text-h3 font-medium text-ink">
                <Link
                  href={`/work/${p1.slug}`}
                  className="hover:text-accent transition-colors duration-200"
                >
                  {p1.title}
                </Link>
              </h3>
              <p className="text-[0.9375rem] text-ink-muted">{p1.summary}</p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                <Link
                  href={`/work/${p1.slug}`}
                  className="inline-flex min-h-[44px] items-center gap-2 text-[0.875rem] font-medium text-ink hover:text-accent transition-colors duration-200 link-underline w-fit"
                >
                  <span>Project details</span>
                  <ArrowUpRight size={15} />
                </Link>
                {p1.liveUrl ? (
                  <a
                    href={p1.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-[0.875rem] text-accent hover:text-ink transition-colors duration-200 link-underline w-fit"
                  >
                    <span>{p1.liveLabel ?? "Visit live"}</span>
                    <ArrowUpRight size={14} />
                  </a>
                ) : null}
              </div>
            </div>
          </article>
        </Reveal>

        {/* Spread 2: Staggered Portrait (Cols 1–5) + Landscape (Cols 7–12, pushed down) */}
        <div className="studio-grid gap-y-14 mt-16 md:mt-24 lg:mt-28 items-start">
          <Reveal className="col-span-3 sm:col-span-3 md:col-span-4 lg:col-span-5">
            <article className="group">
              <Link href={`/work/${p2.slug}`} className="block">
                <div className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[0.992]">
                  <MediaPlaceholder
                    ratio={p2.aspectRatio}
                    mediaType={p2.mediaType}
                    label={p2.mediaLabel}
                    cursorLabel="View"
                  />
                </div>
              </Link>
              <div className="mt-4 border-t border-line pt-4 flex flex-col gap-2">
                <div className="flex items-center justify-between text-meta">
                  <span className="text-accent">{p2.index}</span>
                  <span className="text-ink-muted">{p2.serviceLabel}</span>
                </div>
                <h3 className="text-h3 font-medium text-ink">
                  <Link
                    href={`/work/${p2.slug}`}
                    className="hover:text-accent transition-colors duration-200"
                  >
                    {p2.title}
                  </Link>
                </h3>
                <p className="text-[0.9375rem] text-ink-muted">{p2.summary}</p>
                {p2.liveUrl ? (
                  <a
                    href={p2.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-[0.875rem] text-accent hover:text-ink transition-colors duration-200 link-underline w-fit"
                  >
                    <span>{p2.liveLabel ?? "Visit live"}</span>
                    <ArrowUpRight size={14} />
                  </a>
                ) : null}
              </div>
            </article>
          </Reveal>

          <Reveal
            delay={0.08}
            className="col-span-4 md:col-span-4 lg:col-span-6 lg:col-start-7 md:mt-14 lg:mt-24"
          >
            <article className="group">
              <Link href={`/work/${p3.slug}`} className="block">
                <div className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[0.992]">
                  <MediaPlaceholder
                    ratio={p3.aspectRatio}
                    mediaType={p3.mediaType}
                    label={p3.mediaLabel}
                    cursorLabel="View"
                  />
                </div>
              </Link>
              <div className="mt-4 border-t border-line pt-4 flex flex-col gap-2">
                <div className="flex items-center justify-between text-meta">
                  <span className="text-accent">{p3.index}</span>
                  <span className="text-ink-muted">{p3.serviceLabel}</span>
                </div>
                <h3 className="text-h3 font-medium text-ink">
                  <Link
                    href={`/work/${p3.slug}`}
                    className="hover:text-accent transition-colors duration-200"
                  >
                    {p3.title}
                  </Link>
                </h3>
                <p className="text-[0.9375rem] text-ink-muted">{p3.summary}</p>
              </div>
            </article>
          </Reveal>
        </div>

        {/* Spread 3: Offset Right Wide Slot (Cols 4–12) */}
        <Reveal className="mt-16 md:mt-24 lg:mt-28">
          <article className="studio-grid gap-y-6 items-end">
            <div className="col-span-4 md:col-span-8 lg:col-span-3 order-2 lg:order-1 flex flex-col gap-3 border-t lg:border-t-0 lg:border-r border-line pt-5 lg:pt-0 lg:pr-6">
              <span className="text-meta text-accent">{p4.index}</span>
              <h3 className="text-h3 font-medium text-ink">
                <Link
                  href={`/work/${p4.slug}`}
                  className="hover:text-accent transition-colors duration-200"
                >
                  {p4.title}
                </Link>
              </h3>
              <p className="text-meta text-ink-muted">{p4.serviceLabel}</p>
              <p className="text-[0.9375rem] text-ink-muted">{p4.summary}</p>
              <Link
                href={`/work/${p4.slug}`}
                className="inline-flex min-h-[44px] items-center gap-2 text-[0.875rem] font-medium text-ink hover:text-accent transition-colors duration-200 link-underline w-fit"
              >
                <span>Open project slot</span>
                <ArrowUpRight size={15} />
              </Link>
            </div>

            <div className="col-span-4 md:col-span-8 lg:col-span-9 order-1 lg:order-2">
              <Link href={`/work/${p4.slug}`} className="group block">
                <div className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[0.992]">
                  <MediaPlaceholder
                    ratio={p4.aspectRatio}
                    mediaType={p4.mediaType}
                    label={p4.mediaLabel}
                    cursorLabel="Play"
                  />
                </div>
              </Link>
            </div>
          </article>
        </Reveal>
      </div>
    </section>
  );
}
