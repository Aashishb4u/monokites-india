import { inr, products, remaining } from "@/config/products";

export type OrderInput = {
  name: string; phone: string; email: string; house: string; landmark: string;
  street: string; city: string; district: string; pin: string;
  items: { slug: string; qty: number }[];
};

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Validates untrusted JSON. Returns null when invalid. */
export function parseOrder(body: unknown): OrderInput | null {
  if (typeof body !== "object" || body === null) return null;
  const b = body as Record<string, unknown>;
  const o = {
    name: str(b.name, 80), phone: str(b.phone, 15).replace(/[\s-]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, ""),
    email: str(b.email, 120), house: str(b.house, 80), landmark: str(b.landmark, 80),
    street: str(b.street, 120), city: str(b.city, 60), district: str(b.district, 60), pin: str(b.pin, 6),
  };
  const rawItems = Array.isArray(b.items) ? b.items.slice(0, 10) : [];
  const items = rawItems.map((i) => {
    const r = (i ?? {}) as Record<string, unknown>;
    return { slug: str(r.slug, 60), qty: Number(r.qty) };
  });
  const ok =
    o.name && o.house && o.street && o.city && o.district &&
    /^[6-9]\d{9}$/.test(o.phone) &&
    /^[1-9]\d{5}$/.test(o.pin) &&
    (!o.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.email)) &&
    items.length > 0 &&
    items.every((i) => products.some((p) => p.slug === i.slug) && Number.isInteger(i.qty) && i.qty >= 1 && i.qty <= 50);
  return ok ? { ...o, items } : null;
}

/** Plain-text order summary. Prices come from server config, never the client. */
export function formatOrder(o: OrderInput) {
  let total = 0, advance = 0;
  const lines = o.items.map((i) => {
    const p = products.find((x) => x.slug === i.slug)!;
    total += p.price * i.qty;
    advance += p.advance * i.qty;
    return `- ${p.name} x ${i.qty} = ${inr(p.price * i.qty)} (advance ${inr(p.advance * i.qty)}, remaining ${inr(remaining(p) * i.qty)})`;
  });
  const address = [o.house, o.landmark ? `Landmark: ${o.landmark}` : false, o.street, o.city, `Dist. ${o.district}`, `PIN ${o.pin}`].filter((x): x is string => x !== false).join(", ");
  const text = [
    "New Monokite India order request",
    "",
    `Name: ${o.name}`,
    `Mobile: ${o.phone}`,
    o.email ? `Email: ${o.email}` : false,
    `Address: ${address}`,
    "",
    "Items:",
    ...lines,
    "",
    `Total: ${inr(total)} | Advance due: ${inr(advance)} | Remaining after delivery: ${inr(total - advance)}`,
  ].filter((l): l is string => l !== false).join("\n");
  return { text, total, name: o.name };
}
