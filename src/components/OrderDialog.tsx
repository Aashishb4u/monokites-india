"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useLang } from "./LanguageProvider";
import { OrderForm, type Line } from "./OrderForm";
import { useProducts } from "./ProductsProvider";
import { MAX_QTY } from "@/config/products";

const KEY = "mk-cart";
const MAX_LINES = 10;

type Cart = {
  lines: Line[];
  count: number;
  /** Add a product (same product + colour adds up). Does not open the cart. */
  add: (slug: string, qty?: number, color?: string) => void;
  /** Open the checkout dialog with the cart. */
  open: () => void;
};
const CartContext = createContext<Cart>({ lines: [], count: 0, add: () => {}, open: () => {} });
export const useCart = () => useContext(CartContext);

/** Cart kept in localStorage; checkout popup opened from the cart button. The /checkout page shows the same form. */
export function OrderProvider({ children }: { children: React.ReactNode }) {
  const { t } = useLang();
  const products = useProducts();
  const ref = useRef<HTMLDialogElement>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]") as Line[];
      if (Array.isArray(saved)) setLines(saved.filter((l) => products.some((p) => p.slug === l.slug && p.inStock)).slice(0, MAX_LINES));
    } catch {}
  }, [products]);

  const save = useCallback((next: Line[]) => {
    setLines(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  }, []);

  const add = useCallback((slug: string, qty = 1, color = "") => {
    const seen = lines.find((l) => l.slug === slug && l.color === color);
    if (seen) return save(lines.map((l) => (l === seen ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l)));
    if (lines.length < MAX_LINES) save([...lines, { slug, qty, color }]);
  }, [lines, save]);

  const open = useCallback(() => {
    setFormKey((k) => k + 1);
    ref.current?.showModal();
  }, []);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const onClick = (e: MouseEvent) => e.target === d && d.close(); // backdrop click
    d.addEventListener("click", onClick);
    return () => d.removeEventListener("click", onClick);
  }, []);

  const count = lines.reduce((a, l) => a + l.qty, 0);
  return (
    <CartContext.Provider value={{ lines, count, add, open }}>
      {children}
      <dialog ref={ref} aria-labelledby="order-title" className="m-auto w-[min(42rem,calc(100vw-1.5rem))] rounded-2xl p-0 backdrop:bg-black/60">
        <div className="max-h-[90vh] overflow-y-auto p-3 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <h2 id="order-title" className="text-xl font-extrabold text-ink sm:text-2xl">{t.form.title}</h2>
            <button type="button" onClick={() => ref.current?.close()} aria-label={t.form.close} className="rounded-full p-1.5 hover:bg-neutral-100">
              <X className="size-5" />
            </button>
          </div>
          <OrderForm key={formKey} initialLines={lines} onLinesChange={save} onDone={() => { save([]); ref.current?.close(); }} />
        </div>
      </dialog>
    </CartContext.Provider>
  );
}
