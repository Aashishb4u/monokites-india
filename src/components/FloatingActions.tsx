"use client";

import { site } from "@/config/site";
import { BrandIcon } from "./BrandIcon";
import { useLang } from "./LanguageProvider";

export function FloatingActions() {
  const { t } = useLang();
  const items: { name: "instagram" | "telegram"; href: string; label: string; bg: string }[] = [
    { name: "instagram", href: site.instagram, label: t.floating.instagram, bg: "bg-[#E4405F]" },
    ...(site.telegram ? [{ name: "telegram" as const, href: site.telegram, label: t.floating.telegram, bg: "bg-[#26A5E4]" }] : []),
  ];
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-3 sm:bottom-6 sm:right-6">
      {items.map((i) => (
        <a
          key={i.name}
          href={i.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={i.label}
          title={i.label}
          className={`${i.bg} flex size-12 items-center justify-center rounded-full text-white shadow-lg transition-transform duration-200 hover:-translate-y-1 hover:scale-110 sm:size-14`}
        >
          <BrandIcon name={i.name} className="size-6 sm:size-7" />
        </a>
      ))}
    </div>
  );
}
