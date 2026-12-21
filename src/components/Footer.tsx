"use client";

import Link from "next/link";
import { site } from "@/config/site";
import { BrandIcon } from "./BrandIcon";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useLang } from "./LanguageProvider";
import { Logo } from "./Logo";

export function Footer() {
  const { t } = useLang();
  const links = [
    { href: "/", label: t.nav.home },
    { href: "/#products", label: t.nav.products },
    { href: "/#about", label: t.nav.about },
    { href: "/#why", label: t.nav.why },
    { href: "/#contact", label: t.nav.contact },
  ];
  return (
    <footer className="bg-ink text-neutral-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <div className="inline-block rounded-lg bg-white p-2">
            <Logo className="h-12" />
          </div>
          <p className="mt-4 max-w-xs">{t.footer.tagline}</p>
        </div>
        <div>
          <h2 className="font-bold text-white">{t.footer.links}</h2>
          <ul className="mt-3 space-y-2">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-white">{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-3">
          <h2 className="font-bold text-white">{t.contact.title}</h2>
          <p>{site.supplier.name}</p>
          <a href={`tel:${site.supplier.phone}`} className="block hover:text-white">{site.supplier.phone}</a>
          <a href={`mailto:${site.supplier.email}`} className="block break-all hover:text-white">{site.supplier.email}</a>
          <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-white">
            <BrandIcon name="instagram" className="size-4" /> @monokiteindiaofficial
          </a>
          <div className="pt-2">
            <p className="mb-2 text-sm text-neutral-400">{t.footer.language}</p>
            <LanguageSwitcher />
          </div>
        </div>
      </div>
      <p className="border-t border-white/10 py-4 text-center text-sm text-neutral-400">
        © {new Date().getFullYear()} {site.name}. {t.footer.rights}
      </p>
    </footer>
  );
}
