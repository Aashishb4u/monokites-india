import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/config/site";
import { authConfigured, isAdmin } from "@/lib/auth";
import { getAllProducts, getSetting, listOrders } from "@/lib/db";
import { logout } from "./actions";
import { AutoRefresh } from "./AutoRefresh";
import { LinkMaker } from "./LinkMaker";
import { LoginForm } from "./LoginForm";
import { OrdersPanel } from "./OrdersPanel";
import { ProductForm } from "./ProductForm";
import { SettingsForm } from "./SettingsForm";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ tab?: string; status?: string; sort?: string }> }) {
  if (!(await isAdmin())) {
    return <div className="px-4 py-16"><LoginForm configured={authConfigured()} /></div>;
  }
  const { tab: wanted, status, sort } = await searchParams;
  const tab = wanted === "products" || wanted === "settings" || wanted === "link" || wanted === "deleted" ? wanted : "orders";
  const orders = listOrders();
  const deletedCount = orders.filter((o) => o.deletedAt).length;
  const toVerify = orders.filter((o) => !o.deletedAt && o.status === "awaiting_verification").length;
  const tabs = [
    { id: "orders", label: `Orders${toVerify ? ` (${toVerify} to verify)` : ""}`, href: "/admin" },
    { id: "deleted", label: `Deleted Orders${deletedCount ? ` (${deletedCount})` : ""}`, href: "/admin?tab=deleted" },
    { id: "products", label: "Products", href: "/admin?tab=products" },
    { id: "link", label: "Checkout link", href: "/admin?tab=link" },
    { id: "settings", label: "Payment settings", href: "/admin?tab=settings" },
  ];
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between gap-4">
        <nav className="flex flex-wrap gap-2">
          {tabs.map((x) => (
            <Link key={x.id} href={x.href} className={`rounded-full px-4 py-2 text-sm font-bold ${tab === x.id ? "bg-ink text-white" : "bg-neutral-100 text-ink hover:bg-neutral-200"}`}>{x.label}</Link>
          ))}
        </nav>
        <form action={logout}><button className="text-sm font-semibold text-ink hover:text-brand">Log out</button></form>
      </div>

      {tab === "orders" && (
        <>
          {orders.some((o) => o.ocrState === "pending") && <AutoRefresh />}
          <OrdersPanel orders={orders} status={status} sort={sort} />
        </>
      )}
      {tab === "deleted" && <OrdersPanel orders={orders} deleted />}
      {tab === "settings" && <div className="mt-6"><SettingsForm qr={getSetting("upi_qr") || site.upiQr} upiId={getSetting("upi_id")} upiName={getSetting("upi_name")} /></div>}
      {tab === "link" && <div className="mt-6"><LinkMaker products={getAllProducts().filter((p) => p.active && p.inStock).map((p) => ({ slug: p.slug, name: p.name }))} base={site.url} /></div>}
      {tab === "products" && <Products />}
    </div>
  );
}

function Products() {
  const products = getAllProducts();
  const categories = [...new Set(products.map((p) => p.category).filter(Boolean))];
  return (
    <div className="mt-6 space-y-3">
      {products.map((p) => (
        <details key={p.slug} className="rounded-2xl border border-neutral-200 bg-white p-5">
          <summary className="flex cursor-pointer items-center gap-3 font-bold text-ink">
            {p.image ? <Image src={p.image} alt="" width={56} height={56} className="size-14 shrink-0 rounded-lg bg-neutral-100 object-cover" /> : <span className="size-14 shrink-0 rounded-lg bg-neutral-100" />}
            <span>{p.name} <span className="font-normal text-neutral-500">· ₹{p.price} · {p.category || "no category"}{p.active ? "" : " · hidden"}{p.inStock ? "" : " · out of stock"}</span></span>
          </summary>
          <div className="mt-4"><ProductForm product={p} categories={categories} /></div>
        </details>
      ))}
      <details className="rounded-2xl border-2 border-dashed border-brand p-5">
        <summary className="cursor-pointer font-bold text-brand">+ Add product</summary>
        <div className="mt-4"><ProductForm key={products.length} categories={categories} /></div>
      </details>
    </div>
  );
}
