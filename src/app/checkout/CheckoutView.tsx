"use client";

import { useLang } from "@/components/LanguageProvider";
import { OrderForm } from "@/components/OrderForm";
import type { CheckoutItem } from "@/lib/checkout";

export function CheckoutView({ items }: { items: CheckoutItem[] }) {
  const { t } = useLang();
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">{t.form.title}</h1>
      <OrderForm initialLines={items} />
    </div>
  );
}
