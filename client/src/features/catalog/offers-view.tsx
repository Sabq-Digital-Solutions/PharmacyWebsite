"use client";

import * as React from "react";
import { AlertTriangle, Calendar, Tag, Truck } from "lucide-react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { ProductCard } from "@/components/shared/product-card";
import { EmptyStateCard } from "@/components/shared/empty-state-card";
import { SEED_OFFERS, SEED_PRODUCTS } from "@/data/seed";
import type { Locale, Offer } from "@/types/domain";

const OFFER_TABS = [
  { id: "all", ar: "كل العروض", en: "All Offers" },
  { id: "cat-skincare", ar: "العناية بالبشرة", en: "Skin Care" },
  { id: "cat-vitamins", ar: "الفيتامينات", en: "Vitamins" },
  { id: "cat-mom-baby", ar: "الأم والطفل", en: "Mom & Baby" },
  { id: "cat-medicines", ar: "الأدوية", en: "Medicines" },
];

export function OffersView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const [selectedCat, setSelectedCat] = React.useState("all");

  const offerProducts = React.useMemo(() => {
    const base = SEED_PRODUCTS.filter((p) => p.isOffer);
    if (selectedCat === "all") return base;
    return base.filter((p) => p.categoryId === selectedCat);
  }, [selectedCat]);

  return (
    <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-8">
      <PageBreadcrumb
        items={[
          { label: isAr ? "الرئيسية" : "Home", href: "/" },
          { label: isAr ? "العروض" : "Offers" },
        ]}
      />

      {/* Gradient Banner matching fig_offers.png */}
      <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-xl bg-linear-to-l from-brand-navy to-info p-6 text-white sm:flex-row sm:items-center sm:p-10">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl leading-8 font-bold lg:text-[32px] lg:leading-10">
            {isAr ? "العروض والتخفيضات" : "Offers & Discounts"}
          </h1>
          <p className="max-w-xl text-sm leading-6 text-white/85">
            {isAr
              ? "اكتشف أحدث العروض المتوفرة على منتجات العناية والفيتامينات في صيدليات آل عمران."
              : "Discover the latest deals on daily care and vitamins at Al-Omran Pharmacies."}
          </p>
        </div>

        <Badge variant="accent" className="gap-1.5 rounded-md px-4 py-2 text-xs font-semibold">
          <Truck className="size-4" />
          <span>{isAr ? "توصيل داخل السويس" : "Delivery in Suez"}</span>
        </Badge>
      </div>

      {/* Category Filter Strip */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          {OFFER_TABS.map((tab) => (
            <Button
              key={tab.id}
              type="button"
              size="sm"
              variant={selectedCat === tab.id ? "default" : "outline"}
              onClick={() => setSelectedCat(tab.id)}
              className="h-9 px-4 text-xs font-semibold"
            >
              {isAr ? tab.ar : tab.en}
            </Button>
          ))}
        </div>

        <Link
          href="/offers/vitamins-immunity-offer"
          className="text-xs font-semibold text-info hover:underline"
        >
          {isAr ? "عرض تفاصيل الحملة المميزة" : "View featured campaign"}
        </Link>
      </div>

      {/* Products Grid */}
      {offerProducts.length === 0 ? (
        <EmptyStateCard
          icon={<Tag className="size-7" />}
          title={
            isAr ? "لا توجد عروض حالية في هذا القسم" : "No active offers here"
          }
          description={
            isAr
              ? "اختر قسمًا آخر أو تصفح كل العروض المتاحة حاليًا."
              : "Select another category or view all active offers."
          }
          actionLabel={isAr ? "عرض كل العروض" : "Show All Offers"}
          onAction={() => setSelectedCat("all")}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {offerProducts.map((product) => (
            <ProductCard key={product.id} product={product} showOfferBadge />
          ))}
        </div>
      )}

      {/* Active & Expired Campaigns Summary */}
      <div className="mt-10 flex flex-col gap-4">
        <h2 className="text-lg font-bold text-primary">
          {isAr ? "الحملات الترويجية" : "Promotional Campaigns"}
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {SEED_OFFERS.map((offer) => (
            <Card
              key={offer.id}
              className="flex-row items-center justify-between gap-4 rounded-xl border border-border bg-card p-5"
            >
              <div className="flex flex-col gap-1.5">
                <Badge
                  variant={offer.isExpired ? "outline" : "accent"}
                  className="w-fit"
                >
                  {offer.discountBadge[locale]}
                </Badge>
                <h3 className="text-base font-bold text-foreground">
                  {offer.title[locale]}
                </h3>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Calendar className="size-3.5" />
                  <span>
                    {isAr ? "ساري حتى:" : "Valid until:"} {offer.validUntil}
                  </span>
                </p>
              </div>
              <Button
                asChild
                size="sm"
                variant={offer.isExpired ? "outline" : "default"}
              >
                <Link href={`/offers/${offer.slug}`}>
                  {isAr ? "التفاصيل" : "Details"}
                </Link>
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

export function OfferDetailsView({ offer }: { offer: Offer }) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const products = SEED_PRODUCTS.filter((p) => offer.productIds.includes(p.id));

  return (
    <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-8">
      <PageBreadcrumb
        items={[
          { label: isAr ? "الرئيسية" : "Home", href: "/" },
          { label: isAr ? "العروض" : "Offers", href: "/offers" },
          { label: offer.title[locale] },
        ]}
      />

      {offer.isExpired ? (
        <Alert variant="warning" className="mb-6">
          <AlertTriangle />
          <AlertTitle>
            {isAr ? "هذا العرض منتهي الصلاحية" : "This offer has expired"}
          </AlertTitle>
          <AlertDescription>
            {isAr
              ? "انتهت الحملة في " + offer.validUntil + ". يمكنك تصفح العروض الحالية المتاحة."
              : "This campaign ended on " + offer.validUntil + ". Please browse active deals."}
          </AlertDescription>
        </Alert>
      ) : null}

      <Card className="mb-6 gap-3 rounded-xl border border-border bg-card p-6">
        <Badge variant={offer.isExpired ? "outline" : "accent"} className="w-fit">
          {offer.discountBadge[locale]}
        </Badge>
        <h1 className="text-2xl leading-8 font-bold text-primary">
          {offer.title[locale]}
        </h1>
        <p className="text-sm leading-6 text-muted-foreground">
          {offer.description[locale]}
        </p>
      </Card>

      {products.length === 0 ? (
        <EmptyStateCard
          icon={<Tag className="size-7" />}
          title={isAr ? "لا توجد منتجات مرتبطة حاليًا" : "No active items in this offer"}
          description={
            isAr
              ? "تصفح صفحة العروض الرئيسية للاستفادة من أحدث الخصومات."
              : "Visit the main offers page to discover the latest discounts."
          }
          actionLabel={isAr ? "العودة للعروض" : "Back to Offers"}
          actionHref="/offers"
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} showOfferBadge />
          ))}
        </div>
      )}
    </div>
  );
}
