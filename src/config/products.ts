/** Most of one product and colour in an order. */
export const MAX_QTY = 100;

export type Color = { name: string; hex: string };

export type Product = {
  slug: string;
  name: string;
  price: number;
  advance: number;
  category: string;
  description: string;
  /** Gallery photos, first one is the main image. Paths like /uploads/<id>.jpg (admin uploads) or /products/<file> (public). */
  images: string[];
  /** Main image, derived from images[0]. */
  image?: string;
  /** Colours the customer must choose from. Empty = no colour choice for this product. Edited in /admin. */
  colors: Color[];
  /** Hidden from the public site when false. */
  active: boolean;
  /** Still shown when false, but cannot be added to the cart or ordered. */
  inStock: boolean;
};

/** The 10 kite string colours. Seeded once onto every product, then edited from /admin like any other data. */
export const kiteStringColors: Color[] = [
  { name: "Green", hex: "#788b42" }, { name: "Brown", hex: "#705b4d" }, { name: "Orange", hex: "#f18a62" }, { name: "Grey", hex: "#85818a" },
  { name: "Silver", hex: "#b7b5ae" }, { name: "Cream", hex: "#d4c7a1" }, { name: "Beige", hex: "#b9a77f" }, { name: "Purple", hex: "#55445f" },
  { name: "Pink", hex: "#e98279" }, { name: "Dark Grey", hex: "#55515a" },
];

/** Case-insensitive lookup, returns the stored colour (canonical name) or undefined. */
export const findColor = (p: Pick<Product, "colors">, name: string | undefined) =>
  name ? p.colors.find((c) => c.name.toLowerCase() === name.trim().toLowerCase()) : undefined;

// Photos in public/products are named <slug>-1.jpeg .. <slug>-4.jpeg. Monofield Gold Ultra has no photo of its own yet, so it shows the Monofill Gold ones. Replace them in /admin.
const photos = (slug: string) => [1, 2, 3, 4].map((n) => `/products/${slug}-${n}.jpeg`);

/** First-run data. Copied into the database once, then edited from /admin. */
export const seedProducts: Omit<Product, "image">[] = [
  { slug: "monokite", name: "Monokite", price: 750, advance: 100, category: "Monokite", description: "", images: photos("monokite"), colors: kiteStringColors, active: true, inStock: true },
  { slug: "monokite-fighter", name: "Monokite Fighter", price: 750, advance: 100, category: "Monokite", description: "", images: photos("monokite-fighter"), colors: kiteStringColors, active: true, inStock: true },
  { slug: "monofield-gold-ultra", name: "Monofield Gold Ultra", price: 1000, advance: 150, category: "Monofield", description: "", images: photos("monofill-gold"), colors: kiteStringColors, active: true, inStock: true },
  { slug: "monofill-gold", name: "Monofill Gold", price: 750, advance: 100, category: "Monofill", description: "", images: photos("monofill-gold"), colors: kiteStringColors, active: true, inStock: true },
];

export const remaining = (p: Pick<Product, "price" | "advance">) => p.price - p.advance;
export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
