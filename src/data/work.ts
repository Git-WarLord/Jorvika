export type WorkCategory = "Marketing" | "Software" | "Ads" | "Content";

export interface WorkItem {
  slug: string;
  index: string;
  title: string;
  client: string;
  year: string;
  liveUrl?: string;
  liveLabel?: string;
  categories: WorkCategory[];
  serviceLabel: string;
  summary: string;
  aspectRatio: "16/9" | "4/5" | "3/2" | "16/10";
  mediaType: "PHOTO" | "VIDEO";
  mediaLabel: string;
  featured: boolean;
  briefPlaceholder: string;
  systemPlaceholder: string;
  deliverablesPlaceholder: string[];
  galleryPlaceholders: Array<{
    ratio: "16/9" | "4/5" | "3/2";
    type: "PHOTO" | "VIDEO";
    label: string;
  }>;
}

/**
 * Real software development work supplied by Jorvika Studio:
 * - www.eusrealty.co.in
 * - www.eusinterior.in
 * - CRM for Lead Management
 *
 * Media slots remain clearly labelled placeholders until real project
 * screenshots, photography, and videos are supplied. Zero invented metrics,
 * testimonials, or awards.
 */
export const workItems: WorkItem[] = [
  {
    slug: "eus-realty",
    index: "01",
    title: "EUS Realty",
    client: "EUS Realty",
    year: "[YEAR]",
    liveUrl: "https://www.eusrealty.co.in",
    liveLabel: "www.eusrealty.co.in",
    categories: ["Software", "Marketing"],
    serviceLabel: "Software development · Web platform",
    summary:
      "Web platform built for EUS Realty — live at www.eusrealty.co.in. Screenshot slot reserved for supplied real captures.",
    aspectRatio: "16/9",
    mediaType: "PHOTO",
    mediaLabel: "[PLACEHOLDER — EUS REALTY SCREENSHOT / 16:9]",
    featured: true,
    briefPlaceholder:
      "[PLACEHOLDER — Add project scope, goals, and verified requirements supplied by the studio for EUS Realty.]",
    systemPlaceholder:
      "[PLACEHOLDER — Detail how the live site (www.eusrealty.co.in) structures listings, pages, and inquiry flows alongside marketing channels.]",
    deliverablesPlaceholder: [
      "Custom web development (www.eusrealty.co.in)",
      "[PLACEHOLDER — Additional deliverable]",
      "[PLACEHOLDER — Additional deliverable]",
    ],
    galleryPlaceholders: [
      {
        ratio: "3/2",
        type: "PHOTO",
        label: "[PLACEHOLDER — EUS REALTY DESKTOP / 3:2 PHOTO]",
      },
      {
        ratio: "4/5",
        type: "PHOTO",
        label: "[PLACEHOLDER — EUS REALTY MOBILE / 4:5 PHOTO]",
      },
      {
        ratio: "16/9",
        type: "VIDEO",
        label: "[PLACEHOLDER — EUS REALTY WALKTHROUGH / 16:9 VIDEO]",
      },
    ],
  },
  {
    slug: "eus-interior",
    index: "02",
    title: "EUS Interior",
    client: "EUS Interior",
    year: "[YEAR]",
    liveUrl: "https://www.eusinterior.in",
    liveLabel: "www.eusinterior.in",
    categories: ["Software", "Content"],
    serviceLabel: "Software development · Website",
    summary:
      "Website built for EUS Interior — live at www.eusinterior.in. Slot reserved for real project photography and screen captures.",
    aspectRatio: "4/5",
    mediaType: "PHOTO",
    mediaLabel: "[PLACEHOLDER — EUS INTERIOR SCREENSHOT / 4:5]",
    featured: true,
    briefPlaceholder:
      "[PLACEHOLDER — Add verified brief details and interior showcase requirements for EUS Interior.]",
    systemPlaceholder:
      "[PLACEHOLDER — Note how the website (www.eusinterior.in) presents visual work and routes inquiries.]",
    deliverablesPlaceholder: [
      "Custom website development (www.eusinterior.in)",
      "[PLACEHOLDER — Additional deliverable]",
    ],
    galleryPlaceholders: [
      {
        ratio: "4/5",
        type: "PHOTO",
        label: "[PLACEHOLDER — EUS INTERIOR MOBILE / 4:5 PHOTO]",
      },
      {
        ratio: "3/2",
        type: "PHOTO",
        label: "[PLACEHOLDER — EUS INTERIOR DESKTOP / 3:2 PHOTO]",
      },
    ],
  },
  {
    slug: "crm-lead-management",
    index: "03",
    title: "CRM for Lead Management",
    client: "[PLACEHOLDER_CLIENT]",
    year: "[YEAR]",
    categories: ["Software", "Marketing"],
    serviceLabel: "Software development · Custom CRM",
    summary:
      "Custom CRM software developed for lead management. UI capture slot ready for supplied real screens.",
    aspectRatio: "3/2",
    mediaType: "PHOTO",
    mediaLabel: "[PLACEHOLDER — CRM LEAD MANAGEMENT UI / 3:2]",
    featured: true,
    briefPlaceholder:
      "[PLACEHOLDER — Describe the lead-handling workflow, team roles, and operational requirements built into the CRM.]",
    systemPlaceholder:
      "[PLACEHOLDER — Explain how incoming leads move from marketing forms and campaigns into structured CRM follow-up stages.]",
    deliverablesPlaceholder: [
      "Custom CRM for lead management",
      "[PLACEHOLDER — Pipeline & workflow modules]",
      "[PLACEHOLDER — Integrations / reporting]",
    ],
    galleryPlaceholders: [
      {
        ratio: "16/9",
        type: "PHOTO",
        label: "[PLACEHOLDER — CRM DASHBOARD / 16:9 PHOTO]",
      },
      {
        ratio: "3/2",
        type: "PHOTO",
        label: "[PLACEHOLDER — CRM PIPELINE / 3:2 PHOTO]",
      },
    ],
  },
  {
    slug: "project-04",
    index: "04",
    title: "[PLACEHOLDER — Project 04 Title]",
    client: "[PLACEHOLDER_CLIENT]",
    year: "[YEAR]",
    categories: ["Marketing", "Ads"],
    serviceLabel: "Google Ads · Digital marketing",
    summary:
      "Wide editorial slot reserved for supplied search acquisition, landing pages, and video walkthrough.",
    aspectRatio: "16/10",
    mediaType: "VIDEO",
    mediaLabel: "[PLACEHOLDER — PROJECT 04 / 16:10 VIDEO]",
    featured: true,
    briefPlaceholder:
      "[PLACEHOLDER — Describe the real search campaign objective and landing-page context.]",
    systemPlaceholder:
      "[PLACEHOLDER — Note tracking setup, query alignment, and reporting cadence.]",
    deliverablesPlaceholder: [
      "[PLACEHOLDER — Deliverable 01]",
      "[PLACEHOLDER — Deliverable 02]",
    ],
    galleryPlaceholders: [
      {
        ratio: "16/9",
        type: "PHOTO",
        label: "[PLACEHOLDER — P04 LANDING / 16:9 PHOTO]",
      },
      {
        ratio: "3/2",
        type: "PHOTO",
        label: "[PLACEHOLDER — P04 SYSTEM / 3:2 PHOTO]",
      },
    ],
  },
  {
    slug: "project-05",
    index: "05",
    title: "[PLACEHOLDER — Project 05 Title]",
    client: "[PLACEHOLDER_CLIENT]",
    year: "[YEAR]",
    categories: ["Content"],
    serviceLabel: "Social media · Video & photo",
    summary:
      "Archive slot reserved for editorial social photography and colour-graded stills.",
    aspectRatio: "4/5",
    mediaType: "PHOTO",
    mediaLabel: "[PLACEHOLDER — PROJECT 05 / 4:5 PHOTO]",
    featured: false,
    briefPlaceholder:
      "[PLACEHOLDER — Add social handling scope and creative direction notes.]",
    systemPlaceholder:
      "[PLACEHOLDER — Describe publishing cadence and asset pipeline.]",
    deliverablesPlaceholder: [
      "[PLACEHOLDER — Deliverable 01]",
      "[PLACEHOLDER — Deliverable 02]",
    ],
    galleryPlaceholders: [
      {
        ratio: "4/5",
        type: "PHOTO",
        label: "[PLACEHOLDER — P05 SERIES / 4:5 PHOTO]",
      },
    ],
  },
  {
    slug: "project-06",
    index: "06",
    title: "[PLACEHOLDER — Project 06 Title]",
    client: "[PLACEHOLDER_CLIENT]",
    year: "[YEAR]",
    categories: ["Ads", "Content"],
    serviceLabel: "Meta Ads · Video & photo",
    summary:
      "Archive slot reserved for campaign cutdowns, colour-graded stills, and Meta creative tests.",
    aspectRatio: "16/9",
    mediaType: "VIDEO",
    mediaLabel: "[PLACEHOLDER — PROJECT 06 / 16:9 VIDEO]",
    featured: false,
    briefPlaceholder:
      "[PLACEHOLDER — Insert verified client context and campaign brief.]",
    systemPlaceholder:
      "[PLACEHOLDER — Note how edited video assets fed Meta Ads tests.]",
    deliverablesPlaceholder: [
      "[PLACEHOLDER — Deliverable 01]",
      "[PLACEHOLDER — Deliverable 02]",
    ],
    galleryPlaceholders: [
      {
        ratio: "16/9",
        type: "VIDEO",
        label: "[PLACEHOLDER — P06 FILM / 16:9 VIDEO]",
      },
    ],
  },
];

export const workCategories: Array<"All" | WorkCategory> = [
  "All",
  "Marketing",
  "Software",
  "Ads",
  "Content",
];
