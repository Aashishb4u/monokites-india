"use server";

import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { formatOrder } from "@/lib/order";
import { getOrder, RECEIPT_DIR, saveReceiptReading, submitReceipt, txnInUse } from "@/lib/db";
import { readReceipt } from "@/lib/receipt";
import { notifyAdmin } from "@/lib/notify";

export type ReceiptState = { error?: "image" | "tooBig" | "txn" | "generic" };

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

/** Background: read the screenshot, save what was found, then tell the admin. The result is only a hint. */
async function readAndNotify(id: string, file: string) {
  saveReceiptReading(id, file, await readReceipt(path.join(RECEIPT_DIR, file)));
  const saved = getOrder(id);
  if (saved) await notifyAdmin(`Payment receipt: ${saved.id} (₹${saved.amountDue})`, formatOrder(saved));
}

/** Moves the order to Awaiting Verification. It never marks the order paid: only the admin can. */
export async function submitReceiptAction(_: ReceiptState, fd: FormData): Promise<ReceiptState> {
  const id = String(fd.get("id") ?? "");
  const order = getOrder(id);
  if (!order || (order.status !== "pending_payment" && order.status !== "payment_rejected")) return { error: "generic" };

  const file = fd.get("receipt");
  if (!(file instanceof File) || file.size === 0 || !EXT[file.type]) return { error: "image" };
  if (file.size > 5 * 1024 * 1024) return { error: "tooBig" };
  const txn = String(fd.get("txn") ?? "").trim().slice(0, 40);
  if (txn && (!/^[\w.-]+$/.test(txn) || txnInUse(txn, id))) return { error: "txn" };

  const name = `${randomUUID()}.${EXT[file.type]}`;
  await fs.mkdir(RECEIPT_DIR, { recursive: true });
  await fs.writeFile(path.join(RECEIPT_DIR, name), Buffer.from(await file.arrayBuffer()));
  if (!submitReceipt(id, name, txn)) {
    await fs.rm(path.join(RECEIPT_DIR, name), { force: true });
    return { error: "generic" };
  }
  void readAndNotify(id, name);
  revalidatePath(`/order/${id}`);
  return {};
}
