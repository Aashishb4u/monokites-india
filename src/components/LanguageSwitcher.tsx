"use client";

import { languages } from "@/i18n/dictionaries";
import { useLang } from "./LanguageProvider";

export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLang();
  return (
    <div role="group" aria-label="Language" className={`inline-flex rounded-full border border-neutral-300 bg-white p-0.5 ${className}`}>
      {languages.map((l) => (
        <button
          key={l.code}
          type="button"
          onClick={() => setLang(l.code)}
          aria-pressed={lang === l.code}
          title={l.label}
          className={`rounded-full px-3 py-1 text-sm font-semibold transition-colors ${
            lang === l.code ? "bg-brand text-white" : "text-ink hover:bg-neutral-100"
          }`}
        >
          {l.short}
        </button>
      ))}
    </div>
  );
}
