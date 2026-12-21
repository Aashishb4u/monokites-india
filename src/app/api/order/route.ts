import { NextResponse } from "next/server";
import { createOrder } from "@/lib/db";
import { parseOrder } from "@/lib/order";

export const runtime = "nodejs";

// shortcut: in-memory limit is per server instance, move to a shared store if you scale out.
const hits = new Map<string, number[]>();
const limited = (ip: string) => {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 10;
};

/** Step 1: save the order as Pending Payment. Retrying with the same idem key returns the same order. */
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limited(ip)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  // Honeypot: bots fill the hidden field. Pretend success.
  if (typeof body === "object" && body && (body as Record<string, unknown>).hp_trap) return NextResponse.json({ ok: true });

  const order = parseOrder(body);
  if (!order) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const { idem, ...input } = order;
  return NextResponse.json({ ok: true, id: createOrder(input, idem).id });
}
