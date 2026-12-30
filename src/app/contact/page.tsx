import type { Metadata } from "next";
import React, { Suspense } from "react";
import { siteConfig } from "@/config/site";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ContactForm } from "@/components/contact/ContactForm";
import { ArrowUpRight } from "@/components/icons/Icons";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Start a conversation with Jorvika Studio about digital marketing, paid ads, creative editing, or software development.",
};

export default function ContactPage() {
  return (
    <section className="py-16 md:py-24 lg:py-28">
      <div className="studio-container">
        <div className="studio-grid gap-y-14 items-start">
          {/* Left Editorial Contact Info Column */}
          <div className="col-span-4 md:col-span-8 lg:col-span-5 space-y-10">
            <div>
              <SectionLabel index="04">Contact</SectionLabel>
              <h1 className="text-display font-medium text-ink mt-6">
                Start a project.
              </h1>
              <p className="text-lead text-ink-muted mt-5 max-w-[40ch]">
                Share a short brief and we will respond directly with next
                steps. No sales scripts.
              </p>
            </div>

            <div className="border-t border-line pt-8 space-y-6">
              <div>
                <p className="text-meta text-ink-muted">Email</p>
                <p className="mt-1.5 text-[1.0625rem] text-ink break-all">
                  {siteConfig.contact.email}
                </p>
              </div>

              <div>
                <p className="text-meta text-ink-muted">Phone</p>
                <p className="mt-1.5 text-[1.0625rem] text-ink">
                  {siteConfig.contact.phone}
                </p>
              </div>

              <div>
                <p className="text-meta text-ink-muted">Studio location</p>
                <p className="mt-1.5 text-[0.9375rem] text-ink">
                  {siteConfig.contact.address}
                  <br />
                  {siteConfig.contact.city}, {siteConfig.contact.country}
                </p>
              </div>

              <div>
                <p className="text-meta text-ink-muted">Hours &amp; response</p>
                <p className="mt-1.5 text-[0.9375rem] text-ink-muted">
                  {siteConfig.contact.hours}
                  <br />
                  Typical response: {siteConfig.contact.responseTime}
                </p>
              </div>

              <div className="border-t border-line pt-6">
                <p className="text-meta text-ink-muted mb-3">Social</p>
                <div className="flex flex-wrap gap-x-5 gap-y-1">
                  {siteConfig.socials.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      aria-label={`${social.label} ${social.placeholder}`}
                      className="inline-flex min-h-[44px] items-center gap-1 text-[0.9375rem] text-ink hover:text-accent transition-colors duration-200"
                    >
                      <span>{social.label}</span>
                      <ArrowUpRight size={14} />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div
              id="privacy"
              className="border-l border-line pl-4 text-[0.8125rem] text-ink-muted max-w-[40ch]"
            >
              Privacy notice [PLACEHOLDER]: form submissions are validated via
              <code className="text-ink mx-1">/api/contact</code> and ready to
              wire to your mail provider before launch.
            </div>
          </div>

          {/* Right Form Column */}
          <div className="col-span-4 md:col-span-8 lg:col-span-7">
            <Suspense
              fallback={
                <div className="border border-line bg-surface p-10 text-meta text-ink-muted">
                  Loading form...
                </div>
              }
            >
              <ContactForm />
            </Suspense>
          </div>
        </div>
      </div>
    </section>
  );
}
