"use client";

import { useEffect, useRef } from "react";
import { completeOrderAction } from "./actions";

/** Order checkboxes anywhere on the page join this form with `form={BULK_FORM}`. */
export const BULK_FORM = "bulk-done";
const boxes = () => Array.from(document.querySelectorAll<HTMLInputElement>(`input[type="checkbox"][form="${BULK_FORM}"]`));

export function BulkDone() {
  const all = useRef<HTMLInputElement>(null);

  // Keep "Select all" in step when single orders are ticked or unticked.
  useEffect(() => {
    const sync = () => {
      const list = boxes();
      const n = list.filter((b) => b.checked).length;
      if (!all.current) return;
      all.current.checked = n > 0 && n === list.length;
      all.current.indeterminate = n > 0 && n < list.length;
    };
    document.addEventListener("change", sync);
    return () => document.removeEventListener("change", sync);
  }, []);

  return (
    <form id={BULK_FORM} action={completeOrderAction} className="mt-6 flex flex-wrap items-center justify-between gap-3">
      <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-ink">
        <input ref={all} type="checkbox" className="size-4" onChange={(e) => boxes().forEach((b) => { b.checked = e.target.checked; })} />
        Select all payment received
      </label>
      <button
        className="rounded-full bg-green-600 px-5 py-2 text-sm font-bold text-white hover:bg-green-700"
        onClick={(e) => {
          const n = boxes().filter((b) => b.checked).length;
          if (n === 0) alert("Select at least one order first.");
          if (n === 0 || !confirm(`Mark ${n} order${n === 1 ? "" : "s"} as completed?`)) e.preventDefault();
        }}
      >
        Done selected
      </button>
    </form>
  );
}
