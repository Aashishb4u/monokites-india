import "server-only";
import path from "node:path";
import sharp from "sharp";
import { createWorker } from "tesseract.js";

export type Reading = { amount: number | null; ref: string; paidAt: string; status: string };

const MONTHS = "jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec";
const pad = (n: number | string) => String(n).padStart(2, "0");

/** Pure: pulls the fields we care about out of OCR text. Anything not found stays empty. */
export function parseReceiptText(text: string): Reading {
  const t = text.replace(/[|]/g, "I");
  const lines = t.split("\n").map((l) => l.trim()).filter(Boolean);

  // Amount: a rupee sign (often read as ₹, R, %, ¥ or &) in front of a number, else an "Amount" label.
  let amount: number | null = null;
  const sym = t.match(/(?:₹|Rs\.?|INR|(?<![A-Za-z])[%¥€&R])\s?(\d[\d,]*(?:\.\d{1,2})?)/i) ?? t.match(/amount[^\d\n]{0,20}(\d[\d,]*(?:\.\d{1,2})?)/i);
  if (sym) amount = Math.round(Number(sym[1].replace(/,/g, "")));
  if (amount !== null && !(amount > 0 && amount < 10_000_000)) amount = null;

  // Reference: a number after a UPI/UTR/reference label (same or next line). A bare 12-digit number is the fallback.
  let ref = "";
  for (let i = 0; i < lines.length && !ref; i++) {
    if (!/(upi|utr|ref(erence)?|rrn)/i.test(lines[i]) || /google transaction/i.test(lines[i])) continue;
    const m = (lines[i] + " " + (lines[i + 1] ?? "")).match(/\b(\d{12}|[A-Z0-9]{10,22})\b/g);
    if (m) ref = m.find((x) => /\d{8}/.test(x)) ?? "";
  }
  if (!ref) ref = t.match(/\b\d{12}\b/)?.[0] ?? "";

  // Date and time: "21 Dec 2026, 10:46am", "Dec 21, 2026 at 10:46 AM", "21/12/2026 10:46".
  let paidAt = "";
  const time = t.match(/\b(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap]\.?m\.?)?/i);
  const d1 = t.match(new RegExp(`\\b(\\d{1,2})\\s+(${MONTHS})[a-z]*\\.?,?\\s+(\\d{4})`, "i"));
  const d2 = t.match(new RegExp(`\\b(${MONTHS})[a-z]*\\.?\\s+(\\d{1,2}),?\\s+(\\d{4})`, "i"));
  const d3 = t.match(/\b(\d{1,2})[/-](\d{1,2})[/-](\d{4})\b/);
  const mon = (s: string) => pad(MONTHS.split("|").indexOf(s.slice(0, 3).toLowerCase()) + 1);
  const date = d1 ? `${d1[3]}-${mon(d1[2])}-${pad(d1[1])}` : d2 ? `${d2[3]}-${mon(d2[1])}-${pad(d2[2])}` : d3 ? `${d3[3]}-${pad(d3[2])}-${pad(d3[1])}` : "";
  if (date) {
    let h = time ? Number(time[1]) : 0;
    const ap = time?.[3]?.toLowerCase();
    if (ap?.startsWith("p") && h < 12) h += 12;
    if (ap?.startsWith("a") && h === 12) h = 0;
    paidAt = `${date} ${time ? `${pad(h)}:${time[2]}` : ""}`.trim();
  }

  const st = t.match(/\b(completed|successful|success|paid|failed|failure|pending|declined)\b/i)?.[1].toLowerCase();
  const status = !st ? "" : /fail|declin/.test(st) ? "Failed" : st === "pending" ? "Pending" : "Success";

  return { amount, ref, paidAt, status };
}

// OCR is CPU heavy: read one receipt at a time.
let queue: Promise<unknown> = Promise.resolve();

/** Reads a receipt image. Returns null when nothing could be read. Never decides payment. */
export function readReceipt(file: string): Promise<Reading | null> {
  const job = queue.then(async () => {
    try {
      let img = sharp(file).rotate().resize({ width: 1400, withoutEnlargement: false }).greyscale();
      // Dark-mode screenshots (white text on black) read badly. Flip them to dark text on white.
      if ((await img.clone().stats()).channels[0].mean < 110) img = img.negate();
      const png = await img.normalise().png().toBuffer();
      const worker = await createWorker("eng", 1, { langPath: path.join(process.cwd(), "node_modules/@tesseract.js-data/eng/4.0.0_best_int"), cacheMethod: "none" });
      try {
        // Sparse mode also finds the big amount number, which normal page mode skips.
        await worker.setParameters({ tessedit_pageseg_mode: "11" as never });
        const { data } = await worker.recognize(png);
        const r = parseReceiptText(data.text);
        return r.amount === null && !r.ref && !r.paidAt && !r.status ? null : r;
      } finally {
        await worker.terminate();
      }
    } catch (e) {
      console.error("Receipt reading failed:", e);
      return null;
    }
  });
  queue = job.catch(() => {});
  return job;
}

