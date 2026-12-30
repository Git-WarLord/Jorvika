/**
 * Single source of truth for studio identity, navigation, SEO, and
 * [PLACEHOLDER] details. Replace bracketed values once finalised.
 */

export const siteConfig = {
  name: "Jorvika Studio",
  shortName: "Jorvika",
  tagline: "Digital marketing and software, built as one system.",
  description:
    "Jorvika Studio pairs end-to-end digital marketing, paid acquisition, social handling, and photo/video production with custom software development.",
  url: "https://jorvika-studio.placeholder.example",
  contact: {
    email: "[PLACEHOLDER_EMAIL]",
    phone: "[PLACEHOLDER_PHONE]",
    city: "[PLACEHOLDER_CITY]",
    country: "[PLACEHOLDER_COUNTRY]",
    address: "[PLACEHOLDER_ADDRESS]",
    hours: "[PLACEHOLDER_HOURS]",
    responseTime: "[PLACEHOLDER_RESPONSE_WINDOW]",
  },
  studio: {
    founded: "[PLACEHOLDER_YEAR]",
    teamSize: "[PLACEHOLDER_TEAM_SIZE]",
    privacyPolicyUrl: "/contact#privacy",
  },
  socials: [
    { label: "Instagram", href: "#", placeholder: "[PLACEHOLDER_INSTAGRAM]" },
    { label: "LinkedIn", href: "#", placeholder: "[PLACEHOLDER_LINKEDIN]" },
    { label: "YouTube", href: "#", placeholder: "[PLACEHOLDER_YOUTUBE]" },
    { label: "X", href: "#", placeholder: "[PLACEHOLDER_X]" },
  ],
  nav: [
    { label: "Services", href: "/services" },
    { label: "Work", href: "/work" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
} as const;
