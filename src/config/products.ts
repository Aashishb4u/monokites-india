export type Product = {
  slug: string;
  name: string;
  price: number;
  advance: number;
  /** Path under /public. Drop the supplied photo there and set it; a branded placeholder shows until then. */
  image?: string;
};

export const products: Product[] = [
  { slug: "monokite", name: "Monokite", price: 750, advance: 100 },
  { slug: "monokite-fighter", name: "Monokite Fighter", price: 750, advance: 100 },
  { slug: "monofield-gold-ultra", name: "Monofield Gold Ultra", price: 1000, advance: 150 },
  { slug: "monofill-gold", name: "Monofill Gold", price: 750, advance: 100 },
];

export const remaining = (p: Product) => p.price - p.advance;
export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
