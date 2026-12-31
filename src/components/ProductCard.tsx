"use client";

import Image from "next/image";
import Link from "next/link";
import { Truck } from "lucide-react";
import { inr, remaining, type Product } from "@/config/products";
import { useLang } from "./LanguageProvider";
import { AddToCartButton } from "./AddToCartButton";

export function ProductImage({ product, sizes, src = product.image }: { product: Product; sizes: string; src?: string }) {
  const { t } = useLang();
  if (src) {
    return <Image src={src} alt={product.name} fill sizes={sizes} className="object-contain p-4" />;
  }
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white p-6 ring-1 ring-inset ring-neutral-200">
      <Image src="/brand/logo.webp" alt="" width={1080} height={470} className="h-16 w-auto opacity-90" />
      <span className="text-xs font-medium text-neutral-500">{t.products.notFoundImage}</span>
    </div>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const { t } = useLang();
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition-shadow hover:shadow-lg" data-testid={`product-${product.slug}`}>
      <Link href={`/products/${product.slug}`} className="relative block aspect-square bg-neutral-100" aria-label={`${t.products.details}: ${product.name}`}>
        <ProductImage product={product} sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">
          <Truck className="size-3.5" aria-hidden="true" />
          {t.products.delivery}
        </span>
        {!product.inStock && <span className="absolute bottom-3 left-3 rounded-full bg-brand px-3 py-1 text-xs font-bold text-white">{t.products.outOfStock}</span>}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        {product.category && <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{product.category}</p>}
        <h3 className="text-lg font-bold text-ink">{product.name}</h3>
        <p className="mt-1 text-3xl font-extrabold text-brand" data-testid="price">{inr(product.price)}</p>
        {product.colors.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={t.form.color}>
            {product.colors.map((c) => (
              <li key={c.name} title={c.name} style={{ backgroundColor: c.hex }} className="size-5 rounded-full ring-1 ring-neutral-300"><span className="sr-only">{c.name}</span></li>
            ))}
          </ul>
        )}
        <dl className="mt-3 space-y-1.5 text-sm">
          <div className="flex justify-between gap-3 rounded-lg bg-neutral-50 px-3 py-2">
            <dt className="text-neutral-600">{t.products.advance}</dt>
            <dd className="font-bold text-ink" data-testid="advance">{inr(product.advance)}</dd>
          </div>
          <div className="flex justify-between gap-3 rounded-lg bg-neutral-50 px-3 py-2">
            <dt className="text-neutral-600">{t.products.remaining}</dt>
            <dd className="font-bold text-ink" data-testid="remaining">{inr(remaining(product))}</dd>
          </div>
        </dl>
        <div className="mt-5 flex flex-col gap-2.5">
          <Link href={`/products/${product.slug}`} className="rounded-full border-2 border-ink px-4 py-2.5 text-center text-sm font-bold text-ink transition-colors hover:bg-ink hover:text-white">
            {t.products.details}
          </Link>
          <AddToCartButton slug={product.slug} className="rounded-full bg-brand px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-dark" />
        </div>
      </div>
    </article>
  );
}
