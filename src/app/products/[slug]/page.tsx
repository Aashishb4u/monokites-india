import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/ProductDetail";
import { inr, products } from "@/config/products";
import { site } from "@/config/site";

type Params = { slug: string };
const find = (slug: string) => products.find((p) => p.slug === slug);

export const dynamicParams = false;
export const generateStaticParams = () => products.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const p = find((await params).slug);
  if (!p) return {};
  const description = `Book ${p.name} for ${inr(p.price)} — delivery included. Advance ${inr(p.advance)} on Instagram.`;
  const image = p.image ?? "/hero/hero-1.jpg";
  return {
    title: p.name,
    description,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { type: "website", siteName: site.name, title: `${p.name} | ${site.name}`, description, url: `/products/${p.slug}`, images: [{ url: image, alt: p.name }], locale: "en_IN" },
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
    image: `${site.url}${p.image ?? "/hero/hero-1.jpg"}`,
    url: `${site.url}/products/${p.slug}`,
    offers: { "@type": "Offer", priceCurrency: "INR", price: p.price, availability: "https://schema.org/InStock", url: `${site.url}/products/${p.slug}` },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ProductDetail product={p} />
    </>
  );
}
