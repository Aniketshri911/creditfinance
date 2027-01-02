import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.creditfinance.in";
  const routes = [
    "",
    "/cibil-score",
    "/credit-cards",
    "/loans",
    "/insurance",
    "/saving-accounts",
    "/investments",
    "/others",
    "/contact",
  ];

  return routes.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/cibil-score" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : route === "/cibil-score" ? 0.9 : 0.8,
  }));
}
