import type { Metadata } from "next";
import React from "react";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { WorkArchive } from "@/components/work/WorkArchive";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Selected work archive for Jorvika Studio. Structured placeholder slots ready for real project photography and video.",
};

export default function WorkPage() {
  return (
    <>
      <section className="py-16 md:py-24 lg:py-28">
        <div className="studio-container">
          <div className="studio-grid gap-y-6 mb-14">
            <div className="col-span-4 md:col-span-8 lg:col-span-9">
              <SectionLabel index="02">Work archive</SectionLabel>
              <h1 className="text-display font-medium text-ink mt-6 max-w-[16ch]">
                Selected work slots, ready for real projects.
              </h1>
            </div>
            <div className="col-span-4 md:col-span-6 lg:col-span-5 lg:col-start-8 flex items-end">
              <p className="text-[0.9375rem] text-ink-muted max-w-[44ch]">
                Includes live software builds (EUS Realty, EUS Interior, and a
                custom CRM for lead management) alongside placeholder slots
                awaiting supplied photography and video.
              </p>
            </div>
          </div>

          <WorkArchive />
        </div>
      </section>

      <section className="border-t border-line py-20 md:py-24">
        <div className="studio-container flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <h2 className="text-h3 font-medium text-ink">
            Want to talk through a new project?
          </h2>
          <Button href="/contact" variant="primary" size="lg" withArrow>
            Start a project
          </Button>
        </div>
      </section>
    </>
  );
}
