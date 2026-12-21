"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import { saveProductAction, deleteProductAction, type FormState } from "./actions";
import type { Product } from "@/config/products";

const field = "mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-ink focus:border-brand focus:outline-none";
const label = "block text-sm font-semibold text-ink";

export function ProductForm({ product, categories }: { product?: Product; categories: string[] }) {
  const isNew = !product;
  const [state, action, pending] = useActionState<FormState, FormData>(saveProductAction, {});
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const move = (i: number, d: number) =>
    setImages((a) => {
      const b = [...a];
      [b[i], b[i + d]] = [b[i + d], b[i]];
      return b;
    });

  return (
    <div>
      <form action={action} className="grid gap-4 sm:grid-cols-2">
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
        <label className={`${label} sm:col-span-2`}>
          Details
          <textarea name="description" rows={4} maxLength={2000} defaultValue={product?.description} className={field} />
        </label>

        <div className="sm:col-span-2">
          <p className={label}>Images <span className="font-normal text-neutral-500">(max 4, first is the main image)</span></p>
          {images.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-3">
              {images.map((src, i) => (
                <li key={src} className="w-28 text-center">
                  <Image src={src} alt="" width={112} height={112} className="aspect-square w-full rounded-lg border border-neutral-200 object-cover" />
                  <input type="hidden" name="images" value={src} />
                  <div className="mt-1 flex justify-between text-sm">
                    <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move left" className="px-2 disabled:opacity-30">←</button>
                    <button type="button" onClick={() => setImages((a) => a.filter((_, n) => n !== i))} className="font-semibold text-brand">Remove</button>
                    <button type="button" disabled={i === images.length - 1} onClick={() => move(i, 1)} aria-label="Move right" className="px-2 disabled:opacity-30">→</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <input name="files" type="file" accept="image/jpeg,image/png,image/webp" multiple className="mt-2 block text-sm" />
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
