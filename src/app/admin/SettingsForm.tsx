"use client";

import { useActionState } from "react";
import Image from "next/image";
import { saveSettingsAction, type FormState } from "./actions";

const field = "mt-1 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-ink focus:border-brand focus:outline-none";

export function SettingsForm({ qr, upiId, upiName }: { qr: string; upiId: string; upiName: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveSettingsAction, {});
  return (
    <form action={action} className="grid max-w-xl gap-4 rounded-2xl border border-neutral-200 bg-white p-5">
      <h2 className="font-bold text-ink">UPI payment</h2>
      <div>
        <p className="text-sm font-semibold text-ink">UPI QR code</p>
        {qr ? <Image src={qr} alt="Current UPI QR" width={160} height={160} className="mt-2 size-40 rounded-lg border border-neutral-200 object-contain" /> : <p className="mt-1 text-sm text-red-600">No QR set.</p>}
        <input name="qr" type="file" accept="image/jpeg,image/png,image/webp" className="mt-2 block text-sm" />
      </div>
      <label className="text-sm font-semibold text-ink">UPI ID <span className="font-normal text-neutral-500">(optional, enables the “Pay with UPI app” button on phones)</span>
        <input name="upiId" defaultValue={upiId} placeholder="name@bank" className={field} />
      </label>
      <label className="text-sm font-semibold text-ink">Payee name <span className="font-normal text-neutral-500">(optional)</span>
        <input name="upiName" defaultValue={upiName} maxLength={60} className={field} />
      </label>
      <div className="flex items-center gap-4">
        <button disabled={pending} className="rounded-full bg-brand px-6 py-2.5 font-bold text-white hover:bg-brand-dark disabled:opacity-60">{pending ? "Saving…" : "Save"}</button>
        {state.error && <p role="alert" className="text-sm font-semibold text-red-600">{state.error}</p>}
        {state.ok && <p role="status" className="text-sm font-semibold text-green-700">{state.ok}</p>}
      </div>
    </form>
  );
}
