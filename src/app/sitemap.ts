import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/db";
import { site } from "@/config/site";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: site.url, lastModified, changeFrequency: "weekly", priority: 1 },
    ...getProducts().map((p) => ({ url: `${site.url}/products/${p.slug}`, lastModified, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
