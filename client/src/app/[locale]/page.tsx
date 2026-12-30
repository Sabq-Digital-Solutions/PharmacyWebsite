import { setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/page-shell";
import { HeroSection } from "@/components/home/hero-section";
import { QuickServicesSection } from "@/components/home/quick-services-section";
import { CategoriesSection } from "@/components/home/categories-section";
import { FeaturedProductsSection } from "@/components/home/featured-products-section";
import { PromoBannerSection } from "@/components/home/promo-banner-section";
import { BrandsSection } from "@/components/home/brands-section";
import { WhyAlOmranSection } from "@/components/home/why-al-omran-section";
import { InsurancePartnersSection } from "@/components/home/insurance-partners-section";
import { ReviewsSection } from "@/components/home/reviews-section";
import { MobileAppSection } from "@/components/home/mobile-app-section";
import { FinalCtaSection } from "@/components/home/final-cta-section";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <PageShell>
      <HeroSection />
      <QuickServicesSection />
      <CategoriesSection />
      <FeaturedProductsSection />
      {/* The design's phone home stops after "Why Al-Omran". */}
      <div className="max-lg:hidden">
        <PromoBannerSection />
      </div>
      <BrandsSection />
      <WhyAlOmranSection />
      <div className="max-lg:hidden">
        <InsurancePartnersSection />
        <ReviewsSection />
        <MobileAppSection />
        <FinalCtaSection />
      </div>
    </PageShell>
  );
}
