import type { MetadataRoute } from "next";
import { products } from "@/config/products";
import { site } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: site.url, lastModified, changeFrequency: "weekly", priority: 1 },
    ...products.map((p) => ({ url: `${site.url}/products/${p.slug}`, lastModified, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
