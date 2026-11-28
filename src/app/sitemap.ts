import type { MetadataRoute } from "next";

function base(): string {
  const explicite = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicite) return explicite.replace(/\/+$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "https://garage-cpsmaroua.vercel.app";
}

export default function sitemap(): MetadataRoute.Sitemap {
  const url = base();
  const maintenant = new Date();
  return [
    {
      url: `${url}/`,
      lastModified: maintenant,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${url}/boutique`,
      lastModified: maintenant,
      changeFrequency: "daily",
      priority: 0.9,
    },
  ];
}
