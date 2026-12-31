import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/ProductDetail";
import { inr } from "@/config/products";
import { getProduct } from "@/lib/db";
import { site } from "@/config/site";

type Params = { slug: string };
const find = getProduct;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const p = find((await params).slug);
  if (!p) return {};
  const description = p.description.trim().slice(0, 160) || `Book ${p.name} for ${inr(p.price)} — delivery included. Advance ${inr(p.advance)} on Instagram.`;
  const image = p.image ?? "/opengraph-image";
  return {
    title: p.name,
    description,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { type: "website", siteName: site.name, title: `${p.name} | ${site.name}`, description, url: `/products/${p.slug}`, images: [{ url: image, alt: p.name }], locale: "hi_IN" },
    twitter: { card: "summary_large_image", title: `${p.name} | ${site.name}`, description, images: [image] },
  };
}

export default async function ProductPage({ params }: { params: Promise<Params> }) {
  const p = find((await params).slug);
  if (!p) notFound();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    brand: { "@type": "Brand", name: "Monokite" },
    ...(p.category && { category: p.category }),
    ...(p.description && { description: p.description }),
    image: p.images.length ? p.images.map((i) => `${site.url}${i}`) : `${site.url}/opengraph-image`,
    url: `${site.url}/products/${p.slug}`,
    offers: { "@type": "Offer", priceCurrency: "INR", price: p.price, availability: `https://schema.org/${p.inStock ? "InStock" : "OutOfStock"}`, url: `${site.url}/products/${p.slug}` },
  };
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: site.url },
      { "@type": "ListItem", position: 2, name: "Products", item: `${site.url}/#products` },
      { "@type": "ListItem", position: 3, name: p.name, item: `${site.url}/products/${p.slug}` },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([jsonLd, breadcrumb]) }} />
      <ProductDetail product={p} />
    </>
  );
}
