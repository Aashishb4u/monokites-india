"use client";

import { useActionState, useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus } from "lucide-react";
import { saveProductAction, deleteProductAction, type FormState } from "./actions";
import type { Product } from "@/config/products";

const field = "mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-ink focus:border-brand focus:outline-none";
const label = "block text-sm font-semibold text-ink";

export function ProductForm({ product, categories }: { product?: Product; categories: string[] }) {
  const isNew = !product;
  const [state, action, pending] = useActionState<FormState, FormData>(saveProductAction, {});
  // Each slot is a saved image (src) or a newly chosen file that uploads on Save.
  type Slot = { src: string; file?: File };
  const fromProduct = () => (product?.images ?? []).map((src) => ({ src }));
  const [slots, setSlots] = useState<Slot[]>(fromProduct);
  // After a save the product comes back with its final image paths: show those instead of the picked files.
  const savedKey = (product?.images ?? []).join("|");
  const [seen, setSeen] = useState(savedKey);
  if (seen !== savedKey) {
    setSeen(savedKey);
    setSlots(fromProduct());
  }
  const picker = useRef<HTMLInputElement>(null);
  const replacing = useRef<number | null>(null);
  const MAX = 4;

  const onPick = (files: FileList | null) => {
    const chosen = Array.from(files ?? []);
    const at = replacing.current;
    replacing.current = null;
    if (picker.current) picker.current.value = "";
    if (!chosen.length) return;
    setSlots((cur) => {
      const slot = (f: File): Slot => ({ src: URL.createObjectURL(f), file: f });
      if (at !== null) return cur.map((x, i) => (i === at ? slot(chosen[0]) : x));
      return [...cur, ...chosen.map(slot)].slice(0, MAX);
    });
  };
  const choose = (at: number | null) => {
    replacing.current = at;
    picker.current?.click();
  };
  const move = (i: number, d: number) =>
    setSlots((a) => {
      const b = [...a];
      [b[i], b[i + d]] = [b[i + d], b[i]];
      return b;
    });
  // New files travel in the same order as their "new" markers in `order`.
  const submit = (fd: FormData) => {
    fd.delete("files");
    slots.forEach((s) => {
      fd.append("order", s.file ? "new" : s.src);
      if (s.file) fd.append("files", s.file);
    });
    return action(fd);
  };

  return (
    <div>
      <form action={submit} className="grid gap-4 sm:grid-cols-2">
        <input type="hidden" name="mode" value={isNew ? "new" : "edit"} />
        <label className={label}>Name<input name="name" required maxLength={80} defaultValue={product?.name} className={field} /></label>
        <label className={label}>
          URL slug {!isNew && <span className="font-normal text-neutral-500">(fixed)</span>}
          <input name="slug" required maxLength={60} defaultValue={product?.slug} readOnly={!isNew} placeholder="monokite-gold" className={`${field} ${isNew ? "" : "bg-neutral-100"}`} />
        </label>
        <label className={label}>Price (₹)<input name="price" type="number" min={1} required defaultValue={product?.price} className={field} /></label>
        <label className={label}>Advance (₹)<input name="advance" type="number" min={0} required defaultValue={product?.advance} className={field} /></label>
        <label className={label}>
          Category
          <input name="category" list="categories" maxLength={40} defaultValue={product?.category} className={field} />
          <datalist id="categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
        </label>
        <label className="flex items-center gap-2 self-end pb-2 text-sm font-semibold text-ink">
          <input type="checkbox" name="active" defaultChecked={product?.active ?? true} className="size-4 accent-brand" /> Visible on website
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold text-ink sm:col-span-2">
          <input type="checkbox" name="outOfStock" defaultChecked={product?.inStock === false} className="size-4 accent-brand" /> Out of stock (shown on the website, but cannot be ordered)
        </label>
        <label className={`${label} sm:col-span-2`}>
          Colours <span className="font-normal text-neutral-500">· one per line as “Name #hex”, e.g. Red #dc2626 · leave empty if customers do not choose a colour</span>
          <textarea name="colors" rows={5} defaultValue={(product?.colors ?? []).map((c) => `${c.name} ${c.hex}`).join("\n")} className={`${field} font-mono text-sm`} />
        </label>
        <label className={`${label} sm:col-span-2`}>
          Details
          <textarea name="description" rows={4} maxLength={2000} defaultValue={product?.description} className={field} />
        </label>

        <div className="sm:col-span-2">
          <p className={label}>Images <span className="font-normal text-neutral-500">({slots.length}/{MAX}) · the first one is the main image · JPG, PNG or WebP, up to 5 MB each</span></p>
          <input ref={picker} type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={(e) => onPick(e.target.files)} />
          <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {slots.map((s, i) => (
              <li key={s.src} className="text-center">
                <div className="relative aspect-square overflow-hidden rounded-lg border border-neutral-200 bg-neutral-100">
                  {s.file ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={s.src} alt="" className="size-full object-cover" />
                  ) : (
                    <Image src={s.src} alt="" fill sizes="160px" className="object-cover" />
                  )}
                  {i === 0 && <span className="absolute left-1.5 top-1.5 rounded bg-ink px-1.5 py-0.5 text-xs font-bold text-white">Main</span>}
                  {s.file && <span className="absolute right-1.5 top-1.5 rounded bg-brand px-1.5 py-0.5 text-xs font-bold text-white">New</span>}
                </div>
                <div className="mt-1.5 flex flex-wrap justify-center gap-x-3 gap-y-1 text-sm font-semibold">
                  <button type="button" onClick={() => choose(i)} className="text-ink underline">Replace</button>
                  <button type="button" onClick={() => setSlots((a) => a.filter((_, n) => n !== i))} className="text-brand underline">Remove</button>
                </div>
                <div className="flex justify-center gap-2 text-sm">
                  <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move left" className="px-2 disabled:opacity-30">←</button>
                  <button type="button" disabled={i === slots.length - 1} onClick={() => move(i, 1)} aria-label="Move right" className="px-2 disabled:opacity-30">→</button>
                </div>
              </li>
            ))}
            {slots.length < MAX && (
              <li>
                <button type="button" onClick={() => choose(null)} className="flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-brand bg-red-50/40 text-sm font-bold text-brand hover:bg-red-50">
                  <ImagePlus className="size-6" aria-hidden="true" />
                  Add image
                </button>
              </li>
            )}
          </ul>
          <p className="mt-2 text-xs text-neutral-500">Changes to images apply when you press “Save changes”.</p>
        </div>

        <div className="flex items-center gap-4 sm:col-span-2">
          <button disabled={pending} className="rounded-full bg-brand px-6 py-2.5 font-bold text-white hover:bg-brand-dark disabled:opacity-60">
            {pending ? "Saving…" : isNew ? "Add product" : "Save changes"}
          </button>
          {state.error && <p role="alert" className="text-sm font-semibold text-red-600">{state.error}</p>}
          {state.ok && <p role="status" className="text-sm font-semibold text-green-700">{state.ok}</p>}
        </div>
      </form>
      {!isNew && (
        <form action={deleteProductAction} className="mt-3" onSubmit={(e) => { if (!confirm(`Delete ${product.name}? This cannot be undone.`)) e.preventDefault(); }}>
          <input type="hidden" name="slug" value={product.slug} />
          <button className="text-sm font-semibold text-red-600 hover:underline">Delete product</button>
        </form>
      )}
    </div>
  );
}
