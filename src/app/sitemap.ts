import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { workItems } from "@/data/work";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = ["", "/services", "/work", "/about", "/contact"].map(
    (route) => ({
      url: `${siteConfig.url}${route}`,
      lastModified: new Date("2026-12-30"),
      changeFrequency: "monthly" as const,
      priority: route === "" ? 1 : 0.8,
    })
  );

  const workRoutes = workItems.map((item) => ({
    url: `${siteConfig.url}/work/${item.slug}`,
    lastModified: new Date("2026-12-30"),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...workRoutes];
}
