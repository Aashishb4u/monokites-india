"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ShieldCheck, Truck, Tag, PackageCheck } from "lucide-react";
import { site } from "@/config/site";
import { BrandIcon } from "./BrandIcon";
import { useLang } from "./LanguageProvider";

const slides = [
  { src: "/hero/hero-1.jpg", alt: "Man flying a kite at the Ahmedabad kite festival" },
  { src: "/hero/hero-2.jpg", alt: "Colourful kites filling a clear blue sky at a kite festival" },
  { src: "/hero/hero-3.jpg", alt: "A man flying a kite among many others during a sky festival" },
  { src: "/hero/hero-4.jpg", alt: "Person holding a bright kite on a rooftop" },
];
const chipIcons = [ShieldCheck, Truck, Tag, PackageCheck];

export function Hero() {
  const { t } = useLang();
  const [active, setActive] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setActive((a) => (a + 1) % slides.length), 5500);
    return () => clearInterval(id);
  }, []);
  return (
    <section id="home" className="relative isolate overflow-hidden bg-ink">
      {slides.map((s, i) => (
        <Image
          key={s.src}
          src={s.src}
          alt={s.alt}
          fill
          sizes="100vw"
          priority={i === 0}
          className={`-z-20 object-cover transition-opacity duration-1000 ${i === active ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/95 via-ink/75 to-brand/40" aria-hidden="true" />
      <div className="mx-auto flex min-h-[520px] max-w-7xl flex-col justify-center px-4 py-16 sm:px-6 md:min-h-[600px]">
        <div className="max-w-2xl">
          <span className="mb-4 inline-block rounded-full bg-brand px-4 py-1 text-sm font-semibold text-white">Monokite India</span>
          <h1 className="text-3xl font-extrabold leading-tight text-white sm:text-5xl sm:leading-[1.15]">{t.hero.title}</h1>
          <p className="mt-5 text-base text-neutral-100 sm:text-lg">{t.hero.sub}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#products" className="inline-flex items-center justify-center rounded-full bg-brand px-7 py-3.5 font-bold text-white shadow-lg transition-colors hover:bg-brand-dark">
              {t.hero.primary}
            </a>
            <a
              href={site.instagramDm}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 font-bold text-ink transition-colors hover:bg-neutral-100"
            >
              <BrandIcon name="instagram" className="size-5 text-brand" />
              {t.hero.secondary}
            </a>
          </div>
        </div>
        <ul className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-4">
          {t.hero.chips.map((c, i) => {
            const Icon = chipIcons[i];
            return (
              <li key={c} className="flex items-center gap-2.5 rounded-xl bg-white/95 px-3 py-3 text-sm font-semibold text-ink">
                <Icon className="size-5 shrink-0 text-brand" aria-hidden="true" />
                {c}
              </li>
            );
          })}
        </ul>
        <div className="mt-6 flex gap-2" aria-label="Hero images">
          {slides.map((s, i) => (
            <button
              key={s.src}
              type="button"
              aria-label={`Slide ${i + 1}`}
              aria-current={i === active}
              onClick={() => setActive(i)}
              className={`h-2 rounded-full transition-all ${i === active ? "w-8 bg-brand" : "w-2 bg-white/60"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
