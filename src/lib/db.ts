import "server-only";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { randomBytes } from "node:crypto";
import { seedProducts, kiteStringColors, findColor, type Product } from "@/config/products";
import type { Order, OrderItem, OrderStatus } from "@/config/orders";

export const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
/** Payment receipts are private: only the admin route reads this folder. */
export const RECEIPT_DIR = path.join(DATA_DIR, "receipts");

// Bump when the schema below changes: dev hot reload keeps the old connection alive and would skip the new tables.
const SCHEMA_VERSION = 9;
const g = globalThis as unknown as { __monokiteDb?: { v: number; db: DatabaseSync } };

function open() {
  if (g.__monokiteDb?.v === SCHEMA_VERSION) return g.__monokiteDb.db;
  g.__monokiteDb?.db?.close(); // `?.` also covers the older cached shape (a bare connection)
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  fs.mkdirSync(RECEIPT_DIR, { recursive: true });
  const db = new DatabaseSync(path.join(DATA_DIR, "monokite.db"));
  db.exec(`PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS products (
      slug TEXT PRIMARY KEY, name TEXT NOT NULL, price INTEGER NOT NULL, advance INTEGER NOT NULL,
      category TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '',
      images TEXT NOT NULL DEFAULT '[]', sort INTEGER NOT NULL, active INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY, idem TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL,
      name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL DEFAULT '',
      house TEXT NOT NULL, landmark TEXT NOT NULL DEFAULT '', street TEXT NOT NULL, city TEXT NOT NULL,
      district TEXT NOT NULL, state TEXT NOT NULL, pin TEXT NOT NULL,
      items TEXT NOT NULL, total INTEGER NOT NULL, amount_due INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending_payment', txn_id TEXT NOT NULL DEFAULT '',
      receipt TEXT NOT NULL DEFAULT '', reject_reason TEXT NOT NULL DEFAULT ''
    );`);
  if (!(db.prepare("PRAGMA table_info(products)").all() as { name: string }[]).some((c) => c.name === "colors")) {
    db.exec("ALTER TABLE products ADD COLUMN colors TEXT NOT NULL DEFAULT '[]'");
  }
  if (!(db.prepare("PRAGMA table_info(products)").all() as { name: string }[]).some((c) => c.name === "in_stock")) {
    db.exec("ALTER TABLE products ADD COLUMN in_stock INTEGER NOT NULL DEFAULT 1");
  }
  const cols = (db.prepare("PRAGMA table_info(orders)").all() as { name: string }[]).map((c) => c.name);
  for (const [name, def] of [["ocr_state", "TEXT NOT NULL DEFAULT ''"], ["receipt_amount", "INTEGER"], ["receipt_ref", "TEXT NOT NULL DEFAULT ''"], ["receipt_paid_at", "TEXT NOT NULL DEFAULT ''"], ["receipt_status", "TEXT NOT NULL DEFAULT ''"], ["deleted_at", "TEXT NOT NULL DEFAULT ''"]]) {
    if (!cols.includes(name)) db.exec(`ALTER TABLE orders ADD COLUMN ${name} ${def}`);
  }
  if ((db.prepare("SELECT COUNT(*) AS c FROM products").get() as { c: number }).c === 0) {
    const ins = db.prepare("INSERT INTO products (slug,name,price,advance,category,description,images,colors,sort,active) VALUES (?,?,?,?,?,?,?,?,?,?)");
    seedProducts.forEach((p, i) => ins.run(p.slug, p.name, p.price, p.advance, p.category, p.description, JSON.stringify(p.images), JSON.stringify(p.colors), i, 1));
  }
  // One time: give products created before photos existed their local photos.
  if (!db.prepare("SELECT 1 FROM settings WHERE key = 'photos_seeded_2'").get()) {
    const upd = db.prepare("UPDATE products SET images = ? WHERE slug = ? AND images = '[]'");
    seedProducts.forEach((p) => p.images.length && upd.run(JSON.stringify(p.images), p.slug));
    db.prepare("INSERT INTO settings (key, value) VALUES ('photos_seeded_2', '1')").run();
  }
  // One time: every product gets the 10 kite string colours (replaces the earlier placeholder set). Later edits in /admin are never overwritten.
  if (!db.prepare("SELECT 1 FROM settings WHERE key = 'colors_seeded_3'").get()) {
    db.prepare("UPDATE products SET colors = ?").run(JSON.stringify(kiteStringColors));
    db.prepare("INSERT INTO settings (key, value) VALUES ('colors_seeded_3', '1')").run();
  }
  g.__monokiteDb = { v: SCHEMA_VERSION, db };
  return db;
}

