"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useLang } from "./LanguageProvider";
import { OrderForm, type Line } from "./OrderForm";
import { useProducts } from "./ProductsProvider";

const OrderContext = createContext<(slug?: string, qty?: number) => void>(() => {});
export const useOrder = () => useContext(OrderContext);

/** Popup checkout opened from "Purchase" buttons. The /checkout page shows the same form. */
export function OrderProvider({ children }: { children: React.ReactNode }) {
  const { t } = useLang();
  const products = useProducts();
  const ref = useRef<HTMLDialogElement>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [formKey, setFormKey] = useState(0);

  const open = useCallback((slug?: string, qty = 1) => {
    setLines([{ slug: slug ?? products[0]?.slug ?? "", qty }]);
    setFormKey((k) => k + 1);
    ref.current?.showModal();
  }, [products]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const onClick = (e: MouseEvent) => e.target === d && d.close(); // backdrop click
    d.addEventListener("click", onClick);
    return () => d.removeEventListener("click", onClick);
  }, []);

  return (
    <OrderContext.Provider value={open}>
      {children}
      <dialog ref={ref} aria-labelledby="order-title" className="m-auto w-[min(42rem,calc(100vw-1.5rem))] rounded-2xl p-0 backdrop:bg-black/60">
        <div className="max-h-[90vh] overflow-y-auto p-5 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <h2 id="order-title" className="text-xl font-extrabold text-ink sm:text-2xl">{t.form.title}</h2>
            <button type="button" onClick={() => ref.current?.close()} aria-label={t.form.close} className="rounded-full p-1.5 hover:bg-neutral-100">
              <X className="size-5" />
            </button>
          </div>
          <OrderForm key={formKey} initialLines={lines} onDone={() => ref.current?.close()} />
        </div>
      </dialog>
    </OrderContext.Provider>
  );
}
