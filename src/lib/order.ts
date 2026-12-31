import { findColor, inr, MAX_QTY, remaining } from "@/config/products";
import type { Order } from "@/config/orders";
import { getProducts } from "@/lib/db";
import type { NewOrder } from "@/lib/db";

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Validates untrusted JSON. Returns null when invalid. */
export function parseOrder(body: unknown): (NewOrder & { idem: string }) | null {
  if (typeof body !== "object" || body === null) return null;
  const products = getProducts();
  const b = body as Record<string, unknown>;
  const o = {
    name: str(b.name, 80), phone: str(b.phone, 15).replace(/[\s-]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, ""),
    email: str(b.email, 120), house: str(b.address, 200), landmark: "", street: "",
    city: str(b.city, 60), district: "", state: str(b.state, 60), pin: str(b.pin, 6),
  };
  const idem = str(b.idem, 64);
  const rawItems = Array.isArray(b.items) ? b.items.slice(0, 10) : [];
  const items = rawItems.map((i) => {
    const r = (i ?? {}) as Record<string, unknown>;
    return { slug: str(r.slug, 60), qty: Number(r.qty), color: str(r.color, 40) };
  });
  const ok =
    o.name && o.house && o.city && o.state && /^[\w-]{16,64}$/.test(idem) &&
    /^[6-9]\d{9}$/.test(o.phone) &&
    /^[1-9]\d{5}$/.test(o.pin) &&
    (!o.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.email)) &&
    items.length > 0 &&
    items.every((i) => {
      const p = products.find((x) => x.slug === i.slug);
      // A product with colours needs one of its own colours. Without colours, any colour sent is ignored.
      return p?.inStock && Number.isInteger(i.qty) && i.qty >= 1 && i.qty <= MAX_QTY && (!p.colors.length || findColor(p, i.color));
    });
  return ok ? { ...o, items, idem } : null;
}

/** Plain-text summary for the admin notification. */
export function formatOrder(o: Order) {
  const lines = o.items.map((i) => `- ${i.name}${i.color ? ` (${i.color})` : ""} x ${i.qty} = ${inr(i.price * i.qty)} (advance ${inr(i.advance * i.qty)}, remaining ${inr(remaining(i) * i.qty)})`);
  const address = [o.house, o.landmark ? `Landmark: ${o.landmark}` : "", o.street, o.city, o.district ? `Dist. ${o.district}` : "", o.state, `PIN ${o.pin}`].filter(Boolean).join(", ");
  return [
    `Payment receipt received for order ${o.id}`,
    "",
    `Name: ${o.name}`,
    `Mobile: ${o.phone}`,
    o.email ? `Email: ${o.email}` : undefined,
    `Address: ${address}`,
    "",
    "Items:",
    ...lines,
    "",
    `Total: ${inr(o.total)} | Paid now (advance): ${inr(o.amountDue)} | Remaining after delivery: ${inr(o.total - o.amountDue)}`,
    o.txnId ? `UPI reference (typed by customer): ${o.txnId}` : undefined,
    o.ocrState === "done"
      ? `Read from receipt (unverified): amount ${o.receiptAmount === null ? "?" : inr(o.receiptAmount)}, ref ${o.receiptRef || "?"}, ${o.receiptPaidAt || "date ?"}, ${o.receiptStatus || "status ?"}`
      : "Receipt text could not be read. Check the image.",
    "",
    "Verify in /admin: approve or reject the payment.",
  ].filter((l): l is string => l !== undefined).join("\n");
}