type Row = { slug: string; name: string; price: number; advance: number; category: string; description: string; images: string; colors: string; active: number; in_stock: number };
const toProduct = (r: Row): Product => {
  const images = JSON.parse(r.images) as string[];
  return { slug: r.slug, name: r.name, price: r.price, advance: r.advance, category: r.category, description: r.description, images, image: images[0], colors: JSON.parse(r.colors) as Product["colors"], active: !!r.active, inStock: !!r.in_stock };
};

/** Public catalogue: active products only. */
export const getProducts = () =>
  (open().prepare("SELECT * FROM products WHERE active = 1 ORDER BY sort, rowid").all() as Row[]).map(toProduct);

export const getProduct = (slug: string) => {
  const r = open().prepare("SELECT * FROM products WHERE slug = ? AND active = 1").get(slug) as Row | undefined;
  return r && toProduct(r);
};

/** Admin view: includes hidden products. */
export const getAllProducts = () =>
  (open().prepare("SELECT * FROM products ORDER BY sort, rowid").all() as Row[]).map(toProduct);

export const hasProduct = (slug: string) => !!open().prepare("SELECT 1 FROM products WHERE slug = ?").get(slug);

export function saveProduct(p: Omit<Product, "image">, isNew: boolean) {
  const db = open();
  const imgs = JSON.stringify(p.images);
  const colors = JSON.stringify(p.colors);
  if (isNew) {
    const next = (db.prepare("SELECT COALESCE(MAX(sort), -1) + 1 AS n FROM products").get() as { n: number }).n;
    db.prepare("INSERT INTO products (slug,name,price,advance,category,description,images,colors,sort,active,in_stock) VALUES (?,?,?,?,?,?,?,?,?,?,?)")
      .run(p.slug, p.name, p.price, p.advance, p.category, p.description, imgs, colors, next, p.active ? 1 : 0, p.inStock ? 1 : 0);
  } else {
    db.prepare("UPDATE products SET name=?, price=?, advance=?, category=?, description=?, images=?, colors=?, active=?, in_stock=? WHERE slug=?")
      .run(p.name, p.price, p.advance, p.category, p.description, imgs, colors, p.active ? 1 : 0, p.inStock ? 1 : 0, p.slug);
  }
}

export const deleteProduct = (slug: string) => void open().prepare("DELETE FROM products WHERE slug = ?").run(slug);

// ---- settings (UPI QR etc.) ----
export const getSetting = (key: string) => (open().prepare("SELECT value FROM settings WHERE key = ?").get(key) as { value: string } | undefined)?.value ?? "";
export const setSetting = (key: string, value: string) =>
  void open().prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(key, value);

// ---- orders ----
type OrderRow = {
  id: string; created_at: string; name: string; phone: string; email: string; house: string; landmark: string; street: string;
  city: string; district: string; state: string; pin: string; items: string; total: number; amount_due: number;
  status: OrderStatus; txn_id: string; receipt: string; reject_reason: string;
  ocr_state: Order["ocrState"]; receipt_amount: number | null; receipt_ref: string; receipt_paid_at: string; receipt_status: string;
  deleted_at: string;
};
const toOrder = (r: OrderRow): Order => ({
  id: r.id, createdAt: r.created_at, name: r.name, phone: r.phone, email: r.email, house: r.house, landmark: r.landmark,
  street: r.street, city: r.city, district: r.district, state: r.state, pin: r.pin, items: JSON.parse(r.items) as OrderItem[],
  total: r.total, amountDue: r.amount_due, status: r.status, txnId: r.txn_id, receipt: r.receipt, rejectReason: r.reject_reason,
  ocrState: r.ocr_state, receiptAmount: r.receipt_amount, receiptRef: r.receipt_ref, receiptPaidAt: r.receipt_paid_at, receiptStatus: r.receipt_status,
  deletedAt: r.deleted_at,
});

export type NewOrder = Pick<Order, "name" | "phone" | "email" | "house" | "landmark" | "street" | "city" | "district" | "state" | "pin"> & {
  items: { slug: string; qty: number; color?: string }[];
};

