"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";
import {
  ArrowUpRight,
  CloseIcon,
  JorvikaMark,
  MenuIcon,
} from "@/components/icons/Icons";

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const primaryLinks = siteConfig.nav.filter((item) => item.href !== "/contact");

  return (
    <>
      <header
        className={[
          "fixed top-0 inset-x-0 z-50 h-[var(--header-height)] transition-colors duration-300",
          scrolled || menuOpen
            ? "bg-bg border-b border-line"
            : "bg-bg/92 border-b border-transparent",
        ].join(" ")}
      >
        <div className="studio-container flex h-full items-center justify-between gap-4">
          {/* Brand Wordmark */}
          <Link
            href="/"
            aria-label="Jorvika Studio — Home"
            className="inline-flex min-h-[44px] items-center gap-2.5 text-ink hover:text-accent transition-colors duration-200 shrink-0"
          >
            <JorvikaMark size={16} />
            <span className="font-display text-[1rem] font-semibold tracking-[0.06em] uppercase whitespace-nowrap">
              Jorvika
              <span className="hidden sm:inline font-normal text-ink-muted ml-1.5">
                Studio
              </span>
            </span>
          </Link>

          {/* Desktop / Tablet Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center md:gap-5 lg:gap-8"
          >
            {primaryLinks.map((item) => {
              const active =
                pathname === item.href ||
                pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={[
                    "relative inline-flex min-h-[44px] items-center text-[0.875rem] font-medium tracking-[0.02em] transition-colors duration-200 link-underline whitespace-nowrap",
                    active ? "text-accent" : "text-ink-muted hover:text-ink",
                  ].join(" ")}
                >
                  {active ? (
                    <span
                      aria-hidden="true"
                      className="mr-2 h-1.5 w-1.5 bg-accent"
                    />
                  ) : null}
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <Link
              href="/contact"
              className="group inline-flex min-h-[44px] items-center gap-2 border border-line px-4 text-[0.875rem] font-medium text-ink transition-colors duration-200 hover:border-accent hover:text-accent whitespace-nowrap"
            >
              <span>Start a project</span>
              <ArrowUpRight
                size={15}
                className="transition-transform duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]"
              />
            </Link>
          </nav>

          {/* Mobile Menu Trigger (min 44×44 touch target) */}
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex h-[44px] min-w-[44px] items-center justify-center gap-2 border border-line px-3 text-ink transition-colors duration-200 hover:border-accent hover:text-accent cursor-pointer"
          >
            <span className="text-[0.75rem] uppercase tracking-[0.08em] font-medium">
              {menuOpen ? "Close" : "Menu"}
            </span>
            {menuOpen ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
          </button>
        </div>
      </header>

      {/* Mobile Full-Screen Editorial Overlay */}
      <div
        id="mobile-navigation-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        hidden={!menuOpen}
        className={[
          "fixed inset-0 z-40 bg-bg pt-[calc(var(--header-height)+32px)] pb-10 md:hidden overflow-y-auto",
          menuOpen ? "block" : "hidden",
        ].join(" ")}
      >
        <div className="studio-container flex min-h-full flex-col justify-between gap-10">
          <nav aria-label="Mobile links" className="border-t border-line">
            {[
              { label: "Home", href: "/", num: "00" },
              { label: "Services", href: "/services", num: "01" },
              { label: "Work", href: "/work", num: "02" },
              { label: "About", href: "/about", num: "03" },
              { label: "Contact", href: "/contact", num: "04" },
            ].map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[68px] items-center justify-between border-b border-line py-4 text-ink transition-colors duration-200 hover:text-accent"
                >
                  <div className="flex items-baseline gap-4">
                    <span
                      className={[
                        "text-meta",
                        active ? "text-accent" : "text-ink-muted",
                      ].join(" ")}
                    >
                      {item.num}
                    </span>
                    <span
                      className={[
                        "font-display text-[2rem] leading-none tracking-[-0.03em]",
                        active ? "text-accent" : "text-ink",
                      ].join(" ")}
                    >
                      {item.label}
                    </span>
                  </div>
                  <ArrowUpRight
                    size={20}
                    className={active ? "text-accent" : "text-ink-muted"}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="space-y-4 border-t border-line pt-6">
            <p className="text-meta text-ink-muted">Direct</p>
            <p className="text-[0.9375rem] text-ink">{siteConfig.contact.email}</p>
            <p className="text-[0.875rem] text-ink-muted">
              {siteConfig.contact.city}, {siteConfig.contact.country}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
