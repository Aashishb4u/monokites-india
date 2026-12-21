"use client";

import Image from "next/image";
import Link from "next/link";
import { Truck } from "lucide-react";
import { inr, remaining, type Product } from "@/config/products";
import { site } from "@/config/site";
import { BrandIcon } from "./BrandIcon";
import { useLang } from "./LanguageProvider";
import { useOrder } from "./OrderDialog";

export function BookButtons({ className = "" }: { className?: string }) {
  const { t } = useLang();
  return (
    <div className={`flex flex-col gap-2.5 ${className}`}>
      <a
        href={site.instagramDm}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-dark"
      >
        <BrandIcon name="instagram" className="size-4" />
        {t.products.book}
      </a>
      {site.telegram && (
        <a
          href={site.telegram}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#26A5E4] px-4 py-2 text-sm font-bold text-[#1a8cc4] transition-colors hover:bg-[#26A5E4] hover:text-white"
        >
          <BrandIcon name="telegram" className="size-4" />
          {t.products.bookTelegram}
        </a>
      )}
    </div>
  );
}

export function ProductImage({ product, sizes }: { product: Product; sizes: string }) {
  const { t } = useLang();
  if (product.image) {
    return <Image src={product.image} alt={product.name} fill sizes={sizes} className="object-contain p-4" />;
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
  const openOrder = useOrder();
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition-shadow hover:shadow-lg" data-testid={`product-${product.slug}`}>
      <Link href={`/products/${product.slug}`} className="relative block aspect-square bg-neutral-100" aria-label={`${t.products.details}: ${product.name}`}>
        <ProductImage product={product} sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">
          <Truck className="size-3.5" aria-hidden="true" />
          {t.products.delivery}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-bold text-ink">{product.name}</h3>
        <p className="mt-1 text-3xl font-extrabold text-brand" data-testid="price">{inr(product.price)}</p>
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
          <button type="button" onClick={() => openOrder(product.slug)} className="rounded-full bg-brand px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-dark">
            {t.products.purchase}
          </button>
        </div>
      </div>
    </article>
  );
}