const ID_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newOrderId = () => "MK-" + Array.from(randomBytes(8), (b) => ID_CHARS[b % 32]).join("");

export const getOrder = (id: string) => {
  const r = open().prepare("SELECT * FROM orders WHERE id = ?").get(id) as OrderRow | undefined;
  return r && toOrder(r);
};

/** Prices come from the catalogue here, never from the client. Same idem key returns the same order (double submit). */
export function createOrder(input: NewOrder, idem: string): Order {
  const db = open();
  const existing = db.prepare("SELECT * FROM orders WHERE idem = ?").get(idem) as OrderRow | undefined;
  if (existing) return toOrder(existing);
  const catalogue = getProducts();
  const items: OrderItem[] = input.items.map((i) => {
    const p = catalogue.find((x) => x.slug === i.slug)!;
    const c = findColor(p, i.color);
    return { slug: p.slug, name: p.name, price: p.price, advance: p.advance, qty: i.qty, ...(c && { color: c.name, colorHex: c.hex }) };
  });
  const total = items.reduce((a, i) => a + i.price * i.qty, 0);
  const amountDue = items.reduce((a, i) => a + i.advance * i.qty, 0);
  const id = newOrderId();
  db.prepare(`INSERT INTO orders (id, idem, created_at, name, phone, email, house, landmark, street, city, district, state, pin, items, total, amount_due)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .run(id, idem, new Date().toISOString(), input.name, input.phone, input.email, input.house, input.landmark, input.street, input.city, input.district, input.state, input.pin, JSON.stringify(items), total, amountDue);
  return getOrder(id)!;
}

export const listOrders = () => (open().prepare("SELECT * FROM orders ORDER BY created_at DESC").all() as OrderRow[]).map(toOrder);

/** True when another live order already used this UPI reference. */
export const txnInUse = (txn: string, exceptId: string) =>
  !!open().prepare("SELECT 1 FROM orders WHERE txn_id = ? AND id != ? AND status != 'payment_rejected'").get(txn, exceptId);

/** Only an unpaid or rejected order accepts a receipt. It then waits for the admin: never auto-paid. */
export function submitReceipt(id: string, receipt: string, txnId: string) {
  const r = open().prepare("UPDATE orders SET receipt=?, txn_id=?, status='awaiting_verification', reject_reason='', ocr_state='pending', receipt_amount=NULL, receipt_ref='', receipt_paid_at='', receipt_status='' WHERE id=? AND deleted_at='' AND status IN ('pending_payment','payment_rejected')").run(receipt, txnId, id);
  return Number(r.changes) === 1;
}

/** Admin decision, allowed only while the order awaits verification. */
export function decideOrder(id: string, approve: boolean, reason = "", verified?: { amount: number | null; ref: string }) {
  const db = open();
  // The admin may correct what the reader got wrong. These become the verified values.
  if (approve && verified) db.prepare("UPDATE orders SET receipt_amount=?, receipt_ref=? WHERE id=? AND deleted_at='' AND status='awaiting_verification'").run(verified.amount, verified.ref, id);
  const r = db.prepare("UPDATE orders SET status=?, reject_reason=? WHERE id=? AND deleted_at='' AND status='awaiting_verification'")
    .run(approve ? "payment_received" : "payment_rejected", approve ? "" : reason, id);
  return Number(r.changes) === 1;
}

/** Admin marks a paid order as done. */
export const completeOrder = (id: string) =>
  void open().prepare("UPDATE orders SET status='completed' WHERE id=? AND deleted_at='' AND status='payment_received'").run(id);

/** Soft delete: the row and its receipt stay, the order only moves to the admin's Deleted Orders list. */
export const deleteOrder = (id: string) =>
  void open().prepare("UPDATE orders SET deleted_at=? WHERE id=? AND deleted_at=''").run(new Date().toISOString(), id);

/** Stores what the reader found. Ignored if the customer has since uploaded a different receipt. */
export function saveReceiptReading(id: string, receipt: string, r: { amount: number | null; ref: string; paidAt: string; status: string } | null) {
  open().prepare("UPDATE orders SET ocr_state=?, receipt_amount=?, receipt_ref=?, receipt_paid_at=?, receipt_status=? WHERE id=? AND receipt=?")
    .run(r ? "done" : "failed", r?.amount ?? null, r?.ref ?? "", r?.paidAt ?? "", r?.status ?? "", id, receipt);
}
