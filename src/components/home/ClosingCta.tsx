"use client";

import React, { useState } from "react";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { CheckIcon, CopyIcon } from "@/components/icons/Icons";

export function ClosingCta() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      aria-labelledby="closing-cta-heading"
      className="py-24 md:py-32 lg:py-36"
    >
      <div className="studio-container">
        <div className="studio-grid gap-y-10">
          <div className="col-span-4 md:col-span-8 lg:col-span-10">
            <SectionLabel index="05">Start a conversation</SectionLabel>
            <h2
              id="closing-cta-heading"
              className="text-display font-medium text-ink mt-6 max-w-[16ch]"
            >
              Ready to build a clearer system?
            </h2>
            <p className="text-lead text-ink-muted mt-6 max-w-[48ch]">
              Tell us what you are building, what needs fixing, or where you
              want marketing and software to connect.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Button href="/contact" variant="primary" size="lg" withArrow>
                Start a project
              </Button>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[52px] max-w-full items-center gap-3 border border-line bg-transparent px-5 text-[0.9375rem] text-ink hover:border-accent hover:text-accent transition-colors duration-200 cursor-pointer"
              >
                {copied ? (
                  <>
                    <CheckIcon size={16} className="text-accent" />
                    <span>Copied {siteConfig.contact.email}</span>
                  </>
                ) : (
                  <>
                    <CopyIcon size={16} className="text-ink-muted" />
                    <span>{siteConfig.contact.email}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
