import { findColor, MAX_QTY, type Product } from "@/config/products";

export type CheckoutItem = { slug: string; qty: number; color: string };

const MAX_ITEMS = 10;

type Params = Record<string, string | string[] | undefined>;
const all = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? [v] : []).flatMap((s) => s.split(","));

/**
 * Checkout link format, shared by the Telegram bot, the admin link maker and manual links:
 *   /checkout?product=monokite&color=Red&quantity=2&product=monofill-gold&quantity=1
 * (`product=a,b&color=Red,&quantity=2,1` works too). Only slugs, colour names and counts are read. Prices always come from the database.
 * Unknown, inactive or out of stock products are dropped, a bad quantity becomes 1, repeats of the same product and colour add up, counts are capped.
 * An unknown colour becomes "" (the customer picks it on the form). Colour names match the product's colours, ignoring case.
 */
export function parseCheckoutParams(params: Params, catalogue: Product[]): CheckoutItem[] {
  const slugs = all(params.product);
  const qtys = all(params.quantity);
  const colors = all(params.color);
  const out: CheckoutItem[] = [];
  slugs.forEach((raw, i) => {
    const slug = raw.trim().toLowerCase();
    const product = catalogue.find((p) => p.slug === slug);
    if (!product?.inStock) return;
    const color = findColor(product, colors[i])?.name ?? "";
    const n = /^\d{1,3}$/.test((qtys[i] ?? "").trim()) ? Number(qtys[i]) : 1;
    const qty = Math.min(MAX_QTY, Math.max(1, n));
    const seen = out.find((x) => x.slug === slug && x.color === color);
    if (seen) seen.qty = Math.min(MAX_QTY, seen.qty + qty);
    else out.push({ slug, qty, color });
  });
  return out.slice(0, MAX_ITEMS);
}

export function buildCheckoutUrl(base: string, items: CheckoutItem[]) {
  // `color` is sent for every item (empty when none) so it stays aligned with `product` and `quantity`.
  const q = items.flatMap((i) => [`product=${encodeURIComponent(i.slug)}`, `color=${encodeURIComponent(i.color)}`, `quantity=${i.qty}`]).join("&");
  return `${base.replace(/\/$/, "")}/checkout${q ? `?${q}` : ""}`;
}
