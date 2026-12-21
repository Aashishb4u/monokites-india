"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { inr, products, remaining } from "@/config/products";
import { useLang } from "./LanguageProvider";

type Line = { slug: string; qty: number };
type Status = "idle" | "sending" | "done" | "error" | "invalid";

const OrderContext = createContext<(slug?: string) => void>(() => {});
export const useOrder = () => useContext(OrderContext);

const field = "w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-ink focus:border-brand focus:outline-none";

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const { t } = useLang();
  const ref = useRef<HTMLDialogElement>(null);
  const [lines, setLines] = useState<Line[]>([{ slug: products[0].slug, qty: 1 }]);
  const [status, setStatus] = useState<Status>("idle");
  const [formKey, setFormKey] = useState(0);

  const open = useCallback((slug?: string) => {
    setLines([{ slug: slug ?? products[0].slug, qty: 1 }]);
    setStatus("idle");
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

  const update = (i: number, patch: Partial<Line>) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  const sum = lines.reduce(
    (a, l) => {
      const p = products.find((x) => x.slug === l.slug)!;
      return { total: a.total + p.price * l.qty, advance: a.advance + p.advance * l.qty, rest: a.rest + remaining(p) * l.qty };
    },
    { total: 0, advance: 0, rest: 0 },
  );

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, items: lines }),
      });
      setStatus(res.ok ? "done" : res.status === 400 ? "invalid" : "error");
    } catch {
      setStatus("error");
    }
  }

  const f = t.form;
  const input = (name: string, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block text-sm font-semibold text-ink">
      {label}
      <input name={name} className={`${field} mt-1 font-normal`} {...extra} />
    </label>
  );

  return (
    <OrderContext.Provider value={open}>
      {children}
      <dialog ref={ref} aria-labelledby="order-title" className="m-auto w-[min(42rem,calc(100vw-1.5rem))] rounded-2xl p-0 backdrop:bg-black/60">
        <div className="max-h-[90vh] overflow-y-auto p-5 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <h2 id="order-title" className="text-xl font-extrabold text-ink sm:text-2xl">
              {status === "done" ? f.successTitle : f.title}
            </h2>
            <button type="button" onClick={() => ref.current?.close()} aria-label={f.close} className="rounded-full p-1.5 hover:bg-neutral-100">
              <X className="size-5" />
            </button>
          </div>

          {status === "done" ? (
            <div className="mt-4">
              <p className="text-neutral-700">{f.successText}</p>
              <button type="button" onClick={() => ref.current?.close()} className="mt-6 rounded-full bg-brand px-6 py-3 font-bold text-white hover:bg-brand-dark">
                {f.close}
              </button>
            </div>
          ) : (
            <form key={formKey} onSubmit={onSubmit} className="mt-3 space-y-4">
              <p className="text-sm text-neutral-600">{f.intro}</p>
              {/* Honeypot: hidden from people, filled by bots. */}
              <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
              <div className="grid gap-4 sm:grid-cols-2">
                {input("name", f.name, { required: true, maxLength: 80, autoComplete: "name" })}
                {input("phone", f.phone, { required: true, type: "tel", inputMode: "numeric", pattern: "(\\+?91)?[6-9][0-9]{9}", maxLength: 14, autoComplete: "tel" })}
                <div className="sm:col-span-2">{input("email", f.email, { type: "email", maxLength: 120, autoComplete: "email" })}</div>
                {input("house", f.house, { required: true, maxLength: 80 })}
                {input("landmark", f.landmark, { maxLength: 80 })}
                <div className="sm:col-span-2">{input("street", f.street, { required: true, maxLength: 120 })}</div>
                {input("city", f.city, { required: true, maxLength: 60 })}
                {input("district", f.district, { required: true, maxLength: 60 })}
                {input("pin", f.pin, { required: true, inputMode: "numeric", pattern: "[1-9][0-9]{5}", maxLength: 6, autoComplete: "postal-code" })}
              </div>

              <fieldset className="space-y-3 rounded-xl bg-neutral-50 p-4">
                <legend className="px-1 text-sm font-bold text-ink">{f.items}</legend>
                {lines.map((l, i) => (
                  <div key={i} className="flex items-end gap-2">
                    <label className="min-w-0 flex-1 text-sm font-semibold text-ink">
                      {f.product}
                      <select value={l.slug} onChange={(e) => update(i, { slug: e.target.value })} className={`${field} mt-1 font-normal`}>
                        {products.map((p) => (
                          <option key={p.slug} value={p.slug}>{p.name} — {inr(p.price)}</option>
                        ))}
                      </select>
                    </label>
                    <label className="w-20 text-sm font-semibold text-ink">
                      {f.qty}
                      <input
                        type="number" min={1} max={50} required value={l.qty}
                        onChange={(e) => update(i, { qty: Math.max(1, Math.min(50, Number(e.target.value) || 1)) })}
                        className={`${field} mt-1 font-normal`}
                      />
                    </label>
                    {lines.length > 1 && (
                      <button type="button" onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))} aria-label={f.remove} className="mb-1 rounded-full p-2 text-neutral-500 hover:bg-white hover:text-brand">
                        <X className="size-4" />
                      </button>
                    )}
                  </div>
                ))}
                {lines.length < 10 && (
                  <button type="button" onClick={() => setLines((ls) => [...ls, { slug: products[0].slug, qty: 1 }])} className="text-sm font-bold text-brand hover:underline">
                    {f.add}
                  </button>
                )}
                <dl className="space-y-1 border-t border-neutral-200 pt-3 text-sm">
                  <div className="flex justify-between"><dt>{f.total}</dt><dd className="font-extrabold text-brand">{inr(sum.total)}</dd></div>
                  <div className="flex justify-between"><dt>{f.advance}</dt><dd className="font-bold">{inr(sum.advance)}</dd></div>
                  <div className="flex justify-between"><dt>{f.rest}</dt><dd className="font-bold">{inr(sum.rest)}</dd></div>
                </dl>
              </fieldset>

              {(status === "error" || status === "invalid") && (
                <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-brand-dark">
                  {status === "invalid" ? f.invalid : f.error}
                </p>
              )}
              <button type="submit" disabled={status === "sending"} className="w-full rounded-full bg-brand px-6 py-3.5 font-bold text-white transition-colors hover:bg-brand-dark disabled:opacity-60">
                {status === "sending" ? f.sending : f.submit}
              </button>
            </form>
          )}
        </div>
      </dialog>
    </OrderContext.Provider>
  );
}
