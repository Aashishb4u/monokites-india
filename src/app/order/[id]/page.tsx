import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { site } from "@/config/site";
import { getOrder, getSetting } from "@/lib/db";
import { OrderView } from "./OrderView";

export const metadata: Metadata = { title: "Your order", robots: { index: false, follow: false } };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = /^MK-[A-Z0-9]{8}$/.test(id) ? getOrder(id) : undefined;
  if (!order || order.deletedAt) notFound();
  // Receipt file name and admin-only fields stay on the server.
  const safe = { ...order, receipt: undefined };
  return <OrderView order={safe} qr={getSetting("upi_qr") || site.upiQr} upiId={getSetting("upi_id")} payee={getSetting("upi_name")} />;
}
