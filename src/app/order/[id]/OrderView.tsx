"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { CheckCircle2, Clock, Download, Upload, XCircle } from "lucide-react";
import { inr } from "@/config/products";
import type { Order } from "@/config/orders";
import { useLang } from "@/components/LanguageProvider";
import { ColorDot } from "@/components/ColorPicker";
import { submitReceiptAction, type ReceiptState } from "./actions";

type Props = { order: Omit<Order, "receipt"> & { receipt?: undefined }; qr: string; upiId: string; payee: string };

const badge = {
  pending_payment: "bg-amber-100 text-amber-800",
  awaiting_verification: "bg-blue-100 text-blue-800",
  payment_received: "bg-green-100 text-green-800",
  payment_rejected: "bg-red-100 text-red-800",
} as const;

/**
 * Phone photos are often several MB. Big uploads are slow on mobile data and can be refused by the server,
 * so a large image is redrawn at most 1600 px wide/high as JPEG (a few hundred KB, still readable). Falls back to the original.
 */
async function shrink(f: File): Promise<File> {
  const MAX = 1600;
  try {
    const img = await createImageBitmap(f);
    const scale = Math.min(1, MAX / Math.max(img.width, img.height));
    if (scale === 1 && f.size <= 800 * 1024) return f;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    img.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    return blob && blob.size < f.size ? new File([blob], f.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : f;
  } catch {
    return f;
  }
}

export function OrderView({ order, qr, upiId, payee }: Props) {
  const { t } = useLang();
  const p = t.pay;
  const router = useRouter();
  const [state, action, pending] = useActionState<ReceiptState, FormData>(submitReceiptAction, {});
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File>();
  const [preview, setPreview] = useState("");
  const [txn, setTxn] = useState("");
  const pick = async (raw?: File) => {
    const f = raw && (await shrink(raw));
    setFile(f);
    setPreview((old) => { if (old) URL.revokeObjectURL(old); return f ? URL.createObjectURL(f) : ""; });
  };
  const clear = () => { if (fileRef.current) fileRef.current.value = ""; pick(); };
  // React clears the form after every submit. Keep the chosen file in state so a failed attempt can be retried.
  const submit = (fd: FormData) => { if (file) fd.set("receipt", file); return action(fd); };
  // "completed" is admin bookkeeping: the customer keeps seeing Payment Received.
  const s = order.status === "completed" ? "payment_received" : order.status;
  const needsPayment = s === "pending_payment" || s === "payment_rejected";
  const label = { pending_payment: p.statusPending, awaiting_verification: p.statusAwaiting, payment_received: p.statusReceived, payment_rejected: p.statusRejected }[s];
  const err = { image: p.errImage, tooBig: p.errTooBig, txn: p.errTxn, generic: p.errGeneric }[state.error ?? "generic"];

  // Status tracking: while the admin verifies, quietly re-check.
  useEffect(() => {
    if (s !== "awaiting_verification") return;
    const id = setInterval(() => router.refresh(), 20_000);
    return () => clearInterval(id);
  }, [s, router]);

  const upiLink = upiId ? `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(payee || "Monokite India")}&am=${order.amountDue}&cu=INR&tn=${order.id}` : "";

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-neutral-600">{p.orderId}</p>
          <h1 className="text-2xl font-extrabold text-ink sm:text-3xl" data-testid="order-id">{order.id}</h1>
        </div>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold ${badge[s]}`} data-testid="order-status">
          {s === "payment_received" ? <CheckCircle2 className="size-4" /> : s === "payment_rejected" ? <XCircle className="size-4" /> : <Clock className="size-4" />}
          {label}
        </span>
      </div>
      <p className="mt-2 text-sm text-neutral-600">{p.saveLink}</p>

      {s === "payment_received" && <p className="mt-5 rounded-xl bg-green-50 p-4 font-semibold text-green-800">{p.received}</p>}
      {s === "awaiting_verification" && <p className="mt-5 rounded-xl bg-blue-50 p-4 font-semibold text-blue-800">{p.awaiting}</p>}
      {s === "payment_rejected" && (
        <div className="mt-5 rounded-xl bg-red-50 p-4 text-red-800">
          <p className="font-bold">{p.rejected}</p>
          {order.rejectReason && <p className="mt-1"><span className="font-semibold">{p.reason}:</span> {order.rejectReason}</p>}
          <p className="mt-1">{p.resubmit}</p>
        </div>
      )}

      <section className="mt-6 rounded-2xl border border-neutral-200 p-5">
        <h2 className="font-bold text-ink">{p.items}</h2>
        <ul className="mt-3 divide-y divide-neutral-100 text-sm">
          {order.items.map((i, n) => (
            <li key={n} className="flex justify-between gap-3 py-2">
              <span>{i.name}{i.color && <> · <ColorDot name={i.color} hex={i.colorHex} /></>} × {i.qty} <span className="text-neutral-500">({inr(i.price)} each)</span></span>
              <span className="font-semibold">{inr(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1.5 border-t border-neutral-200 pt-3 text-sm">
          <div className="flex justify-between"><dt>{p.delivery}</dt><dd className="font-semibold">{p.deliveryFree}</dd></div>
          <div className="flex justify-between"><dt>{p.total}</dt><dd className="font-bold">{inr(order.total)}</dd></div>
          <div className="flex justify-between text-base"><dt className="font-bold">{p.payNow}</dt><dd className="font-extrabold text-brand" data-testid="amount-due">{inr(order.amountDue)}</dd></div>
          <div className="flex justify-between"><dt>{p.rest}</dt><dd className="font-semibold">{inr(order.total - order.amountDue)}</dd></div>
        </dl>
        <p className="mt-4 text-sm text-neutral-600">{order.name} · {order.phone}<br />{[order.house, order.landmark, order.street, order.city, order.district, order.state, order.pin].filter(Boolean).join(", ")}</p>
        {order.txnId && <p className="mt-2 text-sm text-neutral-600">{p.txn.replace(/ \(.*\)$/, "")}: <span className="font-semibold">{order.txnId}</span></p>}
      </section>

      {needsPayment && (
        <>
          <section className="mt-6 rounded-2xl border border-neutral-200 p-5 text-center">
            <h2 className="font-bold text-ink">{p.scanTitle}</h2>
            {qr ? (
              <>
                <p className="mt-1 text-sm text-neutral-600">{p.scanText}</p>
                <p className="mt-1 text-3xl font-extrabold text-brand">{inr(order.amountDue)}</p>
                {/* unoptimized: recompressing a QR can make it harder to scan */}
                <Image src={qr} alt="UPI QR" width={848} height={1205} unoptimized className="mx-auto mt-3 h-auto w-full max-w-sm rounded-xl" />
                <a href={qr} download={`monokite-upi-qr.${qr.split(".").pop()}`} className="mt-3 inline-flex items-center gap-2 rounded-full border-2 border-ink px-5 py-2.5 text-sm font-bold text-ink hover:bg-ink hover:text-white">
                  <Download className="size-4" aria-hidden="true" /> {p.downloadQr}
                </a>
                {upiId && (
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-sm">
                    <span>{p.upiId}: <b>{upiId}</b></span>
                    <button type="button" onClick={() => navigator.clipboard.writeText(upiId).then(() => setCopied(true))} className="rounded-full border border-neutral-300 px-3 py-1 font-semibold hover:bg-neutral-50">
                      {copied ? "✓" : p.copy}
                    </button>
                  </div>
                )}
                {upiLink && <a href={upiLink} className="mt-4 inline-block rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-white sm:hidden">{p.payApp}</a>}
              </>
            ) : (
              <p className="mt-2 text-sm text-neutral-600">{p.noQr}</p>
            )}
          </section>

          <form action={submit} className="mt-6 space-y-4 rounded-2xl border border-neutral-200 p-5">
            <h2 className="font-bold text-ink">{p.uploadTitle}</h2>
            <input type="hidden" name="id" value={order.id} />
            <p className="text-sm text-neutral-600">{p.uploadHint}</p>
            {/* The real input stays in the form so its file is submitted. The buttons below drive it. */}
            <input ref={fileRef} name="receipt" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
            {preview ? (
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview} alt={p.receipt} className="mx-auto max-h-80 rounded-xl border border-neutral-200 object-contain" />
                <div className="mt-3 flex justify-center gap-3">
                  <button type="button" onClick={() => fileRef.current?.click()} className="rounded-full border-2 border-ink px-5 py-2 text-sm font-bold text-ink hover:bg-ink hover:text-white">{p.replace}</button>
                  <button type="button" onClick={clear} className="rounded-full border-2 border-red-300 px-5 py-2 text-sm font-bold text-red-700 hover:bg-red-50">{p.remove}</button>
                </div>
              </div>
            ) : (
              <button type="button" onClick={() => fileRef.current?.click()} className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-brand bg-red-50/40 px-4 py-8 font-bold text-brand hover:bg-red-50">
                <Upload className="size-7" aria-hidden="true" />
                {p.uploadBtn}
              </button>
            )}
            <label className="block text-sm font-semibold text-ink">
              {p.txn}
              <input name="txn" maxLength={40} defaultValue={txn} onChange={(e) => setTxn(e.target.value)} className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2.5 font-normal focus:border-brand focus:outline-none" />
            </label>
            {state.error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-brand-dark">{err}</p>}
            <button disabled={pending || !preview} className="w-full rounded-full bg-brand px-6 py-3.5 font-bold text-white hover:bg-brand-dark disabled:opacity-50">
              {pending ? p.submitting : p.submit}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
