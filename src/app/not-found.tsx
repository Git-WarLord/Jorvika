import React from "react";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="studio-container py-24 md:py-36">
      <div className="studio-grid">
        <div className="col-span-4 md:col-span-7 lg:col-span-8">
          <SectionLabel index="404">Page not found</SectionLabel>
          <h1 className="text-display font-medium mt-6 text-ink">
            This page does not exist or has moved.
          </h1>
          <p className="text-lead text-ink-muted mt-6 max-w-[46ch]">
            Head back to the homepage or jump directly to our services and
            contact page.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Button href="/" variant="primary" size="lg" withArrow>
              Back to home
            </Button>
            <Button href="/contact" variant="secondary" size="lg">
              Contact studio
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
