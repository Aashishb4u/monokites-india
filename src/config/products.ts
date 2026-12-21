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
  /** Hidden from the public site when false. */
  active: boolean;
};

// Photos in public/products are named <slug>-1.jpeg .. <slug>-4.jpeg. Monofield Gold Ultra has no photo of its own yet, so it shows the Monofill Gold ones. Replace them in /admin.
const photos = (slug: string) => [1, 2, 3, 4].map((n) => `/products/${slug}-${n}.jpeg`);

/** First-run data. Copied into the database once, then edited from /admin. */
export const seedProducts: Omit<Product, "image">[] = [
  { slug: "monokite", name: "Monokite", price: 750, advance: 100, category: "Monokite", description: "", images: photos("monokite"), active: true },
  { slug: "monokite-fighter", name: "Monokite Fighter", price: 750, advance: 100, category: "Monokite", description: "", images: photos("monokite-fighter"), active: true },
  { slug: "monofield-gold-ultra", name: "Monofield Gold Ultra", price: 1000, advance: 150, category: "Monofield", description: "", images: photos("monofill-gold"), active: true },
  { slug: "monofill-gold", name: "Monofill Gold", price: 750, advance: 100, category: "Monofill", description: "", images: photos("monofill-gold"), active: true },
];

export const remaining = (p: Pick<Product, "price" | "advance">) => p.price - p.advance;
export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
