"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useOrder } from "./OrderDialog";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useLang } from "./LanguageProvider";
import { Logo } from "./Logo";

export function Header() {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const openOrder = useOrder();
  const links = [
    { href: "/", label: t.nav.home },
    { href: "/#products", label: t.nav.products },
    { href: "/#about", label: t.nav.about },
    { href: "/#why", label: t.nav.why },
    { href: "/#contact", label: t.nav.contact },
  ];
  return (
    <>
      <div className="overflow-hidden bg-ink py-2 text-center text-xs font-medium text-white sm:text-sm">
        <p className="px-3">{t.announce}</p>
      </div>
      <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo className="h-10" priority />
          <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="text-sm font-semibold text-ink transition-colors hover:text-brand">
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <LanguageSwitcher className="hidden sm:inline-flex" />
            <button type="button" onClick={() => openOrder()} className="hidden items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-dark md:inline-flex">
              {t.bookCta}
            </button>
            <button
              type="button"
              className="rounded-md p-2 text-ink lg:hidden"
              aria-label={t.menu}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </div>
        {open && (
          <div className="border-t border-neutral-200 bg-white px-4 pb-5 pt-3 lg:hidden">
            <nav aria-label="Mobile" className="flex flex-col">
              {links.map((l) => (
                <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="border-b border-neutral-100 py-3 font-semibold text-ink">
                  {l.label}
                </Link>
              ))}
            </nav>
            <div className="mt-4 flex flex-col gap-3">
              <LanguageSwitcher className="self-start" />
              <button type="button" onClick={() => { setOpen(false); openOrder(); }} className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-4 py-3 font-semibold text-white">
                {t.bookCta}
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
