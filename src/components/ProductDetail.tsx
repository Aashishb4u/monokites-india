"use client";

import Link from "next/link";
import { ArrowLeft, Truck } from "lucide-react";
import { inr, remaining, type Product } from "@/config/products";
import { useLang } from "./LanguageProvider";
import { useOrder } from "./OrderDialog";
import { BookButtons, ProductImage } from "./ProductCard";

export function ProductDetail({ product }: { product: Product }) {
  const { t } = useLang();
  const openOrder = useOrder();
  const rows = [
    [t.products.price, inr(product.price)],
    [t.products.advance, inr(product.advance)],
    [t.products.remaining, inr(remaining(product))],
  ];
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link href="/#products" className="inline-flex items-center gap-2 text-sm font-semibold text-ink hover:text-brand">
        <ArrowLeft className="size-4" aria-hidden="true" /> {t.products.back}
      </Link>
      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-neutral-100">
          <ProductImage product={product} sizes="(min-width:768px) 50vw, 100vw" />
        </div>
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">
            <Truck className="size-3.5" aria-hidden="true" /> {t.products.delivery}
          </span>
          <h1 className="mt-3 text-3xl font-extrabold text-ink sm:text-4xl">{product.name}</h1>
          <p className="mt-2 text-4xl font-extrabold text-brand">{inr(product.price)}</p>
          <dl className="mt-6 divide-y divide-neutral-200 rounded-2xl border border-neutral-200">
            {rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 px-5 py-3.5">
                <dt className="text-neutral-600">{k}</dt>
                <dd className="font-bold text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <button type="button" onClick={() => openOrder(product.slug)} className="mt-6 w-full rounded-full bg-brand px-6 py-3.5 font-bold text-white transition-colors hover:bg-brand-dark">
            {t.products.purchase}
          </button>
          <BookButtons className="mt-3" />
          <div className="mt-8 rounded-2xl bg-neutral-50 p-5">
            <h2 className="font-bold text-ink">{t.products.bookingTitle}</h2>
            <p className="mt-1.5 text-neutral-700">{t.products.bookingText}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
