import type { Metadata, Viewport } from "next";
import { Noto_Sans_Devanagari, Poppins } from "next/font/google";
import { FloatingActions } from "@/components/FloatingActions";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { LanguageProvider } from "@/components/LanguageProvider";
import { OrderProvider } from "@/components/OrderDialog";
import { site } from "@/config/site";
import "./globals.css";

const poppins = Poppins({ variable: "--font-poppins", subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], display: "swap" });
const devanagari = Noto_Sans_Devanagari({ variable: "--font-devanagari", subsets: ["devanagari"], weight: ["400", "500", "600", "700", "800"], display: "swap" });

const description =
  "Monokite India — original Monokite products at fixed prices with All India Delivery included. Easy advance booking on Instagram, remaining payment after delivery.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Monokite India | Original Monokite Products – All India Delivery", template: "%s | Monokite India" },
  description,
  openGraph: {
    type: "website",
    siteName: site.name,
    title: "Monokite India | Original Products, Delivered to Your Home",
    description,
    images: [{ url: "/hero/hero-1.jpg", width: 1920, height: 1280, alt: "Kite festival" }],
    locale: "hi_IN",
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#da2118" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hi" className={`${poppins.variable} ${devanagari.variable}`}>
      <body className="antialiased">
        <LanguageProvider>
          <OrderProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <FloatingActions />
          </OrderProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
