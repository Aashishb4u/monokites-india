"use client";

import { Check } from "lucide-react";
import type { Color } from "@/config/products";

/** Round colour swatches, one selectable. `required` uses native radio validation, so a form cannot be sent without a choice. */
export function ColorPicker({ colors, value, onChange, name, label, required }: {
  colors: Color[]; value: string; onChange: (name: string) => void; name: string; label: string; required?: boolean;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-semibold text-ink">
        {label}{required && <span className="text-brand" aria-hidden="true"> *</span>}
        {value && <span className="ml-1 font-normal text-neutral-600">: <b className="text-ink">{value}</b></span>}
      </legend>
      <div className="mt-2 grid grid-cols-5 gap-2 sm:flex sm:flex-wrap sm:gap-2.5">
        {colors.map((c) => {
          const on = c.name === value;
          return (
            <label key={c.name} title={c.name} className="relative block cursor-pointer">
              <input type="radio" name={name} value={c.name} checked={on} required={required} onChange={() => onChange(c.name)} className="peer sr-only" />
              <span
                style={{ backgroundColor: c.hex }}
                className={`mx-auto flex aspect-square w-full max-w-11 items-center justify-center rounded-full sm:size-8 ring-1 ring-neutral-300 transition peer-focus-visible:ring-2 peer-focus-visible:ring-ink ${on ? "ring-2 ring-offset-2 ring-brand" : "hover:ring-neutral-500"}`}
              >
                {on && <Check className="size-5 sm:size-4 text-white mix-blend-difference" aria-hidden="true" />}
              </span>
              <span className="sr-only">{c.name}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Small swatch + name for read-only display. */
export function ColorDot({ name, hex }: { name: string; hex?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span style={{ backgroundColor: hex }} className="inline-block size-3.5 rounded-full ring-1 ring-neutral-400" aria-hidden="true" />
      {name}
    </span>
  );
}
