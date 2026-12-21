import fs from "node:fs/promises";
import path from "node:path";
import { isAdmin } from "@/lib/auth";
import { RECEIPT_DIR } from "@/lib/db";

export const runtime = "nodejs";

const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

/** Receipts hold payment details, so only a logged-in admin may open them. */
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  if (!(await isAdmin())) return new Response("Forbidden", { status: 403 });
  const { name } = await params;
  const m = /^[a-f0-9-]{36}\.(jpg|png|webp)$/.exec(name);
  if (!m) return new Response("Not found", { status: 404 });
  try {
    const buf = await fs.readFile(path.join(RECEIPT_DIR, name));
    return new Response(buf, { headers: { "Content-Type": TYPES[m[1]], "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
