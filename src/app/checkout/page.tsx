import type { Metadata } from "next";
import { CheckoutView } from "./CheckoutView";
import { parseCheckoutParams } from "@/lib/checkout";
import { getProducts } from "@/lib/db";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: true } };

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const items = parseCheckoutParams(await searchParams, getProducts());
  return <CheckoutView items={items} />;
}
