"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SectionLabel } from "@/components/ui/SectionLabel";
import {
  ProcessBuildIcon,
  ProcessDiscoverIcon,
  ProcessGrowIcon,
  ProcessLaunchIcon,
} from "@/components/icons/Icons";

const steps = [
  {
    number: "01",
    title: "Discover",
    description:
      "We map your audience, product, current channels, and data gaps before writing code or spending ad budget.",
    icon: ProcessDiscoverIcon,
    offsetClass: "lg:mt-0",
  },
  {
    number: "02",
    title: "Build",
    description:
      "Websites, tracking, ad structures, and edited photo or video assets are made together on one shared schedule.",
    icon: ProcessBuildIcon,
    offsetClass: "lg:mt-14",
  },
  {
    number: "03",
    title: "Launch",
    description:
      "Clean QA across devices, verified conversion events, and structured releases across search, social, and web.",
    icon: ProcessLaunchIcon,
    offsetClass: "lg:mt-28",
  },
  {
    number: "04",
    title: "Grow",
    description:
      "Plain-English reporting drives steady updates — improving pages, creative, and spend allocation as real data arrives.",
    icon: ProcessGrowIcon,
    offsetClass: "lg:mt-40",
  },
];

export function ProcessSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    const bar = progressRef.current;
    if (!el || !bar) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      bar.style.transform = "scaleX(1)";
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        bar,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 75%",
            end: "bottom 75%",
            scrub: 0.4,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="process-heading"
      className="border-b border-line py-20 md:py-28 lg:py-32"
    >
      <div className="studio-container">
        <div className="studio-grid gap-y-6 mb-14 md:mb-20">
          <div className="col-span-4 md:col-span-6 lg:col-span-7">
            <SectionLabel index="03">How we work</SectionLabel>
            <h2
              id="process-heading"
              className="text-h2 font-medium text-ink mt-5"
            >
              Discover, build, launch, grow.
            </h2>
          </div>
          <div className="col-span-4 md:col-span-4 lg:col-span-4 lg:col-start-9 flex items-end">
            <p className="text-[0.9375rem] text-ink-muted">
              A quiet, repeatable rhythm that keeps software engineers and
              marketing strategists pulling in the same direction.
            </p>
          </div>
        </div>

        {/* Continuous Horizontal Hairline Progress Datum (desktop & tablet) */}
        <div
          aria-hidden="true"
          className="relative mb-10 h-[1px] w-full bg-line overflow-hidden"
        >
          <div
            ref={progressRef}
            className="h-full w-full bg-accent origin-left"
            style={{ transform: "scaleX(0)" }}
          />
        </div>

        {/* Stepped Asymmetric Columns — never identical cards */}
        <div className="studio-grid gap-y-10 md:gap-y-12 items-start">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className={[
                  "col-span-4 md:col-span-4 lg:col-span-3",
                  "border-l border-line pl-5 md:pl-6 py-2",
                  step.offsetClass,
                ].join(" ")}
              >
                <div className="flex items-center justify-between mb-6">
                  <span className="text-index text-accent">{step.number}</span>
                  <Icon size={20} className="text-ink-muted" />
                </div>

                <h3 className="text-h3 font-medium text-ink">{step.title}</h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-muted max-w-[30ch]">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
