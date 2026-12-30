/**
 * Journey chapter definitions & deterministic scroll timing math.
 * Forward and backward scrolling evaluate the exact same pure curves.
 *
 * Phase 1 status:
 *  - Scene 01 (Digital Marketing)  : built
 *  - Scene 02 (Social Media)       : built
 *  - Scenes 03–06                  : queued (built in Phase 2 after approval)
 */

export interface JourneyChapter {
  index: number;
  number: string;
  slug: string;
  title: string;
  line: string;
  built: boolean;
  /** Scroll range [start, end] inside the normalized [0..1] hero timeline */
  start: number;
  end: number;
  /** Camera/key-light character angle for this chapter */
  lightPos: [number, number, number];
}

export const JOURNEY_CHAPTERS: JourneyChapter[] = [
  {
    index: 0,
    number: "01",
    slug: "end-to-end-marketing",
    title: "Digital Marketing",
    line: "Every channel orbiting one brand — strategy, funnels, and measurement in sync.",
    built: true,
    start: 0.12,
    end: 0.25,
    lightPos: [-5.0, 4.6, 4.8],
  },
  {
    index: 1,
    number: "02",
    slug: "social-media",
    title: "Social Media",
    line: "Floating glass stories spiraling upward with calm, steady organic reach.",
    built: true,
    start: 0.25,
    end: 0.38,
    lightPos: [5.4, 2.2, 4.2],
  },
  {
    index: 2,
    number: "03",
    slug: "meta-ads",
    title: "Meta Ads",
    line: "Disciplined testing across Instagram and Facebook paired with sharp creative.",
    built: false,
    start: 0.38,
    end: 0.51,
    lightPos: [4.2, -2.5, 4.8],
  },
  {
    index: 3,
    number: "04",
    slug: "google-ads",
    title: "Google Ads",
    line: "High-intent search and shopping campaigns routed to clear, fast landing pages.",
    built: false,
    start: 0.51,
    end: 0.64,
    lightPos: [-4.4, 3.0, 5.2],
  },
  {
    index: 4,
    number: "05",
    slug: "software-development",
    title: "Software Development",
    line: "Modular systems, custom websites, CRM tools, and clean tracking integrations.",
    built: false,
    start: 0.64,
    end: 0.77,
    lightPos: [3.8, 4.8, 4.4],
  },
  {
    index: 5,
    number: "06",
    slug: "video-photo-editing",
    title: "Editing",
    line: "Colour-graded video cuts and retouched photography ready for web, social, and ads.",
    built: false,
    start: 0.77,
    end: 0.90,
    lightPos: [-3.8, -1.8, 5.0],
  },
];

/**
 * Smooth plateau envelope with soft entry, comfortable dwell pause for reading,
 * and smooth exit so forward and reverse scrolling both feel weighted and calm.
 */
export function chapterPresence(progress: number, start: number, end: number): number {
  const len = end - start;
  const edge = len * 0.22;
  if (progress <= start || progress >= end) return 0;
  if (progress < start + edge) {
    const t = (progress - start) / edge;
    return t * t * (3 - 2 * t);
  }
  if (progress > end - edge) {
    const t = (end - progress) / edge;
    return t * t * (3 - 2 * t);
  }
  return 1;
}

/** Normalized [0..1] progress within a chapter, gently slowed at center for readability. */
export function chapterLocalT(progress: number, start: number, end: number): number {
  const raw = Math.max(0, Math.min(1, (progress - start) / (end - start)));
  // Subtle S-curve pause near 0.5
  return raw + 0.14 * Math.sin((raw - 0.5) * Math.PI * 2) * 0.5;
}

/** Returns active chapter index [0..5] or -1 (Amber Core intro / finale). */
export function activeChapterIndex(progress: number): number {
  for (const ch of JOURNEY_CHAPTERS) {
    if (progress >= ch.start && progress < ch.end) return ch.index;
  }
  return -1;
}
