"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { cities, states } from "@/config/india";
import { inr, remaining } from "@/config/products";
import { useLang } from "./LanguageProvider";
import { useProducts } from "./ProductsProvider";

export type Line = { slug: string; qty: number };
type Status = "idle" | "sending" | "error" | "invalid";

const Req = () => <span className="text-brand" aria-hidden="true"> *</span>;
const field = "w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-ink focus:border-brand focus:outline-none";

// randomUUID only exists on secure pages (https or localhost), so keep a fallback.
const newKey = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;

/** The checkout form. Used inside the order dialog and on the /checkout page. */
export function OrderForm({ initialLines, onDone }: { initialLines: Line[]; onDone?: () => void }) {
  const { t } = useLang();
  const products = useProducts();
  const router = useRouter();
  // One key per form: a double click or retry returns the same order instead of a duplicate.
  const [idem] = useState(newKey);
  const [lines, setLines] = useState<Line[]>(initialLines.length ? initialLines : [{ slug: products[0]?.slug ?? "", qty: 1 }]);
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

  const update = (i: number, patch: Partial<Line>) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));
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

        <fieldset className="space-y-3 rounded-xl bg-neutral-50 p-4">
          <legend className="px-1 text-sm font-bold text-ink">{f.items}</legend>
          {lines.map((l, i) => {
        const p = products.find((x) => x.slug === l.slug);
        return (
          <div key={i} className="flex items-center gap-3">
            <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-white ring-1 ring-neutral-200">
              {p?.image && <Image src={p.image} alt="" fill sizes="56px" className="object-cover" />}
            </div>
            <div className="grid min-w-0 flex-1 grid-cols-[1fr_auto] items-end gap-2">
              <label className="col-span-2 min-w-0 text-sm font-semibold text-ink sm:col-span-1">
                {f.product}<Req />
                <select value={l.slug} onChange={(e) => update(i, { slug: e.target.value })} className={`${field} mt-1 font-normal`}>
                  {products.map((x) => (
                    <option key={x.slug} value={x.slug}>{x.name} — {inr(x.price)}</option>
                  ))}
                </select>
              </label>
              <label className="w-20 text-sm font-semibold text-ink">
                {f.qty}<Req />
                <input
                  type="number" min={1} max={50} required value={l.qty}
                  onChange={(e) => update(i, { qty: Math.max(1, Math.min(50, Number(e.target.value) || 1)) })}
                  className={`${field} mt-1 font-normal`}
                />
              </label>
              <p className="self-center text-right text-sm font-bold text-ink sm:col-start-2">{p ? inr(p.price * l.qty) : ""}</p>
            </div>
            {lines.length > 1 && (
              <button type="button" onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))} aria-label={f.remove} className="rounded-full p-2 text-neutral-500 hover:bg-white hover:text-brand">
                <X className="size-4" />
              </button>
            )}
          </div>
        );
      })}
      {lines.length < 10 && (
            <button type="button" onClick={() => setLines((ls) => [...ls, { slug: products[0]?.slug ?? "", qty: 1 }])} className="text-sm font-bold text-brand hover:underline">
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
  );
}
