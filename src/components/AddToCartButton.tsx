"use client";

import { useEffect, useState } from "react";
import { useLang } from "./LanguageProvider";
import { useCart } from "./OrderDialog";

/** Adds a product to the cart and briefly confirms. Colour is optional: a missing one is picked on the checkout form. */
export function AddToCartButton({ slug, qty = 1, color = "", disabled, className }: { slug: string; qty?: number; color?: string; disabled?: boolean; className: string }) {
  const { t } = useLang();
  const { add } = useCart();
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const id = setTimeout(() => setDone(false), 1500);
    return () => clearTimeout(id);
  }, [done]);
  return (
    <button type="button" disabled={disabled} onClick={() => { add(slug, qty, color); setDone(true); }} className={className}>
      <span aria-live="polite">{done ? t.products.added : t.products.addToCart}</span>
    </button>
  );
}
