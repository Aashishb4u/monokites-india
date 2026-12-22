"use client";

import Image from "next/image";
import { ChevronDown, Mail, Phone, ShieldCheck, Truck, Tag, PackageCheck, Wallet, HandCoins, User } from "lucide-react";
import { useProducts } from "./ProductsProvider";
import { site } from "@/config/site";
import { BrandIcon } from "./BrandIcon";
import { useLang } from "./LanguageProvider";
import { ProductCard } from "./ProductCard";

function Heading({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center">
      <h2 className="text-2xl font-extrabold text-ink sm:text-4xl">{title}</h2>
      <div className="mx-auto mt-3 h-1 w-16 rounded-full bg-brand" aria-hidden="true" />
      {sub && <p className="mt-4 text-neutral-600">{sub}</p>}
    </div>
  );
}

export function ProductsSection() {
  const { t } = useLang();
  const products = useProducts();
  return (
    <section id="products" className="scroll-mt-20 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Heading title={t.products.title} sub={t.products.sub} />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function AboutSection() {
  const { t } = useLang();
  return (
    <section id="about" className="scroll-mt-20 bg-neutral-50 py-16 sm:py-20">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
          <Image src="/hero/hero-2.jpg" alt="Colourful kites in the sky during a kite festival" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" loading="lazy" />
          <div className="absolute bottom-4 left-4 rounded-xl bg-white p-3 shadow-lg">
            <Image src="/brand/logo.webp" alt="Monokite logo" width={1080} height={470} className="h-14 w-auto" />
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-extrabold text-ink sm:text-4xl">{t.about.title}</h2>
          <div className="mt-3 h-1 w-16 rounded-full bg-brand" aria-hidden="true" />
          <p className="mt-6 text-lg text-neutral-700">{t.about.p1}</p>
          <p className="mt-4 text-lg text-neutral-700">{t.about.p2}</p>
          <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink shadow-sm">
            <User className="size-4 text-brand" aria-hidden="true" />
            {t.about.supplier}: {site.supplier.name}
          </p>
        </div>
      </div>
    </section>
  );
}

const whyIcons = [ShieldCheck, Truck, Tag, PackageCheck, Wallet, HandCoins];

export function WhySection() {
  const { t } = useLang();
  return (
    <section id="why" className="scroll-mt-20 bg-ink py-16 text-white sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <h2 className="text-2xl font-extrabold sm:text-4xl">{t.why.title}</h2>
          <div className="mx-auto mt-3 h-1 w-16 rounded-full bg-brand" aria-hidden="true" />
          <p className="mt-4 text-neutral-300">{t.why.sub}</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {t.why.items.map((item, i) => {
            const Icon = whyIcons[i];
            return (
              <div key={item.t} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <span className="inline-flex size-12 items-center justify-center rounded-xl bg-brand">
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-bold">{item.t}</h3>
                <p className="mt-1.5 text-neutral-300">{item.d}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function OrderSection() {
  const { t } = useLang();
  return (
    <section id="order" className="scroll-mt-20 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <Heading title={t.order.title} sub={t.order.sub} />
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {t.order.steps.map((s, i) => (
            <li key={s.t} className="relative rounded-2xl border border-neutral-200 bg-neutral-50 p-6">
              <span className="flex size-11 items-center justify-center rounded-full bg-brand text-lg font-extrabold text-white">{i + 1}</span>
              <h3 className="mt-4 text-lg font-bold text-ink">{s.t}</h3>
              <p className="mt-1.5 text-neutral-600">{s.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function FaqSection() {
  const { t } = useLang();
  return (
    <section id="faq" className="scroll-mt-20 bg-neutral-50 py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Heading title={t.faq.title} />
        <div className="space-y-3">
          {t.faq.items.map((f) => (
            <details key={f.q} className="group rounded-xl border border-neutral-200 bg-white px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-ink">
                {f.q}
                <ChevronDown className="size-5 shrink-0 text-brand transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="mt-3 text-neutral-700">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ContactSection() {
  const { t } = useLang();
  const rows = [
    { icon: User, label: t.contact.name, value: site.supplier.name, href: undefined },
    { icon: Phone, label: t.contact.phone, value: site.supplier.phone, href: `tel:${site.supplier.phone}` },
    { icon: Mail, label: t.contact.email, value: site.supplier.email, href: `mailto:${site.supplier.email}` },
  ];
  return (
    <section id="contact" className="scroll-mt-20 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <Heading title={t.contact.title} sub={t.contact.sub} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {rows.map(({ icon: Icon, label, value, href }) => {
            const body = (
              <>
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm text-neutral-500">{label}</span>
                  <span className="block break-words font-bold text-ink">{value}</span>
                </span>
              </>
            );
            const cls = "flex items-center gap-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-5";
            return href ? (
              <a key={label} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className={`${cls} transition-colors hover:border-brand`}>
                {body}
              </a>
            ) : (
              <div key={label} className={cls}>{body}</div>
            );
          })}
          <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-5 transition-colors hover:border-brand sm:col-span-2">
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-brand text-white">
              <BrandIcon name="instagram" className="size-5" />
            </span>
            <span>
              <span className="block text-sm text-neutral-500">{t.contact.instagram}</span>
              <span className="block font-bold text-ink">@monokiteindiaofficial</span>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
