import { siInstagram, siTelegram } from "simple-icons";

const icons = { instagram: siInstagram, telegram: siTelegram };

export function BrandIcon({ name, className }: { name: keyof typeof icons; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d={icons[name].path} />
    </svg>
  );
}
