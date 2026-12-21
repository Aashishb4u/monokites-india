"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Re-fetches the page while a receipt is still being read. */
export function AutoRefresh() {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => router.refresh(), 4000);
    return () => clearInterval(id);
  }, [router]);
  return null;
}
