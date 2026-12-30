export type ServiceIconName =
  | "ServiceMarketing"
  | "ServiceSocial"
  | "ServiceMetaAds"
  | "ServiceGoogleAds"
  | "ServiceSoftware"
  | "ServiceEditing";

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  summary: string;
  detailLead: string;
  detailBody: string;
  deliverables: string[];
  systemConnection: string;
  icon: ServiceIconName;
  mediaRatio: "4/5" | "3/2" | "16/9" | "4/3";
  mediaType: "PHOTO" | "VIDEO";
  mediaLabel: string;
  previewNote: string;
}

export const services: ServiceItem[] = [
  {
    id: "end-to-end-marketing",
    number: "01",
    title: "End-to-end digital marketing",
    shortTitle: "Digital marketing",
    summary:
      "Clear strategy, channel planning, conversion tracking, and steady iteration under one roof.",
    detailLead:
      "One coherent plan tying positioning, channels, pages, and measurement together.",
    detailBody:
      "Instead of splitting strategy, ads, content, and site changes across separate vendors, we run them as one accountable workflow. Every decision connects back to what people actually do on your site.",
    deliverables: [
      "Channel strategy and quarterly roadmap",
      "Funnel mapping and landing-page direction",
      "Server-side and analytics event planning",
      "Ongoing reporting with plain-English actions",
    ],
    systemConnection:
      "Sets the shared roadmap that aligns paid campaigns, organic content, and software releases.",
    icon: "ServiceMarketing",
    mediaRatio: "4/5",
    mediaType: "PHOTO",
    mediaLabel: "[PLACEHOLDER — SERVICE 01 / 4:5 PHOTO]",
    previewNote: "Strategy, measurement, and channel coordination.",
  },
  {
    id: "social-media",
    number: "02",
    title: "Social media handling",
    shortTitle: "Social media",
    summary:
      "Editorial calendars, publishing, community handling, and consistent visual direction.",
    detailLead:
      "Consistent presence that sounds like your company, not a generic content schedule.",
    detailBody:
      "We plan, write, schedule, and manage your accounts with a sharp eye for pacing and visual restraint. Creative shoots and edits feed the calendar directly so every post belongs to one recognizable identity.",
    deliverables: [
      "Monthly editorial plan and copywriting",
      "Account scheduling and format adaptation",
      "Comment and inbox moderation",
      "Platform-level review of reach and engagement",
    ],
    systemConnection:
      "Feeds real audience language and winning formats back into paid ads and landing pages.",
    icon: "ServiceSocial",
    mediaRatio: "3/2",
    mediaType: "VIDEO",
    mediaLabel: "[PLACEHOLDER — SERVICE 02 / 3:2 VIDEO]",
    previewNote: "Editorial planning, publishing, and community care.",
  },
  {
    id: "meta-ads",
    number: "03",
    title: "Meta Ads",
    shortTitle: "Meta Ads",
    summary:
      "Structured testing across Instagram and Facebook paired with clean creative and tracking.",
    detailLead:
      "Paid social built on disciplined testing, sharp creative, and clean conversion data.",
    detailBody:
      "We structure campaigns so budget moves toward what holds attention and converts. Because our editing and software work sit in the same studio, ad variations and tracking fixes happen without long handoffs.",
    deliverables: [
      "Campaign architecture and audience structuring",
      "Static and video ad testing briefs",
      "Pixel and Conversions API coordination",
      "Budget pacing, diagnostics, and iteration",
    ],
    systemConnection:
      "Relies on custom editing for fresh variations and software tracking for reliable attribution.",
    icon: "ServiceMetaAds",
    mediaRatio: "4/5",
    mediaType: "VIDEO",
    mediaLabel: "[PLACEHOLDER — SERVICE 03 / 4:5 VIDEO]",
    previewNote: "Structured Meta campaign testing and creative iteration.",
  },
  {
    id: "google-ads",
    number: "04",
    title: "Google Ads",
    shortTitle: "Google Ads",
    summary:
      "Search, Shopping, and YouTube campaigns shaped around high-intent queries and clean pages.",
    detailLead:
      "Meet people when they are already searching, then send them to pages built to answer clearly.",
    detailBody:
      "We tighten keyword structure, trim wasted spend with disciplined negatives, and align ad copy directly with landing-page structure. Clear event tracking keeps optimisation grounded in actual inquiries and orders.",
    deliverables: [
      "Search and Shopping account structure",
      "Keyword research and negative-list hygiene",
      "Ad copy testing aligned with landing pages",
      "Conversion setup and ongoing spend reviews",
    ],
    systemConnection:
      "Pairs directly with fast custom landing pages and clean form or checkout instrumentation.",
    icon: "ServiceGoogleAds",
    mediaRatio: "3/2",
    mediaType: "PHOTO",
    mediaLabel: "[PLACEHOLDER — SERVICE 04 / 3:2 PHOTO]",
    previewNote: "Intent-led search structure and clean landing alignment.",
  },
  {
    id: "software-development",
    number: "05",
    title: "Software development",
    shortTitle: "Software",
    summary:
      "Fast websites, web apps, internal tools, and integrations built to support growth.",
    detailLead:
      "Thoughtful front-end and full-stack software built for clarity, speed, and longevity.",
    detailBody:
      "From marketing sites and product interfaces to custom workflows, tracking endpoints, and API integrations, we engineer systems that stay maintainable and give marketing clean data to work from.",
    deliverables: [
      "Marketing websites and editorial storefronts",
      "Custom web applications and client portals",
      "CRM, analytics, and payment integrations",
      "Performance tuning, accessibility, and SEO foundations",
    ],
    systemConnection:
      "Forms the durable base: faster pages convert better, and clean APIs keep every channel honest.",
    icon: "ServiceSoftware",
    mediaRatio: "16/9",
    mediaType: "PHOTO",
    mediaLabel: "[PLACEHOLDER — SERVICE 05 / 16:9 PHOTO]",
    previewNote: "Web apps, sites, APIs, and dependable infrastructure.",
  },
  {
    id: "video-photo-editing",
    number: "06",
    title: "Video and photo editing",
    shortTitle: "Video & photo",
    summary:
      "Post-production, colour grading, sound polish, and campaign cutdowns for every channel.",
    detailLead:
      "Raw footage and photography shaped into crisp assets ready for web, social, and paid media.",
    detailBody:
      "Good visuals earn trust in the first second. We handle pacing, grading, retouching, motion titles, and aspect-ratio deliveries so one shoot covers your site hero, social feed, and ad variations cleanly.",
    deliverables: [
      "Short-form and long-form video editing",
      "Colour grading and clean audio finishing",
      "Photo retouching and tonal consistency",
      "Aspect-ratio exports for web, social, and ads",
    ],
    systemConnection:
      "Supplies coherent imagery to websites, organic social feeds, and paid acquisition tests.",
    icon: "ServiceEditing",
    mediaRatio: "4/3",
    mediaType: "VIDEO",
    mediaLabel: "[PLACEHOLDER — SERVICE 06 / 4:3 VIDEO]",
    previewNote: "Grading, cutdowns, and cohesive visual finishing.",
  },
];
