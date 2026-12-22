"use client";

import { useLayoutEffect, useRef } from "react";
import { MAX_QTY } from "@/config/products";

const ROW = 40; // px, matches h-10

/** Scroll-wheel number picker from 1 to MAX_QTY. Scroll, tap a number, or use the arrow keys. */
export function QtyWheel({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const set = (n: number) => {
    const next = Math.max(1, Math.min(MAX_QTY, n));
    if (next !== value) onChange(next);
  };
  // Move the wheel only when the value changed from outside the scroll, so it never fights a finger.
  useLayoutEffect(() => {
    const el = ref.current;
    if (el && Math.round(el.scrollTop / ROW) !== value - 1) el.scrollTop = (value - 1) * ROW;
  }, [value]);
  const keys: Record<string, number> = { ArrowUp: value + 1, ArrowDown: value - 1, PageUp: value + 10, PageDown: value - 10, Home: 1, End: MAX_QTY };
  return (
    <div className="relative h-30 w-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-10 h-10 rounded-lg bg-neutral-100 ring-1 ring-neutral-300" />
      <div
        ref={ref}
        role="spinbutton"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={1}
        aria-valuemax={MAX_QTY}
        aria-valuenow={value}
        onScroll={(e) => set(Math.round(e.currentTarget.scrollTop / ROW) + 1)}
        onKeyDown={(e) => {
          if (!(e.key in keys)) return;
          e.preventDefault();
          set(keys[e.key]);
        }}
        className="relative h-full snap-y snap-mandatory overflow-y-auto overscroll-contain rounded-lg py-10 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-brand [&::-webkit-scrollbar]:hidden"
      >
        {Array.from({ length: MAX_QTY }, (_, i) => i + 1).map((n) => (
          <div key={n} aria-hidden="true" onClick={() => set(n)} className={`flex h-10 cursor-pointer snap-center items-center justify-center ${n === value ? "text-lg font-extrabold text-ink" : "text-sm text-neutral-400"}`}>
            {n}
          </div>
        ))}
      </div>
    </div>
  );
}
