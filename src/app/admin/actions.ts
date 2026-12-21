"use server";

import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkCredentials, endSession, isAdmin, loginBlocked, recordLoginFailure, startSession } from "@/lib/auth";
import { decideOrder, deleteProduct, getAllProducts, hasProduct, saveProduct, setSetting, UPLOAD_DIR } from "@/lib/db";

export type FormState = { error?: string; ok?: string };

const MAX_IMAGES = 4;
const MAX_BYTES = 5 * 1024 * 1024;
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const OWN_IMAGE = /^\/uploads\/[a-f0-9-]{36}\.(jpg|png|webp)$/;
const PUBLIC_IMAGE = /^\/products\/[\w.-]+$/;

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  if (await loginBlocked()) return { error: "Too many attempts. Try again in 15 minutes." };
  if (!checkCredentials(String(fd.get("email") ?? ""), String(fd.get("password") ?? ""))) {
    await recordLoginFailure();
    return { error: "Wrong email or password." };
  }
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin");
}

const int = (v: FormDataEntryValue | null) => (typeof v === "string" && /^\d+$/.test(v.trim()) ? Number(v) : NaN);
const text = (v: FormDataEntryValue | null, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function saveProductAction(_: FormState, fd: FormData): Promise<FormState> {
  if (!(await isAdmin())) return { error: "Not logged in." };
  const isNew = fd.get("mode") === "new";
  const name = text(fd.get("name"), 80);
  const slug = isNew ? text(fd.get("slug"), 60).toLowerCase() : text(fd.get("slug"), 60);
  const price = int(fd.get("price"));
  const advance = int(fd.get("advance"));
  if (!name) return { error: "Name is required." };
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return { error: "Slug: lowercase letters, numbers and hyphens only." };
  if (!(price >= 1 && price <= 1_000_000)) return { error: "Price must be a whole number of rupees." };
  if (!(advance >= 0 && advance <= price)) return { error: "Advance must be between 0 and the price." };
  if (isNew ? hasProduct(slug) : !hasProduct(slug)) return { error: isNew ? "That slug already exists." : "Product not found." };

  const kept = fd.getAll("images").map(String).filter((i) => OWN_IMAGE.test(i) || PUBLIC_IMAGE.test(i));
  const images = [...new Set(kept)];
  for (const f of fd.getAll("files")) {
    if (!(f instanceof File) || f.size === 0) continue;
    const ext = EXT[f.type];
    if (!ext) return { error: "Images must be JPG, PNG or WebP." };
    if (f.size > MAX_BYTES) return { error: "Each image must be under 5 MB." };
    if (images.length >= MAX_IMAGES) return { error: `At most ${MAX_IMAGES} images per product.` };
    const file = `${randomUUID()}.${ext}`;
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    await fs.writeFile(path.join(UPLOAD_DIR, file), Buffer.from(await f.arrayBuffer()));
    images.push(`/uploads/${file}`);
  }
  if (images.length > MAX_IMAGES) return { error: `At most ${MAX_IMAGES} images per product.` };

  saveProduct({ slug, name, price, advance, category: text(fd.get("category"), 40), description: text(fd.get("description"), 2000), images, active: fd.get("active") === "on" }, isNew);
  revalidatePath("/", "layout");
  return { ok: isNew ? "Product added." : "Saved." };
}

export async function deleteProductAction(fd: FormData) {
  if (!(await isAdmin())) return;
  const slug = text(fd.get("slug"), 60);
  if (getAllProducts().length > 1) deleteProduct(slug);
  revalidatePath("/", "layout");
}

export async function approveOrderAction(fd: FormData) {
  if (!(await isAdmin())) return;
  const id = text(fd.get("id"), 20);
  const amount = int(fd.get("amount"));
  const ref = text(fd.get("ref"), 40);
  decideOrder(id, true, "", { amount: Number.isNaN(amount) ? null : amount, ref });
  revalidatePath("/admin");
  revalidatePath(`/order/${id}`);
}

export async function rejectOrderAction(fd: FormData) {
  if (!(await isAdmin())) return;
  const id = text(fd.get("id"), 20);
  const reason = text(fd.get("reason"), 300);
  if (!reason) return;
  decideOrder(id, false, reason);
  revalidatePath("/admin");
  revalidatePath(`/order/${id}`);
}

export async function saveSettingsAction(_: FormState, fd: FormData): Promise<FormState> {
  if (!(await isAdmin())) return { error: "Not logged in." };
  const upiId = text(fd.get("upiId"), 80);
  if (upiId && !/^[\w.-]{2,}@[\w.-]{2,}$/.test(upiId)) return { error: "UPI ID looks wrong. Example: name@bank" };
  const qr = fd.get("qr");
  if (qr instanceof File && qr.size > 0) {
    const ext = EXT[qr.type];
    if (!ext) return { error: "QR must be a JPG, PNG or WebP image." };
    if (qr.size > MAX_BYTES) return { error: "QR image must be under 5 MB." };
    const file = `${randomUUID()}.${ext}`;
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    await fs.writeFile(path.join(UPLOAD_DIR, file), Buffer.from(await qr.arrayBuffer()));
    setSetting("upi_qr", `/uploads/${file}`);
  }
  setSetting("upi_id", upiId);
  setSetting("upi_name", text(fd.get("upiName"), 60));
  revalidatePath("/admin");
  return { ok: "Saved." };
}
