"use client";

import * as React from "react";
import Image from "next/image";
import { ArrowLeft, Search } from "lucide-react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { EmptyStateCard } from "@/components/shared/empty-state-card";
import { QuickServicesSection } from "@/components/home/quick-services-section";
import { SEED_CATEGORIES } from "@/data/seed";
import type { Locale } from "@/types/domain";

export function AllCategoriesView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const [query, setQuery] = React.useState("");

  const categories = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SEED_CATEGORIES;
    return SEED_CATEGORIES.filter(
      (c) =>
        c.name.ar.toLowerCase().includes(q) ||
        c.name.en.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <>
      <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-8">
        <PageBreadcrumb
          items={[
            { label: isAr ? "الرئيسية" : "Home", href: "/" },
            { label: isAr ? "جميع الأقسام" : "All Categories" },
          ]}
        />

        {/* Header Row */}
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex w-full flex-col gap-1.5 sm:w-auto">
            <div className="flex items-center justify-between gap-3 sm:justify-start">
              <h1 className="max-lg:sr-only text-2xl leading-8 font-bold text-primary lg:text-[32px] lg:leading-10">
                {isAr ? "جميع أقسام الصيدلية" : "All Pharmacy Categories"}
              </h1>
              <Badge variant="secondary" className="shrink-0 text-xs font-semibold text-primary">
                {categories.length} {isAr ? "قسم" : "categories"}
              </Badge>
            </div>
            <p className="text-sm leading-5.5 text-muted-foreground">
              {isAr
                ? "اكتشف مجموعة متنوعة من الأدوية ومنتجات الصحة والعناية لتلبية احتياجاتك اليومية."
                : "Explore a wide range of medicines, wellness, and daily care products."}
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 inset-e-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isAr ? "ابحث عن قسم..." : "Search category..."}
              className="h-10 pe-10"
            />
          </div>
        </div>

        {/* Bento Grid matching Figma fig_categories.png */}
        {categories.length === 0 ? (
          <EmptyStateCard
            icon={<Search className="size-7" />}
            title={isAr ? "لا توجد أقسام مطابقة" : "No matching categories"}
            description={
              isAr
                ? "جرّب البحث بكلمة أخرى أو تصفح جميع الأقسام المتاحة."
                : "Try another keyword or reset search to see all categories."
            }
            actionLabel={isAr ? "عرض كل الأقسام" : "Show All Categories"}
            onAction={() => setQuery("")}
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {categories.map((category, idx) => {
              const isHeroTile = !query.trim() && idx === 0;
              return (
                <Link
                  key={category.id}
                  href={`/categories/${category.slug}`}
                  className={`group ${isHeroTile ? "col-span-2" : ""}`}
                >
                  <Card className="h-full gap-0 overflow-hidden rounded-xl border border-border bg-card p-0 transition-all hover:border-info hover:shadow-md">
                    <div
                      className={`relative w-full overflow-hidden bg-secondary ${
                        isHeroTile ? "aspect-video sm:aspect-2/1 lg:h-60" : "aspect-4/3 lg:h-60"
                      }`}
                    >
                      {category.imageUrl ? (
                        <Image
                          src={category.imageUrl}
                          alt={category.name[locale]}
                          fill
                          sizes={
                            isHeroTile
                              ? "(min-width: 1024px) 50vw, 100vw"
                              : "(min-width: 1024px) 25vw, 50vw"
                          }
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : null}
                    </div>
                    <div className="flex items-center justify-between gap-2 p-3 sm:gap-3 sm:p-4">
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <h2 className="line-clamp-2 text-sm leading-5 font-bold text-primary sm:text-base sm:leading-6">
                          {category.name[locale]}
                        </h2>
                        <span className="hidden text-xs leading-4 text-muted-foreground sm:inline">
                          {category.productCount}{" "}
                          {isAr ? "منتج" : "products"}
                        </span>
                      </div>
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground sm:size-9">
                        <ArrowLeft className="size-3.5 sm:size-4 ltr:rotate-180" />
                      </span>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <QuickServicesSection />
    </>
  );
}
