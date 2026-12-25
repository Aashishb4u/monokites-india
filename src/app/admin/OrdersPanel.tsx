import Link from "next/link";
import { inr } from "@/config/products";
import type { Order, OrderStatus } from "@/config/orders";
import { approveOrderAction, completeOrderAction, deleteOrderAction, rejectOrderAction } from "./actions";
import { ConfirmButton } from "./ConfirmButton";
import { BULK_FORM, BulkDone } from "./BulkDone";
import { ColorDot } from "@/components/ColorPicker";
import { CopyAddressButton, PhoneButtons } from "./PhoneButtons";

const LABEL: Record<OrderStatus, string> = {
  pending_payment: "Pending payment",
  awaiting_verification: "Awaiting verification",
  payment_received: "Payment received",
  payment_rejected: "Payment rejected",
  completed: "Completed",
};
const COLOR: Record<OrderStatus, string> = {
  pending_payment: "bg-amber-100 text-amber-800",
  awaiting_verification: "bg-blue-100 text-blue-800",
  payment_received: "bg-green-100 text-green-800",
  payment_rejected: "bg-red-100 text-red-800",
  completed: "bg-neutral-200 text-neutral-800",
};
const ORDER: OrderStatus[] = ["awaiting_verification", "pending_payment", "payment_rejected", "payment_received", "completed"];

const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });

type Sort = "priority" | "newest" | "oldest" | "az" | "za";
const byDate = (a: Order, b: Order) => b.createdAt.localeCompare(a.createdAt);
const byName = (a: Order, b: Order) => a.name.localeCompare(b.name, "en-IN", { sensitivity: "base" }) || byDate(a, b);
const SORTS: Record<Sort, { label: string; compare: (a: Order, b: Order) => number }> = {
  priority: { label: "Needs action first", compare: (a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || byDate(a, b) },
  newest: { label: "Newest first", compare: byDate },
  oldest: { label: "Oldest first", compare: (a, b) => byDate(b, a) },
  az: { label: "Name A–Z", compare: byName },
  za: { label: "Name Z–A", compare: (a, b) => byName(b, a) },
};

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link href={href} scroll={false} aria-current={active ? "true" : undefined} className={`rounded-full border px-3 py-1.5 text-xs font-bold ${active ? "border-ink bg-ink text-white" : "border-neutral-300 bg-white text-ink hover:bg-neutral-100"}`}>
      {children}
    </Link>
  );
}

/** Filter and sort live in the URL, so they survive reloads, auto-refresh and admin actions. Values are untrusted. */
function Filters({ orders, status, sort }: { orders: Order[]; status?: OrderStatus; sort: Sort }) {
  const href = (s: OrderStatus | undefined, by: Sort) => {
    const q = new URLSearchParams();
    if (s) q.set("status", s);
    if (by !== "priority") q.set("sort", by);
    return q.size ? `/admin?${q}` : "/admin";
  };
  return (
    <div className="mt-6 space-y-3">
      <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
        <Chip href={href(undefined, sort)} active={!status}>All ({orders.length})</Chip>
        {ORDER.map((s) => <Chip key={s} href={href(s, sort)} active={status === s}>{LABEL[s]} ({orders.filter((o) => o.status === s).length})</Chip>)}
      </nav>
      <nav aria-label="Sort orders" className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-neutral-500">Sort:</span>
        {(Object.keys(SORTS) as Sort[]).map((by) => <Chip key={by} href={href(status, by)} active={sort === by}>{SORTS[by].label}</Chip>)}
      </nav>
    </div>
  );
}

