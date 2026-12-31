"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Minus, Plus, Truck } from "lucide-react";
import { inr, MAX_QTY, remaining, type Product } from "@/config/products";
import { useLang } from "./LanguageProvider";
import { useCart } from "./OrderDialog";
import { AddToCartButton } from "./AddToCartButton";
import { ProductImage } from "./ProductCard";
import { ColorPicker } from "./ColorPicker";

function Gallery({ product }: { product: Product }) {
  const imgs = product.images?.length ? product.images : product.image ? [product.image] : [];
  const [i, setI] = useState(0);
  const go = (d: number) => setI((i + d + imgs.length) % imgs.length);
  const arrow = "absolute top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-ink shadow hover:bg-white";
  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-neutral-100">
        <ProductImage product={product} sizes="(min-width:768px) 50vw, 100vw" src={imgs[i]} />
        {imgs.length > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous image" className={`${arrow} left-3`}><ChevronLeft className="size-5" /></button>
            <button type="button" onClick={() => go(1)} aria-label="Next image" className={`${arrow} right-3`}><ChevronRight className="size-5" /></button>
          </>
        )}
      </div>
      {imgs.length > 1 && (
        <ul className="mt-3 grid grid-cols-4 gap-3">
          {imgs.slice(0, 4).map((src, n) => (
            <li key={src}>
              <button type="button" onClick={() => setI(n)} aria-label={`Image ${n + 1}`} aria-current={n === i} className={`relative block aspect-square w-full overflow-hidden rounded-xl bg-neutral-100 ring-2 ${n === i ? "ring-brand" : "ring-transparent hover:ring-neutral-300"}`}>
                <Image src={src} alt="" fill sizes="120px" className="object-contain p-1" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ProductDetail({ product }: { product: Product }) {
  const { t } = useLang();
  const { add, open } = useCart();
  const [qty, setQty] = useState(1);
  const [color, setColor] = useState("");
  const needColor = product.colors.length > 0 && !color;
  const clamp = (n: number) => Math.max(1, Math.min(MAX_QTY, n || 1));
  const rows = [
    [t.products.price, inr(product.price * qty)],
    [t.products.advance, inr(product.advance * qty)],
    [t.products.remaining, inr(remaining(product) * qty)],
  ];
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-sm text-neutral-600">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link href="/" className="hover:text-brand">{t.nav.home}</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/#products" className="hover:text-brand">{t.nav.products}</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-semibold text-ink">{product.name}</li>
        </ol>
      </nav>
      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <Gallery product={product} />
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">
            <Truck className="size-3.5" aria-hidden="true" /> {t.products.delivery}
          </span>
          {product.category && <p className="mt-3 text-sm font-semibold uppercase tracking-wide text-neutral-500">{product.category}</p>}
          <h1 className="mt-1 text-3xl font-extrabold text-ink sm:text-4xl">{product.name}</h1>
          <p className="mt-2 text-4xl font-extrabold text-brand">{inr(product.price)}</p>
          {!product.inStock && <p className="mt-2 inline-block rounded-full bg-red-50 px-3 py-1 text-sm font-bold text-brand-dark">{t.products.outOfStock}</p>}
          <dl className="mt-6 divide-y divide-neutral-200 rounded-2xl border border-neutral-200">
            {rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 px-5 py-3.5">
                <dt className="text-neutral-600">{k}</dt>
                <dd className="font-bold text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          {product.colors.length > 0 && (
            <div className="mt-6">
              <ColorPicker colors={product.colors} value={color} onChange={setColor} name="color" label={t.form.color} required />
            </div>
          )}
          <div className="mt-6 flex items-center justify-between gap-4">
            <span className="font-semibold text-ink">{t.form.qty}</span>
            <div className="inline-flex items-center rounded-full border border-neutral-300">
              <button type="button" onClick={() => setQty(clamp(qty - 1))} aria-label="−" className="p-3 text-ink hover:text-brand"><Minus className="size-4" /></button>
              <input type="number" min={1} max={MAX_QTY} value={qty} onChange={(e) => setQty(clamp(Number(e.target.value)))} aria-label={t.form.qty} className="w-12 bg-transparent text-center font-bold text-ink [appearance:textfield] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none" />
              <button type="button" onClick={() => setQty(clamp(qty + 1))} aria-label="+" className="p-3 text-ink hover:text-brand"><Plus className="size-4" /></button>
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <AddToCartButton slug={product.slug} qty={qty} color={color} disabled={needColor} className="rounded-full border-2 border-brand px-6 py-3.5 font-bold text-brand transition-colors hover:bg-brand hover:text-white disabled:cursor-not-allowed disabled:opacity-50" />
            <button type="button" onClick={() => { add(product.slug, qty, color); open(); }} disabled={needColor || !product.inStock} className="rounded-full bg-brand px-6 py-3.5 font-bold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50">
              {t.products.purchase}
            </button>
          </div>
          {needColor && product.inStock && <p className="mt-2 text-center text-sm font-semibold text-brand">{t.form.pickColor}</p>}
          {product.description && <p className="mt-6 whitespace-pre-line text-neutral-700">{product.description}</p>}
          <div className="mt-8 rounded-2xl bg-neutral-50 p-5">
            <h2 className="font-bold text-ink">{t.products.bookingTitle}</h2>
            <p className="mt-1.5 text-neutral-700">{t.products.bookingText}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
