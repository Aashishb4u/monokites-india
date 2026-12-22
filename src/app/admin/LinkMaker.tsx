"use client";

import { useState } from "react";
import { buildCheckoutUrl } from "@/lib/checkout";
import { MAX_QTY } from "@/config/products";

type P = { slug: string; name: string };

/** Pick products and quantities, copy a pre-filled checkout link to share. */
export function LinkMaker({ products, base }: { products: P[]; base: string }) {
  const [qty, setQty] = useState<Record<string, number>>({});
  const [copied, setCopied] = useState(false);
  const items = products.filter((p) => qty[p.slug] > 0).map((p) => ({ slug: p.slug, qty: qty[p.slug], color: "" }));
  const url = buildCheckoutUrl(base, items);
  return (
    <div className="max-w-xl space-y-4 rounded-2xl border border-neutral-200 bg-white p-5">
      <h2 className="font-bold text-ink">Checkout link</h2>
      <p className="text-sm text-neutral-600">Choose quantities. The customer opens the link with these products already in the checkout form. Prices are always taken from the database.</p>
      {products.map((p) => (
        <label key={p.slug} className="flex items-center justify-between gap-4 text-sm font-semibold text-ink">
          {p.name}
          <input type="number" min={0} max={MAX_QTY} value={qty[p.slug] ?? 0} onChange={(e) => { setCopied(false); setQty({ ...qty, [p.slug]: Math.max(0, Math.min(MAX_QTY, Number(e.target.value) || 0)) }); }} className="w-20 rounded-lg border border-neutral-300 px-3 py-2 font-normal" />
        </label>
      ))}
      <input readOnly value={url} onFocus={(e) => e.currentTarget.select()} className="w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3 py-2 text-sm" aria-label="Checkout link" />
      <button type="button" onClick={() => navigator.clipboard.writeText(url).then(() => setCopied(true))} className="rounded-full bg-brand px-6 py-2.5 font-bold text-white hover:bg-brand-dark">
        {copied ? "Copied" : "Copy link"}
      </button>
    </div>
  );
}
