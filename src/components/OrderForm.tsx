"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { cities, states } from "@/config/india";
import { inr, remaining } from "@/config/products";
import { useLang } from "./LanguageProvider";
import { useProducts } from "./ProductsProvider";
import { ColorPicker } from "./ColorPicker";
import { QtyWheel } from "./QtyWheel";

export type Line = { slug: string; qty: number; color: string };
type Status = "idle" | "sending" | "error" | "invalid";

const Req = () => <span className="text-brand" aria-hidden="true"> *</span>;
const field = "w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-ink focus:border-brand focus:outline-none";

// randomUUID only exists on secure pages (https or localhost), so keep a fallback.
const newKey = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;

/** The checkout form. Used inside the order dialog and on the /checkout page. */
export function OrderForm({ initialLines, onDone, onLinesChange }: { initialLines: Line[]; onDone?: () => void; onLinesChange?: (lines: Line[]) => void }) {
  const { t } = useLang();
  const products = useProducts();
  const router = useRouter();
  // One key per form: a double click or retry returns the same order instead of a duplicate.
  const [idem] = useState(newKey);
  const firstInStock = products.find((p) => p.inStock)?.slug;
  const [lines, setLines] = useState<Line[]>(initialLines.length || onLinesChange ? initialLines : firstInStock ? [{ slug: firstInStock, qty: 1, color: "" }] : []);
  const [status, setStatus] = useState<Status>("idle");
  const [loc, setLoc] = useState({ pin: "", state: "", city: "" });

  // Typing a PIN fills state and city for the customer. If the lookup fails they just pick them.
  const onPin = (pin: string) => {
    setLoc((l) => ({ ...l, pin }));
    if (pin.length !== 6) return;
    fetch(`https://api.postalpincode.in/pincode/${pin}`)
      .then((r) => r.json())
      .then((d: { PostOffice?: { State: string; District: string }[] }[]) => {
        const po = d[0]?.PostOffice?.[0];
        if (po && states.includes(po.State)) setLoc((l) => (l.pin === pin ? { ...l, state: po.State, city: po.District } : l));
      })
      .catch(() => {});
  };

  const change = (fn: (ls: Line[]) => Line[]) => { const next = fn(lines); setLines(next); onLinesChange?.(next); };
  const update = (i: number, patch: Partial<Line>) => change((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  const sum = lines.reduce(
    (a, l) => {
      const p = products.find((x) => x.slug === l.slug);
      if (!p) return a;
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
        body: JSON.stringify({ ...data, items: lines, idem }),
      });
      if (!res.ok) return setStatus(res.status === 400 ? "invalid" : "error");
      const { id } = (await res.json()) as { id?: string };
      if (!id) return setStatus("error");
      onDone?.();
      router.push(`/order/${id}`);
    } catch {
      setStatus("error");
    }
  }

  const f = t.form;
  const input = (name: string, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block text-sm font-semibold text-ink">
      {label}{extra.required && <Req />}
      <input name={name} className={`${field} mt-1 font-normal`} {...extra} />
    </label>
  );

  return (
      <form onSubmit={onSubmit} className="mt-3 space-y-4">
        <p className="text-sm text-neutral-600">{f.intro}</p>
        {/* Honeypot: hidden from people, filled by bots. */}
        <input name="hp_trap" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <fieldset className="min-w-0 space-y-3 rounded-xl bg-neutral-50 p-2 sm:p-4">
          <legend className="px-1 text-sm font-bold text-ink">{f.items}</legend>
          {lines.length === 0 && <p className="text-sm text-neutral-600">{f.cartEmpty}</p>}
          {lines.map((l, i) => {
        const p = products.find((x) => x.slug === l.slug);
        return (
          <div key={i} className="rounded-xl bg-white p-3 ring-1 ring-neutral-200">
            <div className="flex items-start gap-3">
              <label className="min-w-0 flex-1 text-sm font-semibold text-ink">
                {f.product}<Req />
                <select value={l.slug} onChange={(e) => update(i, { slug: e.target.value, color: "" })} className={`${field} mt-1 font-normal`}>
                  {products.map((x) => (
                    <option key={x.slug} value={x.slug} disabled={!x.inStock}>{x.name} — {x.inStock ? inr(x.price) : t.products.outOfStock}</option>
                  ))}
                </select>
              </label>
              {(lines.length > 1 || onLinesChange) && (
                <button type="button" onClick={() => change((ls) => ls.filter((_, j) => j !== i))} aria-label={f.remove} className="-mr-1 rounded-full p-2 text-neutral-500 hover:bg-neutral-100 hover:text-brand">
                  <X className="size-5" />
                </button>
              )}
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <div className="flex min-w-0 flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-4">
                <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-neutral-100 ring-1 ring-neutral-200">
                  {p?.image && <Image src={p.image} alt={p.name} fill sizes="80px" className="object-cover" />}
                </div>
                <p className="text-lg font-extrabold text-ink">{p ? inr(p.price * l.qty) : ""}</p>
              </div>
              <div className="shrink-0 text-center text-sm font-semibold text-ink">
                <span aria-hidden="true">{f.qty}<Req /></span>
                <div className="mt-1 font-normal"><QtyWheel value={l.qty} onChange={(qty) => update(i, { qty })} label={f.qty} /></div>
              </div>
            </div>
            {p && p.colors.length > 0 && (
              <div className="mt-3">
                <ColorPicker colors={p.colors} value={l.color} onChange={(color) => update(i, { color })} name={`color-${i}`} label={f.color} required />
              </div>
            )}
          </div>
        );
      })}
      {lines.length < 10 && firstInStock && (
            <button type="button" onClick={() => change((ls) => [...ls, { slug: firstInStock, qty: 1, color: "" }])} className="w-full rounded-full border-2 border-dashed border-brand px-4 py-2.5 text-sm font-bold text-brand transition-colors hover:bg-brand hover:text-white">
              {f.add}
            </button>
          )}
          <dl className="space-y-1 border-t border-neutral-200 pt-3 text-sm">
            <div className="flex justify-between"><dt>{f.total}</dt><dd className="font-extrabold text-brand">{inr(sum.total)}</dd></div>
            <div className="flex justify-between"><dt>{f.advance}</dt><dd className="font-bold">{inr(sum.advance)}</dd></div>
            <div className="flex justify-between"><dt>{f.rest}</dt><dd className="font-bold">{inr(sum.rest)}</dd></div>
          </dl>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          {input("name", f.name, { required: true, maxLength: 80, autoComplete: "name" })}
          {input("phone", f.phone, { required: true, type: "tel", inputMode: "numeric", pattern: "(\\+?91)?[6-9][0-9]{9}", maxLength: 14, autoComplete: "tel" })}
          <div className="sm:col-span-2">{input("email", f.email, { type: "email", maxLength: 120, autoComplete: "email" })}</div>
          <div className="sm:col-span-2">{input("address", f.address, { required: true, maxLength: 200, autoComplete: "street-address" })}</div>
          {input("pin", f.pin, { required: true, inputMode: "numeric", pattern: "[1-9][0-9]{5}", maxLength: 6, autoComplete: "postal-code", value: loc.pin, onChange: (e) => onPin(e.target.value.replace(/\D/g, "")) })}
          <label className="block text-sm font-semibold text-ink">
            {f.state}<Req />
            <select name="state" required value={loc.state} onChange={(e) => setLoc({ ...loc, state: e.target.value, city: "" })} className={`${field} mt-1 font-normal`}>
              <option value="">{f.pickState}</option>
              {states.map((x) => <option key={x}>{x}</option>)}
            </select>
          </label>
          <div className="sm:col-span-2">
            {input("city", f.city, { required: true, maxLength: 60, autoComplete: "address-level2", list: "city-list", placeholder: f.pickCity, value: loc.city, onChange: (e) => setLoc({ ...loc, city: e.target.value }) })}
            <datalist id="city-list">{(cities[loc.state] ?? []).map((c) => <option key={c} value={c} />)}</datalist>
          </div>
        </div>


        {(status === "error" || status === "invalid") && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-brand-dark">
            {status === "invalid" ? f.invalid : f.error}
          </p>
        )}
        <button type="submit" disabled={status === "sending" || lines.length === 0} className="w-full rounded-full bg-brand px-6 py-3.5 font-bold text-white transition-colors hover:bg-brand-dark disabled:opacity-60">
          {status === "sending" ? f.sending : f.submit}
        </button>
      </form>
  );
}
