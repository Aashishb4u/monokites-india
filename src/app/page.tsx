import { dictionaries } from "@/i18n/dictionaries";
import { site } from "@/config/site";
import { Hero } from "@/components/Hero";
import { AboutSection, ContactSection, FaqSection, OrderSection, ProductsSection, WhySection } from "@/components/Sections";

const jsonLd = [
  { "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: site.url, inLanguage: "hi-IN" },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: "hi-IN",
    mainEntity: dictionaries.hi.faq.items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  },
];

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero />
      <ProductsSection />
      <AboutSection />
      <WhySection />
      <OrderSection />
      <FaqSection />
      <ContactSection />
    </>
  );
}
