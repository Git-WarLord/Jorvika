import type { Metadata } from "next";
import React from "react";
import { siteConfig } from "@/config/site";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { MediaPlaceholder } from "@/components/ui/MediaPlaceholder";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "About",
  description:
    "Jorvika Studio brings digital marketing, paid media, creative editing, and software development together in one calm, accountable studio.",
};

const principles = [
  {
    number: "01",
    title: "Clarity over volume",
    body: "Fewer moving parts, sharper writing, and honest reporting beat noisy dashboards and bloated campaigns.",
  },
  {
    number: "02",
    title: "One connected system",
    body: "When the people running Meta Ads, Google Ads, and social sit beside the people writing code and grading video, handoffs stop slowing work down.",
  },
  {
    number: "03",
    title: "Built to last",
    body: "Clean typography, fast pages, maintainable code, and disciplined tracking stay useful long after a launch week ends.",
  },
];

export default function AboutPage() {
  return (
    <>
      {/* Studio Statement */}
      <section className="border-b border-line py-16 md:py-24 lg:py-28">
        <div className="studio-container">
          <div className="studio-grid gap-y-8">
            <div className="col-span-4 md:col-span-8 lg:col-span-10">
              <SectionLabel index="03">About Jorvika Studio</SectionLabel>
              <h1 className="text-display font-medium text-ink mt-6 max-w-[16ch]">
                Calm craft, built where software and marketing meet.
              </h1>
            </div>
          </div>

          <div className="studio-grid gap-y-12 mt-14 md:mt-20 items-start">
            <div className="col-span-4 md:col-span-4 lg:col-span-5">
              <MediaPlaceholder
                ratio="4/5"
                mediaType="PHOTO"
                label="[PLACEHOLDER — STUDIO PHOTO / 4:5]"
                sublabel="Real photography of the team or workspace will live here."
              />
            </div>

            <div className="col-span-4 md:col-span-4 lg:col-span-6 lg:col-start-7 space-y-6">
              <p className="text-lead text-ink">
                Most companies end up coordinating two separate worlds: a
                marketing team asking for faster landing pages and cleaner data,
                and a development team juggling product work without full context
                on campaigns.
              </p>

              <p className="text-body text-ink-muted max-w-[56ch]">
                Jorvika Studio was structured to close that gap. We handle
                strategy, social media, Meta Ads, Google Ads, photo and video
                editing, and software development together — so creative looks
                coherent, pages load fast, and tracking tells the truth.
              </p>

              <p className="text-body text-ink-muted max-w-[56ch]">
                Our design direction borrows quiet geometry and restraint from
                Nordic editorial print: honest lines, warm mineral contrast, and
                room to think. No filler buzzwords, no borrowed stock images, and
                no inflated promises.
              </p>

              {/* Honest Studio Ledger */}
              <div className="mt-10 border-t border-line pt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <p className="text-meta text-ink-muted">Location</p>
                  <p className="mt-1 text-[0.9375rem] text-ink">
                    {siteConfig.contact.city}, {siteConfig.contact.country}
                  </p>
                </div>
                <div>
                  <p className="text-meta text-ink-muted">Founded</p>
                  <p className="mt-1 text-[0.9375rem] text-ink">
                    {siteConfig.studio.founded}
                  </p>
                </div>
                <div>
                  <p className="text-meta text-ink-muted">Team</p>
                  <p className="mt-1 text-[0.9375rem] text-ink">
                    {siteConfig.studio.teamSize}
                  </p>
                </div>
                <div>
                  <p className="text-meta text-ink-muted">Hours</p>
                  <p className="mt-1 text-[0.9375rem] text-ink">
                    {siteConfig.contact.hours}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Working Principles — Ruled Editorial Rows */}
      <section className="border-b border-line py-20 md:py-28">
        <div className="studio-container">
          <div className="mb-12">
            <SectionLabel>How we think</SectionLabel>
            <h2 className="text-h2 font-medium text-ink mt-4">
              Three principles that guide every engagement.
            </h2>
          </div>

          <div className="border-t border-line">
            {principles.map((p) => (
              <Reveal key={p.number}>
                <div className="studio-grid gap-y-4 border-b border-line py-8 md:py-10 items-baseline">
                  <span className="col-span-4 md:col-span-1 lg:col-span-2 text-index text-accent">
                    {p.number}
                  </span>
                  <h3 className="col-span-4 md:col-span-3 lg:col-span-4 text-h3 font-medium text-ink">
                    {p.title}
                  </h3>
                  <p className="col-span-4 md:col-span-4 lg:col-span-6 text-body text-ink-muted max-w-[50ch]">
                    {p.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 md:py-28">
        <div className="studio-container flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
            <SectionLabel>Work with us</SectionLabel>
            <h2 className="text-h2 font-medium text-ink mt-4 max-w-[17ch]">
              Let us look at what you are building next.
            </h2>
          </div>
          <Button href="/contact" variant="primary" size="lg" withArrow>
            Start a project
          </Button>
        </div>
      </section>
    </>
  );
}
