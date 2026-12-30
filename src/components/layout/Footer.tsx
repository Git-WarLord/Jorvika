import React from "react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { services } from "@/data/services";
import { ArrowUpRight, JorvikaMark } from "@/components/icons/Icons";

export function Footer() {
  return (
    <footer className="border-t border-line bg-bg">
      <div className="studio-container py-16 md:py-20">
        <div className="studio-grid gap-y-12">
          {/* Brand Zone */}
          <div className="col-span-4 md:col-span-4 lg:col-span-4 flex flex-col justify-between gap-6">
            <div>
              <Link
                href="/"
                className="inline-flex min-h-[44px] items-center gap-2.5 text-ink hover:text-accent transition-colors duration-200"
              >
                <JorvikaMark size={16} />
                <span className="font-display text-[1.0625rem] font-semibold tracking-[0.06em] uppercase">
                  Jorvika Studio
                </span>
              </Link>
              <p className="mt-4 max-w-[32ch] text-[0.9375rem] leading-relaxed text-ink-muted">
                {siteConfig.tagline}
              </p>
            </div>
            <div className="text-meta text-ink-muted">
              {siteConfig.contact.city} · {siteConfig.contact.country}
            </div>
          </div>

          {/* Pages Zone */}
          <div className="col-span-4 md:col-span-4 lg:col-span-2">
            <p className="text-meta text-ink-muted mb-5">Pages</p>
            <ul className="space-y-1">
              {[
                { label: "Home", href: "/" },
                ...siteConfig.nav,
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-[44px] items-center text-[0.9375rem] text-ink hover:text-accent transition-colors duration-200 link-underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services Zone */}
          <div className="col-span-4 md:col-span-4 lg:col-span-3">
            <p className="text-meta text-ink-muted mb-5">Services</p>
            <ul className="space-y-1">
              {services.map((service) => (
                <li key={service.id}>
                  <Link
                    href={`/services#${service.id}`}
                    className="inline-flex min-h-[44px] items-center gap-2.5 text-[0.9375rem] text-ink hover:text-accent transition-colors duration-200"
                  >
                    <span className="text-meta text-ink-muted">
                      {service.number}
                    </span>
                    <span className="link-underline">{service.shortTitle}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Placeholders Zone */}
          <div className="col-span-4 md:col-span-4 lg:col-span-3">
            <p className="text-meta text-ink-muted mb-5">Contact</p>
            <ul className="space-y-3 text-[0.9375rem]">
              <li className="text-ink break-all">{siteConfig.contact.email}</li>
              <li className="text-ink-muted">{siteConfig.contact.phone}</li>
              <li className="text-ink-muted">{siteConfig.contact.hours}</li>
            </ul>

            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-1">
              {siteConfig.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={`${social.label} ${social.placeholder}`}
                  className="inline-flex min-h-[44px] items-center gap-1 text-[0.875rem] text-ink-muted hover:text-accent transition-colors duration-200"
                >
                  <span>{social.label}</span>
                  <ArrowUpRight size={13} />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Datum Rule */}
        <div className="mt-14 border-t border-line pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[0.8125rem] text-ink-muted">
          <p>© {new Date().getFullYear()} Jorvika Studio. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span>Privacy Policy [PLACEHOLDER]</span>
            <span>Terms [PLACEHOLDER]</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
