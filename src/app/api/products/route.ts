import { NextResponse } from "next/server";
import { getProducts } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public catalogue (name, price, advance, description, image path, colors: [{ name, hex }], empty = no colour choice, inStock) for the Telegram bot. Same data the website shows. */
export function GET() {
  return NextResponse.json({ products: getProducts().map((p) => ({ slug: p.slug, name: p.name, price: p.price, advance: p.advance, description: p.description, image: p.image ?? null, colors: p.colors, inStock: p.inStock })) });
}
