"use client";

import * as React from "react";
import Image from "next/image";
import {
  LayoutGrid,
  List,
  PackageSearch,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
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
import { useStorefront } from "@/components/shared/storefront-context";
import {
  CatalogFilters,
  DEFAULT_CATALOG_FILTERS,
  type CatalogFilterState,
} from "@/features/catalog/catalog-filters";
import { SEED_PRODUCTS } from "@/data/seed";
import type { Category, Locale } from "@/types/domain";

interface CategoryListingViewProps {
  category: Category;
}

export function CategoryListingView({ category }: CategoryListingViewProps) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const tc = useTranslations("common");
  const { addToCart } = useStorefront();
  const [searchTerm, setSearchTerm] = React.useState("");
  const [sortBy, setSortBy] = React.useState("featured");
  const [viewMode, setViewMode] = React.useState<"grid" | "list">("grid");
  const [filters, setFilters] = React.useState<CatalogFilterState>(
    DEFAULT_CATALOG_FILTERS
  );
  const [mobileFilterOpen, setMobileFilterOpen] = React.useState(false);

  const baseProducts = React.useMemo(() => {
    const exact = SEED_PRODUCTS.filter((p) => p.categoryId === category.id);
    return exact.length >= 4 ? exact : SEED_PRODUCTS;
  }, [category.id]);

  const filteredProducts = React.useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const min = filters.minPrice ? Number(filters.minPrice) : null;
    const max = filters.maxPrice ? Number(filters.maxPrice) : null;

    const list = baseProducts.filter((p) => {
      if (q) {
        const hay = `${p.name.ar} ${p.name.en} ${p.brandName.ar} ${p.brandName.en} ${p.activeIngredient?.ar ?? ""} ${p.barcode}`.toLowerCase();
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

    if (sortBy === "price_asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price_desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [baseProducts, filters, searchTerm, sortBy]);

  const handleReset = () => {
    setFilters(DEFAULT_CATALOG_FILTERS);
    setSearchTerm("");
  };

  return (
    <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-8">
      <PageBreadcrumb
        items={[
          { label: isAr ? "الرئيسية" : "Home", href: "/" },
          { label: isAr ? "جميع الأقسام" : "All Categories", href: "/categories" },
          { label: category.name[locale] },
        ]}
      />

      {/* Category Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 lg:flex-row lg:items-center">
        <div className="flex items-center gap-4">
          {category.imageUrl ? (
            <div className="relative size-14 shrink-0 overflow-hidden rounded-lg border border-border bg-secondary">
              <Image
                src={category.imageUrl}
                alt={category.name[locale]}
                fill
                sizes="56px"
                className="object-cover"
              />
            </div>
          ) : null}
          <div className="flex flex-col gap-1">
            <h1 className="max-lg:sr-only text-2xl leading-8 font-bold text-primary">
              {category.name[locale]}
            </h1>
            {category.description ? (
              <p className="text-sm leading-5 text-muted-foreground">
                {category.description[locale]}
              </p>
            ) : null}
          </div>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="pointer-events-none absolute top-1/2 inset-s-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={
              isAr
                ? "ابحث عن اسم الدواء أو المادة الفعالة أو الباركود..."
                : "Search medicine, ingredient, or barcode..."
            }
            className="h-10 ps-9"
          />
        </div>
      </div>

      {/* Main Split: Sidebar Filters + Product Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <CatalogFilters
            value={filters}
            onChange={setFilters}
            onReset={handleReset}
          />
        </aside>

        {/* Products Column */}
        <div className="flex flex-col gap-4 lg:col-span-9">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3">
            <div className="flex items-center gap-3">
              {/* Mobile Filter Sheet Trigger */}
              <Sheet open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
                <SheetTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="gap-1.5 lg:hidden"
                  >
                    <SlidersHorizontal className="size-4" />
                    <span>{isAr ? "تصفية" : "Filters"}</span>
                  </Button>
                </SheetTrigger>
                <SheetContent
                  side={isAr ? "right" : "left"}
                  className="w-[88vw] max-w-sm overflow-y-auto p-4"
                >
                  <SheetHeader className="mb-3 text-start">
                    <SheetTitle>
                      {isAr ? "تصفية النتائج" : "Filter Results"}
                    </SheetTitle>
                  </SheetHeader>
                  <CatalogFilters
                    value={filters}
                    onChange={setFilters}
                    onReset={handleReset}
                    onApply={() => setMobileFilterOpen(false)}
                  />
                </SheetContent>
              </Sheet>

              <p className="text-xs leading-4 text-muted-foreground sm:text-sm">
                {isAr
                  ? `عرض ${filteredProducts.length} من أصل ${baseProducts.length} منتجات`
                  : `Showing ${filteredProducts.length} of ${baseProducts.length} products`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">
                {isAr ? "ترتيب حسب:" : "Sort by:"}
              </span>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="h-9 w-40 text-xs">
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

              <div className="hidden items-center rounded-md border border-border bg-background p-0.5 sm:flex">
                <Button
                  type="button"
                  size="icon-xs"
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  aria-label={isAr ? "عرض شبكة" : "Grid view"}
                  onClick={() => setViewMode("grid")}
                  className="size-7"
                >
                  <LayoutGrid className="size-3.5" />
                </Button>
                <Button
                  type="button"
                  size="icon-xs"
                  variant={viewMode === "list" ? "default" : "ghost"}
                  aria-label={isAr ? "عرض قائمة" : "List view"}
                  onClick={() => setViewMode("list")}
                  className="size-7"
                >
                  <List className="size-3.5" />
                </Button>
              </div>
            </div>
          </div>

          {/* Grid or List */}
          {filteredProducts.length === 0 ? (
            <EmptyStateCard
              icon={<PackageSearch className="size-7" />}
              title={isAr ? "لا توجد منتجات مطابقة" : "No matching products"}
              description={
                isAr
                  ? "جرّب تعديل خيارات التصفية أو مسح البحث للعثور على ما تحتاجه."
                  : "Try adjusting your filters or clearing the search term."
              }
              actionLabel={isAr ? "إعادة ضبط الفلاتر" : "Reset Filters"}
              onAction={handleReset}
            />
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  mobileLayout="horizontal"
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filteredProducts.map((product) => {
                const isRx = product.fulfillmentType === "prescription_required";
                const isReview = product.fulfillmentType === "pharmacy_review";
                return (
                  <Card
                    key={product.id}
                    className="flex-col items-stretch gap-4 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <Link
                        href={`/products/${product.slug}`}
                        className="relative size-24 shrink-0 overflow-hidden rounded-lg border border-border bg-secondary"
                      >
                        {product.imageUrl ? (
                          <Image
                            src={product.imageUrl}
                            alt={product.name[locale]}
                            fill
                            sizes="96px"
                            className="object-cover"
                          />
                        ) : null}
                      </Link>
                      <div className="flex flex-col gap-1.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge
                            variant={
                              isRx
                                ? "info"
                                : isReview
                                  ? "warning"
                                  : "success"
                            }
                          >
                            {isRx
                              ? isAr
                                ? "يصرف بروشتة طبية"
                                : "Prescription Only"
                              : isReview
                                ? isAr
                                  ? "يتطلب مراجعة الصيدلية"
                                  : "Pharmacy Review"
                                : isAr
                                  ? "متاح للشراء المباشر"
                                  : "Direct Purchase"}
                          </Badge>
                          <span className="text-xs font-medium text-info">
                            {product.brandName[locale]}
                          </span>
                        </div>
                        <Link
                          href={`/products/${product.slug}`}
                          className="text-base font-bold text-primary hover:underline"
                        >
                          {product.name[locale]}
                        </Link>
                        {product.activeIngredient ? (
                          <p className="text-xs text-muted-foreground">
                            {product.activeIngredient[locale]}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end">
                      <span className="text-lg font-bold text-primary tabular-nums">
                        {product.price.toFixed(2)} {tc("currency")}
                      </span>
                      {product.inStock &&
                      product.fulfillmentType === "standard" ? (
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => {
                            addToCart(product.id, 1);
                            toast.success(tc("addedToCart"), {
                              description: product.name[locale],
                            });
                          }}
                        >
                          {product.ctaLabel[locale]}
                        </Button>
                      ) : (
                        <Button
                          asChild
                          size="sm"
                          variant={
                            !product.inStock
                              ? "outline"
                              : isRx
                                ? "accent"
                                : "outline"
                          }
                          disabled={!product.inStock}
                        >
                          <Link href={`/products/${product.slug}`}>
                            {product.ctaLabel[locale]}
                          </Link>
                        </Button>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
