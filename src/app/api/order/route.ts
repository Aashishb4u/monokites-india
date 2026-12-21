import nodemailer from "nodemailer";
import { NextResponse } from "next/server";
import { formatOrder, parseOrder } from "@/lib/order";

export const runtime = "nodejs";

const env = process.env;
// shortcut: in-memory limit is per server instance, move to a shared store if you scale out.
const hits = new Map<string, number[]>();
const limited = (ip: string) => {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
};

async function sendEmail(subject: string, text: string, replyTo?: string) {
  const transport = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT ?? 465),
    secure: Number(env.SMTP_PORT ?? 465) === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  });
  await transport.sendMail({ from: env.MAIL_FROM ?? env.SMTP_USER, to: env.ORDER_EMAIL_TO, replyTo, subject, text });
}

async function sendWhatsApp(text: string) {
  const template = env.WHATSAPP_TEMPLATE;
  const message = template
    ? {
        type: "template",
        template: {
          name: template,
          language: { code: env.WHATSAPP_TEMPLATE_LANG ?? "en" },
          // Template parameters cannot contain newlines.
          components: [{ type: "body", parameters: [{ type: "text", text: text.replace(/\n+/g, " | ") }] }],
        },
      }
    : { type: "text", text: { body: text } };
  const res = await fetch(`https://graph.facebook.com/v21.0/${env.WHATSAPP_PHONE_ID}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", to: env.ORDER_WHATSAPP_TO, ...message }),
  });
  if (!res.ok) throw new Error(`WhatsApp API ${res.status}: ${await res.text()}`);
}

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
  if (typeof body === "object" && body && (body as Record<string, unknown>).website) return NextResponse.json({ ok: true });

  const order = parseOrder(body);
  if (!order) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const { text, total, name } = formatOrder(order);

  if (env.ORDER_DRY_RUN === "1") {
    console.log(`[order dry run]\n${text}`);
    return NextResponse.json({ ok: true });
  }

  const emailOn = Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS && env.ORDER_EMAIL_TO);
  const waOn = Boolean(env.WHATSAPP_TOKEN && env.WHATSAPP_PHONE_ID && env.ORDER_WHATSAPP_TO);
  if (!emailOn && !waOn) {
    console.error("Order received but no notification channel is configured:\n" + text);
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  const results = await Promise.allSettled([
    emailOn ? sendEmail(`New order: ${name} (₹${total})`, text, order.email || undefined) : Promise.reject(new Error("email off")),
    waOn ? sendWhatsApp(text) : Promise.reject(new Error("whatsapp off")),
  ]);
  results.forEach((r, i) => {
    if (r.status === "rejected" && (i === 0 ? emailOn : waOn)) console.error(i === 0 ? "Email failed:" : "WhatsApp failed:", r.reason);
  });
  if (results.every((r) => r.status === "rejected")) {
    console.error("Order not delivered to any channel:\n" + text);
    return NextResponse.json({ error: "send_failed" }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
