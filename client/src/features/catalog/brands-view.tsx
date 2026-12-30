"use client";

import * as React from "react";
import { Building2, PackageSearch, Search } from "lucide-react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { ProductCard } from "@/components/shared/product-card";
import { EmptyStateCard } from "@/components/shared/empty-state-card";
import { SEED_BRANDS, SEED_PRODUCTS } from "@/data/seed";
import type { Brand, Locale } from "@/types/domain";

export function BrandsDirectoryView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const [query, setQuery] = React.useState("");
  const [selectedLetter, setSelectedLetter] = React.useState("ALL");

  const letters = React.useMemo(
    () => ["ALL", ...Array.from(new Set(SEED_BRANDS.map((b) => b.letter))).sort()],
    []
  );

  const filteredBrands = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return SEED_BRANDS.filter((b) => {
      if (selectedLetter !== "ALL" && b.letter !== selectedLetter) return false;
      if (!q) return true;
      return (
        b.name.ar.toLowerCase().includes(q) ||
        b.name.en.toLowerCase().includes(q) ||
        b.specialty.ar.toLowerCase().includes(q)
      );
    });
  }, [query, selectedLetter]);

  return (
    <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-8">
      <PageBreadcrumb
        items={[
          { label: isAr ? "الرئيسية" : "Home", href: "/" },
          { label: isAr ? "البراندات" : "Brands" },
        ]}
      />

      {/* Header Card matching fig_brands.png */}
      <div className="mb-5 flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-6 lg:flex-row lg:items-center">
        <div className="flex flex-col gap-1">
          <h1 className="max-lg:sr-only text-2xl leading-8 font-bold text-primary lg:text-[32px] lg:leading-10">
            {isAr ? "البراندات والعلامات التجارية" : "Brands & Trademarks"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isAr
              ? "تصفح المنتجات المتوفرة حسب العلامة التجارية في صيدليات آل عمران."
              : "Browse available products by brand at Al-Omran Pharmacies."}
          </p>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="pointer-events-none absolute top-1/2 inset-e-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isAr ? "ابحث عن اسم البراند..." : "Search brand name..."}
            className="h-10 pe-10"
          />
        </div>
      </div>

      {/* Alphabet Filter Bar */}
      <div className="mb-6 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-4">
        <span className="me-1 text-xs font-semibold text-primary">
          {isAr ? "تصفح أبجديًا:" : "Browse A–Z:"}
        </span>
        {letters.map((letter) => (
          <Button
            key={letter}
            type="button"
            size="xs"
            variant={selectedLetter === letter ? "default" : "outline"}
            onClick={() => setSelectedLetter(letter)}
            className="h-8 min-w-9 px-2.5 text-xs font-semibold"
          >
            {letter === "ALL" ? (isAr ? "الكل" : "All") : letter}
          </Button>
        ))}
      </div>

      {/* 4-Column Brands Grid */}
      {filteredBrands.length === 0 ? (
        <EmptyStateCard
          icon={<Building2 className="size-7" />}
          title={isAr ? "لا توجد علامات تجارية مطابقة" : "No matching brands"}
          description={
            isAr
              ? "جرّب البحث باسم مختلف أو اختر «الكل» لعرض جميع العلامات."
              : "Try another name or select All to browse every brand."
          }
          actionLabel={isAr ? "عرض كل البراندات" : "Show All Brands"}
          onAction={() => {
            setQuery("");
            setSelectedLetter("ALL");
          }}
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filteredBrands.map((brand) => (
            <Link key={brand.id} href={`/brands/${brand.slug}`} className="group">
              <Card className="h-full items-center justify-center gap-3 rounded-xl border border-border bg-card p-6 text-center transition-all hover:border-info hover:shadow-md">
                <span className="flex size-16 items-center justify-center rounded-full bg-secondary font-mono text-lg font-bold text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  {brand.initials}
                </span>
                <div className="flex flex-col gap-0.5">
                  <h2 className="text-base leading-6 font-bold text-foreground">
                    {brand.name[locale]}
                  </h2>
                  <span className="font-mono text-xs text-muted-foreground">
                    {brand.logoText}
                  </span>
                  <span className="mt-1 text-xs text-subtle-foreground">
                    {brand.specialty[locale]}
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function BrandDetailsView({ brand }: { brand: Brand }) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const products = SEED_PRODUCTS.filter((p) => p.brandId === brand.id);

  return (
    <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-8">
      <PageBreadcrumb
        items={[
          { label: isAr ? "الرئيسية" : "Home", href: "/" },
          { label: isAr ? "البراندات" : "Brands", href: "/brands" },
          { label: brand.name[locale] },
        ]}
      />

      <Card className="mb-6 flex-row items-center gap-5 rounded-xl border border-border bg-card p-6">
        <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-secondary font-mono text-xl font-bold text-primary">
          {brand.initials}
        </span>
        <div className="flex flex-col gap-1">
          <h1 className="max-lg:sr-only text-2xl leading-8 font-bold text-primary">
            {brand.name[locale]} ({brand.logoText})
          </h1>
          <p className="text-sm text-muted-foreground">
            {brand.specialty[locale]}
          </p>
        </div>
      </Card>

      {products.length === 0 ? (
        <EmptyStateCard
          icon={<PackageSearch className="size-7" />}
          title={
            isAr
              ? "لا توجد منتجات متاحة حاليًا لهذا البراند"
              : "No products available for this brand"
          }
          description={
            isAr
              ? "تصفح باقي العلامات التجارية أو اطلب المنتج الذي تبحث عنه عبر خدمة الروشتة."
              : "Browse other brands or request the product via our prescription service."
          }
          actionLabel={isAr ? "تصفح البراندات" : "Browse Brands"}
          actionHref="/brands"
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
