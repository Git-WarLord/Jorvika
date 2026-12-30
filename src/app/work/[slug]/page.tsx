import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { workItems } from "@/data/work";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { MediaPlaceholder } from "@/components/ui/MediaPlaceholder";
import { ArrowLeft, ArrowUpRight } from "@/components/icons/Icons";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return workItems.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = workItems.find((w) => w.slug === slug);
  if (!item) return { title: "Project not found" };

  return {
    title: item.title,
    description: item.summary,
  };
}

export default async function WorkDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const idx = workItems.findIndex((w) => w.slug === slug);
  if (idx === -1) notFound();

  const item = workItems[idx];
  const nextItem = workItems[(idx + 1) % workItems.length];

  return (
    <article className="py-14 md:py-20 lg:py-24">
      <div className="studio-container">
        {/* Back link */}
        <Link
          href="/work"
          className="inline-flex min-h-[44px] items-center gap-2 text-[0.875rem] text-ink-muted hover:text-accent transition-colors duration-200 mb-10"
        >
          <ArrowLeft size={15} />
          <span>Back to archive</span>
        </Link>

        {/* Header */}
        <div className="studio-grid gap-y-8 mb-12 md:mb-16">
          <div className="col-span-4 md:col-span-8 lg:col-span-9">
            <SectionLabel index={item.index}>{item.serviceLabel}</SectionLabel>
            <h1 className="text-display font-medium text-ink mt-5">
              {item.title}
            </h1>
          </div>

          <div className="col-span-4 md:col-span-8 lg:col-span-3 border-t lg:border-t-0 lg:border-l border-line pt-5 lg:pt-0 lg:pl-6 space-y-3">
            <div>
              <p className="text-meta text-ink-muted">Client</p>
              <p className="text-[0.9375rem] text-ink mt-0.5">{item.client}</p>
            </div>
            <div>
              <p className="text-meta text-ink-muted">Year</p>
              <p className="text-[0.9375rem] text-ink mt-0.5">{item.year}</p>
            </div>
            <div>
              <p className="text-meta text-ink-muted">Media format</p>
              <p className="text-[0.9375rem] text-ink mt-0.5">
                {item.mediaType} · {item.aspectRatio.replace("/", ":")}
              </p>
            </div>
            {item.liveUrl ? (
              <div>
                <p className="text-meta text-ink-muted">Live site</p>
                <a
                  href={item.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 inline-flex min-h-[44px] items-center gap-1.5 text-[0.9375rem] text-accent hover:text-ink transition-colors duration-200 link-underline"
                >
                  <span>{item.liveLabel ?? item.liveUrl}</span>
                  <ArrowUpRight size={14} />
                </a>
              </div>
            ) : null}
          </div>
        </div>

        {/* Hero Placeholder Media */}
        <MediaPlaceholder
          ratio="16/9"
          mediaType={item.mediaType}
          label={item.mediaLabel}
          sublabel="Replace with real supplied project hero photo or video."
        />

        {/* Editorial Case Study Body Slots */}
        <div className="studio-grid gap-y-12 mt-16 md:mt-24 border-t border-line pt-12">
          <div className="col-span-4 md:col-span-4 lg:col-span-4">
            <p className="text-meta text-accent mb-3">01 · Brief</p>
            <p className="text-body text-ink-muted">{item.briefPlaceholder}</p>
          </div>
          <div className="col-span-4 md:col-span-4 lg:col-span-4">
            <p className="text-meta text-accent mb-3">02 · System built</p>
            <p className="text-body text-ink-muted">{item.systemPlaceholder}</p>
          </div>
          <div className="col-span-4 md:col-span-8 lg:col-span-4">
            <p className="text-meta text-accent mb-3">03 · Deliverables</p>
            <ul className="space-y-2.5 text-[0.9375rem] text-ink">
              {item.deliverablesPlaceholder.map((d) => (
                <li key={d} className="border-b border-line pb-2.5">
                  {d}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Gallery Slots */}
        <div className="studio-grid gap-y-8 mt-16 md:mt-24">
          {item.galleryPlaceholders.map((media, gIdx) => (
            <div
              key={media.label}
              className={
                gIdx === 0
                  ? "col-span-4 md:col-span-8 lg:col-span-7"
                  : gIdx === 1
                  ? "col-span-4 md:col-span-5 lg:col-span-5"
                  : "col-span-4 md:col-span-8 lg:col-span-10 lg:col-start-2"
              }
            >
              <MediaPlaceholder
                ratio={media.ratio}
                mediaType={media.type}
                label={media.label}
              />
            </div>
          ))}
        </div>

        {/* Next Project Band */}
        <div className="mt-20 md:mt-28 border-t border-line pt-12 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <p className="text-meta text-ink-muted">Next slot</p>
            <Link
              href={`/work/${nextItem.slug}`}
              className="group inline-flex items-baseline gap-4 mt-3 text-h2 font-medium text-ink hover:text-accent transition-colors duration-200"
            >
              <span className="text-index text-accent">{nextItem.index}</span>
              <span>{nextItem.title}</span>
            </Link>
          </div>

          <Link
            href={`/work/${nextItem.slug}`}
            className="inline-flex min-h-[48px] items-center gap-2 border border-line px-5 text-[0.9375rem] text-ink hover:border-accent hover:text-accent transition-colors duration-200 w-fit"
          >
            <span>Open next</span>
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}
