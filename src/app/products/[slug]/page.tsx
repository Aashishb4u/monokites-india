import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/ProductDetail";
import { inr, products } from "@/config/products";

type Params = { slug: string };
const find = (slug: string) => products.find((p) => p.slug === slug);

export const dynamicParams = false;
export const generateStaticParams = () => products.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const p = find((await params).slug);
  if (!p) return {};
  return {
    title: p.name,
    description: `Book ${p.name} for ${inr(p.price)} — delivery included. Advance ${inr(p.advance)} on Instagram.`,
    alternates: { canonical: `/products/${p.slug}` },
  };
}

export default async function ProductPage({ params }: { params: Promise<Params> }) {
  const p = find((await params).slug);
  if (!p) notFound();
  return <ProductDetail product={p} />;
}
