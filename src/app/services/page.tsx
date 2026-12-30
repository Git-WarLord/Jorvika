import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { services } from "@/data/services";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { MediaPlaceholder } from "@/components/ui/MediaPlaceholder";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { ArrowRight, ServiceIcon } from "@/components/icons/Icons";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Six connected capabilities across digital marketing, social media handling, Meta Ads, Google Ads, software development, and video and photo editing.",
};

export default function ServicesPage() {
  return (
    <>
      {/* Page Hero */}
      <section className="border-b border-line py-16 md:py-24 lg:py-28">
        <div className="studio-container">
          <div className="studio-grid gap-y-8">
            <div className="col-span-4 md:col-span-8 lg:col-span-9">
              <SectionLabel index="01">Services</SectionLabel>
              <h1 className="text-display font-medium text-ink mt-6 max-w-[17ch]">
                Every capability required to build, launch, and grow as one system.
              </h1>
            </div>
            <div className="col-span-4 md:col-span-7 lg:col-span-6 lg:col-start-7">
              <p className="text-lead text-ink-muted max-w-[52ch]">
                Engage us for a single focused discipline or combine software,
                creative editing, and paid channels under one accountable team.
              </p>
            </div>
          </div>

          {/* Anchor Index Rail */}
          <nav
            aria-label="Service sections"
            className="mt-14 border-t border-line pt-6"
          >
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-1">
              {services.map((service) => (
                <li key={service.id}>
                  <a
                    href={`#${service.id}`}
                    className="group flex min-h-[48px] items-center justify-between border-b border-line/70 py-3 text-[0.9375rem] text-ink hover:text-accent hover:border-accent transition-colors duration-200"
                  >
                    <span className="inline-flex items-baseline gap-3">
                      <span className="text-meta text-accent">
                        {service.number}
                      </span>
                      <span>{service.title}</span>
                    </span>
                    <ArrowRight
                      size={14}
                      className="text-ink-muted group-hover:text-accent group-hover:translate-x-1 transition-all duration-200 shrink-0"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      {/* Six Alternating Editorial Detail Sections */}
      <div>
        {services.map((service, idx) => {
          const mediaOnLeft = idx % 2 === 1;

          return (
            <section
              key={service.id}
              id={service.id}
              aria-labelledby={`heading-${service.id}`}
              className={[
                "border-b border-line py-20 md:py-28 lg:py-32",
                idx % 2 === 1 ? "bg-surface/40" : "bg-bg",
              ].join(" ")}
            >
              <div className="studio-container">
                <Reveal>
                  <div className="studio-grid gap-y-10 items-start">
                    {/* Media Column */}
                    <div
                      className={[
                        "col-span-4 md:col-span-8 lg:col-span-5",
                        mediaOnLeft
                          ? "lg:order-1 lg:col-start-1"
                          : "lg:order-2 lg:col-start-8",
                      ].join(" ")}
                    >
                      <MediaPlaceholder
                        ratio={service.mediaRatio}
                        mediaType={service.mediaType}
                        label={service.mediaLabel}
                      />
                      <p className="mt-4 text-meta text-ink-muted">
                        Supplied project asset slot — {service.shortTitle}
                      </p>
                    </div>

                    {/* Content Column */}
                    <div
                      className={[
                        "col-span-4 md:col-span-8 lg:col-span-6",
                        mediaOnLeft
                          ? "lg:order-2 lg:col-start-7"
                          : "lg:order-1 lg:col-start-1",
                      ].join(" ")}
                    >
                      <div className="flex items-center gap-4">
                        <span className="text-index text-accent">
                          {service.number}
                        </span>
                        <span
                          aria-hidden="true"
                          className="h-[1px] w-8 bg-line"
                        />
                        <ServiceIcon
                          name={service.icon}
                          size={20}
                          className="text-ink-muted"
                        />
                      </div>

                      <h2
                        id={`heading-${service.id}`}
                        className="text-h2 font-medium text-ink mt-6"
                      >
                        {service.title}
                      </h2>

                      <p className="text-lead text-ink mt-5 max-w-[46ch]">
                        {service.detailLead}
                      </p>

                      <p className="text-body text-ink-muted mt-4 max-w-[54ch]">
                        {service.detailBody}
                      </p>

                      {/* Deliverables Ledger */}
                      <div className="mt-8 border-t border-line pt-6">
                        <p className="text-meta text-ink-muted mb-4">
                          Typical deliverables
                        </p>
                        <ul className="space-y-3">
                          {service.deliverables.map((item) => (
                            <li
                              key={item}
                              className="flex items-baseline gap-3 text-[0.9375rem] text-ink"
                            >
                              <span
                                aria-hidden="true"
                                className="h-[5px] w-[5px] bg-accent shrink-0 translate-y-[-2px]"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* System Connection Note */}
                      <div className="mt-8 border-l border-accent pl-4 py-1">
                        <p className="text-meta text-accent mb-1">
                          How it connects
                        </p>
                        <p className="text-[0.9375rem] text-ink-muted max-w-[48ch]">
                          {service.systemConnection}
                        </p>
                      </div>

                      <div className="mt-9">
                        <Button
                          href={`/contact?service=${service.id}`}
                          variant="secondary"
                          withArrow
                        >
                          Discuss {service.shortTitle}
                        </Button>
                      </div>
                    </div>
                  </div>
                </Reveal>
              </div>
            </section>
          );
        })}
      </div>

      {/* Bottom CTA Band */}
      <section className="py-20 md:py-28">
        <div className="studio-container flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
            <SectionLabel>Next step</SectionLabel>
            <h2 className="text-h2 font-medium text-ink mt-4 max-w-[18ch]">
              Not sure which combination fits your project?
            </h2>
          </div>
          <div className="flex flex-wrap gap-4">
            <Button href="/contact" variant="primary" size="lg" withArrow>
              Tell us what you need
            </Button>
            <Link
              href="/work"
              className="inline-flex min-h-[52px] items-center px-4 text-[0.9375rem] text-ink hover:text-accent transition-colors duration-200 link-underline"
            >
              Inspect work archive
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
