import Image from "next/image";
import Link from "next/link";

export function Logo({ className = "h-10", priority = false }: { className?: string; priority?: boolean }) {
  return (
    <Link href="/" aria-label="Monokite India" className="inline-block shrink-0">
      <Image src="/brand/logo.webp" alt="Monokite" width={1080} height={470} priority={priority} className={`${className} w-auto`} />
    </Link>
  );
}
