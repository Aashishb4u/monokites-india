import "server-only";
import nodemailer from "nodemailer";

const env = process.env;

/** Best effort: the order is already saved, so a failed notification only gets logged. */
export async function notifyAdmin(subject: string, text: string) {
  if (env.ORDER_DRY_RUN === "1") return console.log(`[notify dry run] ${subject}\n${text}`);
  const emailOn = Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS && env.ORDER_EMAIL_TO);
  const waOn = Boolean(env.WHATSAPP_TOKEN && env.WHATSAPP_PHONE_ID && env.ORDER_WHATSAPP_TO);
  const jobs: Promise<unknown>[] = [];
  if (emailOn) {
    const port = Number(env.SMTP_PORT ?? 465);
    jobs.push(
      nodemailer.createTransport({ host: env.SMTP_HOST, port, secure: port === 465, auth: { user: env.SMTP_USER, pass: env.SMTP_PASS } })
        .sendMail({ from: env.MAIL_FROM ?? env.SMTP_USER, to: env.ORDER_EMAIL_TO, subject, text }),
    );
  }
  if (waOn) {
    const template = env.WHATSAPP_TEMPLATE;
    const message = template
      ? { type: "template", template: { name: template, language: { code: env.WHATSAPP_TEMPLATE_LANG ?? "en" }, components: [{ type: "body", parameters: [{ type: "text", text: text.replace(/\n+/g, " | ") }] }] } }
      : { type: "text", text: { body: text } };
    jobs.push(
      fetch(`https://graph.facebook.com/v21.0/${env.WHATSAPP_PHONE_ID}/messages`, {
        method: "POST",
        headers: { Authorization: `Bearer ${env.WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
        body: JSON.stringify({ messaging_product: "whatsapp", to: env.ORDER_WHATSAPP_TO, ...message }),
      }).then(async (r) => { if (!r.ok) throw new Error(`WhatsApp API ${r.status}: ${await r.text()}`); }),
    );
  }
  (await Promise.allSettled(jobs)).forEach((r) => r.status === "rejected" && console.error("Notify failed:", r.reason));
}