/** `orders` holds every order, so duplicate UPI references are also found on deleted ones. */
export function OrdersPanel({ orders, deleted = false, status: wantedStatus, sort: wantedSort }: { orders: Order[]; deleted?: boolean; status?: string; sort?: string }) {
  const shown = orders.filter((o) => !!o.deletedAt === deleted);
  if (shown.length === 0) return <p className="mt-6 text-neutral-600">{deleted ? "No deleted orders." : "No orders yet."}</p>;
  const status = ORDER.find((s) => s === wantedStatus);
  const sort = (Object.keys(SORTS) as Sort[]).find((s) => s === wantedSort) ?? "priority";
  const sorted = shown
    .filter((o) => !status || o.status === status)
    .sort(deleted ? (a, b) => b.deletedAt.localeCompare(a.deletedAt) : SORTS[sort].compare);
  return (
    <>
      {!deleted && <Filters orders={shown} status={status} sort={sort} />}
      {sorted.length === 0 && <p className="mt-6 text-neutral-600">No orders with this status.</p>}
      {!deleted && sorted.some((o) => o.status === "payment_received") && <BulkDone />}
      <div className="mt-6 space-y-3">
        {sorted.map((o) => (
          <details key={o.id} open={!deleted && o.status === "awaiting_verification"} className="rounded-2xl border border-neutral-200 bg-white p-5">
            <summary className="flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 font-bold text-ink">
              {!deleted && o.status === "payment_received" && <input type="checkbox" name="id" value={o.id} form={BULK_FORM} aria-label={`Select order ${o.id}`} className="size-4" />}
              {o.id}
              <span className={`rounded-full px-2.5 py-0.5 text-xs ${COLOR[o.status]}`}>{LABEL[o.status]}</span>
              <PhoneButtons phone={o.phone} />
              <span className="font-normal text-neutral-500">{o.name} · {inr(o.amountDue)} · {when(o.createdAt)}{deleted && ` · Deleted ${when(o.deletedAt)}`}</span>
              {!deleted && o.status === "payment_received" && (
                <form action={completeOrderAction} className="ml-auto">
                  <input type="hidden" name="id" value={o.id} />
                  <ConfirmButton message={`Mark ${o.id} as completed?`} className="rounded-full bg-green-600 px-5 py-2 text-sm font-bold text-white hover:bg-green-700">
                    Done
                  </ConfirmButton>
                </form>
              )}
            </summary>
            <div className="mt-4 grid gap-5 text-sm sm:grid-cols-2">
              <div className="space-y-1">
                <p className="font-bold text-ink">Customer</p>
                <p>{o.name}</p>
                <p className="flex flex-wrap items-center gap-2"><a href={`tel:${o.phone}`} className="text-brand">{o.phone}</a><PhoneButtons phone={o.phone} />{o.email && <span>{o.email}</span>}</p>
                {(() => { const address = [o.house, o.landmark, o.street, o.city, o.district, o.state, o.pin].filter(Boolean).join(", "); return <><p>{address}</p><CopyAddressButton address={address} /></>; })()}
              </div>
              <div className="space-y-1">
                <p className="font-bold text-ink">Order</p>
                {o.items.map((i, n) => <p key={n}>{i.name}{i.color && <> · <ColorDot name={i.color} hex={i.colorHex} /></>} × {i.qty} = {inr(i.price * i.qty)}</p>)}
                <p>Total {inr(o.total)} · <b>Payment to verify: {inr(o.amountDue)}</b> · Remaining on delivery {inr(o.total - o.amountDue)}</p>
                <p>UPI reference: <b>{o.txnId || "not given"}</b></p>
              </div>
            </div>
            {o.receipt && (
              <div className="mt-4 grid gap-4 sm:grid-cols-[auto_1fr]">
                <a href={`/admin/receipt/${o.receipt}`} target="_blank" rel="noopener noreferrer" className="block w-fit">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/admin/receipt/${o.receipt}`} alt="Payment receipt" className="max-h-72 rounded-lg border border-neutral-200" />
                </a>
                <Reading o={o} orders={orders} />
              </div>
            )}
            {o.status === "payment_rejected" && <p className="mt-3 text-sm text-red-700">Rejected: {o.rejectReason}</p>}
            {!deleted && o.status === "awaiting_verification" && (
              <div className="mt-4 space-y-3">
                <form key={`${o.id}-${o.ocrState}`} action={approveOrderAction} className="flex flex-wrap items-end gap-3">
                  <input type="hidden" name="id" value={o.id} />
                  <label className="text-xs font-semibold text-ink">Verified amount (₹)
                    <input name="amount" type="number" min={0} defaultValue={o.receiptAmount ?? ""} className="mt-1 block w-28 rounded-lg border border-neutral-300 px-3 py-2 text-sm font-normal" />
                  </label>
                  <label className="text-xs font-semibold text-ink">Verified reference
                    <input name="ref" maxLength={40} defaultValue={o.receiptRef || o.txnId} className="mt-1 block w-48 rounded-lg border border-neutral-300 px-3 py-2 text-sm font-normal" />
                  </label>
                  <ConfirmButton message={`Approve ${inr(o.amountDue)} for ${o.id}? The customer will see Payment Received.${o.receiptAmount !== null && o.receiptAmount !== o.amountDue ? `\n\nWarning: the receipt amount (${inr(o.receiptAmount)}) differs from the expected amount.` : ""}`} className="rounded-full bg-green-600 px-5 py-2.5 font-bold text-white hover:bg-green-700">
                    Approve payment
                  </ConfirmButton>
                </form>
                <form action={rejectOrderAction} className="flex flex-wrap items-end gap-2">
                  <input type="hidden" name="id" value={o.id} />
                  <input name="reason" required maxLength={300} placeholder="Reason shown to customer" className="w-64 rounded-lg border border-neutral-300 px-3 py-2" />
                  <button className="rounded-full bg-red-600 px-5 py-2.5 font-bold text-white hover:bg-red-700">Reject payment</button>
                </form>
              </div>
            )}
            {!deleted && (
              <form action={deleteOrderAction} className="mt-4 flex justify-end">
                <input type="hidden" name="id" value={o.id} />
                <ConfirmButton message={`Delete ${o.id}? It moves to Deleted Orders, and the customer can no longer open it.`} className="rounded-full border border-red-600 px-4 py-2 text-sm font-bold text-red-700 hover:bg-red-50">
                  Delete order
                </ConfirmButton>
              </form>
            )}
          </details>
        ))}
      </div>
    </>
  );
}

/** What the reader found in the screenshot, next to what the order expects. Hints only: the admin decides. */
function Reading({ o, orders }: { o: Order; orders: Order[] }) {
  if (o.ocrState === "pending") return <p className="text-sm text-neutral-600">Reading receipt…</p>;
  const ref = o.receiptRef;
  const dup = ref ? orders.find((x) => x.id !== o.id && x.status !== "payment_rejected" && (x.receiptRef === ref || x.txnId === ref)) : undefined;
  const warn: string[] = [];
  if (o.ocrState === "failed") warn.push("The receipt could not be read automatically. Check the image yourself.");
  else {
    if (o.receiptAmount === null) warn.push("Amount not found on the receipt.");
    else if (o.receiptAmount !== o.amountDue) warn.push(`Amount ${inr(o.receiptAmount)} differs from the expected ${inr(o.amountDue)}.`);
    if (o.receiptStatus && o.receiptStatus !== "Success") warn.push(`Receipt status is ${o.receiptStatus}.`);
    if (ref && o.txnId && ref !== o.txnId) warn.push(`Reference differs from the one the customer typed (${o.txnId}).`);
  }
  if (dup) warn.push(`This reference is also on order ${dup.id}.`);
  const row = (k: string, v: string) => <div className="flex justify-between gap-3"><dt className="text-neutral-600">{k}</dt><dd className="font-semibold text-ink">{v || "—"}</dd></div>;
  return (
    <div className="rounded-xl bg-neutral-50 p-4 text-sm">
      <p className="font-bold text-ink">{o.status === "payment_received" || o.status === "completed" ? "Verified details" : "Read from receipt"} <span className="font-normal text-neutral-500">{o.status === "payment_received" || o.status === "completed" ? "" : "(automatic, can be wrong)"}</span></p>
      <dl className="mt-2 space-y-1">
        {row("Amount paid", o.receiptAmount === null ? "" : inr(o.receiptAmount))}
        {row("Expected", inr(o.amountDue))}
        {row("UPI reference", ref)}
        {row("Date and time", o.receiptPaidAt)}
        {row("Status", o.receiptStatus)}
      </dl>
      {warn.length > 0 && <ul className="mt-3 list-disc space-y-1 pl-5 font-semibold text-red-700">{warn.map((w) => <li key={w}>{w}</li>)}</ul>}
    </div>
  );
}
