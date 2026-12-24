"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { Search, SearchX, SlidersHorizontal } from "lucide-react";
import { useLocale } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { ProductCard } from "@/components/shared/product-card";
import { EmptyStateCard } from "@/components/shared/empty-state-card";
import {
  CatalogFilters,
  DEFAULT_CATALOG_FILTERS,
  type CatalogFilterState,
} from "@/features/catalog/catalog-filters";
import { SEED_PRODUCTS } from "@/data/seed";
import type { Locale } from "@/types/domain";

export function SearchResultsView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") ?? "";

  const [query, setQuery] = React.useState(initialQ);
  const [sortBy, setSortBy] = React.useState("featured");
  const [filters, setFilters] = React.useState<CatalogFilterState>(
    DEFAULT_CATALOG_FILTERS
  );
  const [mobileFilterOpen, setMobileFilterOpen] = React.useState(false);

  const results = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const min = filters.minPrice ? Number(filters.minPrice) : null;
    const max = filters.maxPrice ? Number(filters.maxPrice) : null;

    const list = SEED_PRODUCTS.filter((p) => {
      if (q) {
        const hay = `${p.name.ar} ${p.name.en} ${p.brandName.ar} ${p.brandName.en} ${p.activeIngredient?.ar ?? ""} ${p.description.ar} ${p.barcode}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (
        filters.fulfillment !== "all" &&
        p.fulfillmentType !== filters.fulfillment
      ) {
        return false;
      }
      if (
        filters.productType !== "all" &&
        p.productType !== filters.productType
      ) {
        return false;
      }
      if (filters.brandId !== "all" && p.brandId !== filters.brandId) {
        return false;
      }
      if (filters.availability === "in_stock" && !p.inStock) return false;
      if (filters.availability === "out_of_stock" && p.inStock) return false;
      if (min !== null && !Number.isNaN(min) && p.price < min) return false;
      if (max !== null && !Number.isNaN(max) && p.price > max) return false;
      return true;
    });

    if (sortBy === "price_asc") return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === "price_desc") return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [filters, query, sortBy]);

  const handleReset = () => {
    setFilters(DEFAULT_CATALOG_FILTERS);
    setQuery("");
  };

  return (
    <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-8">
      <PageBreadcrumb
        items={[
          { label: isAr ? "الرئيسية" : "Home", href: "/" },
          { label: isAr ? "نتائج البحث" : "Search Results" },
        ]}
      />

      {/* Search Header Card */}
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 lg:flex-row lg:items-center">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl leading-7 font-bold text-primary lg:text-2xl lg:leading-8">
            {query.trim()
              ? isAr
                ? `نتائج البحث عن: «${query.trim()}»`
                : `Search results for: "${query.trim()}"`
              : isAr
                ? "البحث في جميع المنتجات"
                : "Search All Products"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isAr
              ? `تم العثور على ${results.length} نتيجة مطابقة`
              : `Found ${results.length} matching products`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 inset-s-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isAr ? "ابحث باسم الدواء أو الماركة..." : "Search medicine or brand..."}
              className="h-10 ps-9"
            />
          </div>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="h-10 w-40 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="featured">
                {isAr ? "الأكثر صلة" : "Most Relevant"}
              </SelectItem>
              <SelectItem value="price_asc">
                {isAr ? "السعر: الأقل أولاً" : "Price: Low to High"}
              </SelectItem>
              <SelectItem value="price_desc">
                {isAr ? "السعر: الأعلى أولاً" : "Price: High to Low"}
              </SelectItem>
            </SelectContent>
          </Select>

          <Sheet open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="default" className="gap-1.5 lg:hidden">
                <SlidersHorizontal className="size-4" />
                <span>{isAr ? "تصفية" : "Filters"}</span>
              </Button>
            </SheetTrigger>
            <SheetContent
              side={isAr ? "right" : "left"}
              className="w-[88vw] max-w-sm overflow-y-auto p-4"
            >
              <SheetHeader className="mb-3 text-start">
                <SheetTitle>{isAr ? "تصفية النتائج" : "Filter Results"}</SheetTitle>
              </SheetHeader>
              <CatalogFilters
                value={filters}
                onChange={setFilters}
                onReset={handleReset}
                onApply={() => setMobileFilterOpen(false)}
              />
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Results Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <CatalogFilters
            value={filters}
            onChange={setFilters}
            onReset={handleReset}
          />
        </aside>

        <div className="lg:col-span-9">
          {results.length === 0 ? (
            <EmptyStateCard
              icon={<SearchX className="size-7" />}
              title={
                isAr
                  ? "لم يتم العثور على نتائج مطابقة"
                  : "No matching results found"
              }
              description={
                isAr
                  ? "جرّب البحث بكلمة أخرى أو تواصل معنا لطلب الدواء بالروشتة."
                  : "Try another keyword or order directly by uploading your prescription."
              }
              actionLabel={isAr ? "إعادة ضبط البحث" : "Reset Search"}
              onAction={handleReset}
            />
          ) : (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
              {results.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  mobileLayout="horizontal"
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
