import { Hero } from "@/components/Hero";
import { AboutSection, ContactSection, FaqSection, OrderSection, ProductsSection, WhySection } from "@/components/Sections";

export default function Home() {
  return (
    <>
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
