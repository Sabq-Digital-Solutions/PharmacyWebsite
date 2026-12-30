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
import { Card } from "@/components/ui/card";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { ProductCard } from "@/components/shared/product-card";
import { EmptyStateCard } from "@/components/shared/empty-state-card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { SEED_BRANDS, SEED_CATEGORIES, SEED_PRODUCTS } from "@/data/seed";
import type { Locale } from "@/types/domain";

const PAGE_SIZE = 6;

interface SearchFilterState {
  category: string;
  brand: string;
  purchase: string;
}

const NO_FILTERS: SearchFilterState = { category: "", brand: "", purchase: "" };

/** Category, brand and way of buying; nothing changes until "apply". */
function SearchFilters({
  idPrefix,
  applied,
  onApply,
  matches,
}: {
  idPrefix: string;
  applied: SearchFilterState;
  onApply: (next: SearchFilterState) => void;
  matches: typeof SEED_PRODUCTS;
}) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const [draft, setDraft] = React.useState({ applied, value: applied });
  if (draft.applied !== applied) setDraft({ applied, value: applied });

  const groups: { key: keyof SearchFilterState; title: string; options: { value: string; label: string }[] }[] = [
    {
      key: "category",
      title: isAr ? "القسم" : "Category",
      options: SEED_CATEGORIES.filter((item) => matches.some((p) => p.categoryId === item.id)).map((item) => ({
        value: item.id,
        label: item.name[locale],
      })),
    },
    {
      key: "brand",
      title: isAr ? "البراند" : "Brand",
      options: SEED_BRANDS.filter((item) => matches.some((p) => p.brandId === item.id)).map((item) => ({
        value: item.id,
        label: item.logoText,
      })),
    },
    {
      key: "purchase",
      title: isAr ? "التوفر وطريقة الطلب" : "Availability and ordering",
      options: [
        { value: "standard", label: isAr ? "متاح للشراء المباشر" : "Direct purchase" },
        { value: "prescription_required", label: isAr ? "يتطلب روشتة طبية" : "Needs a prescription" },
      ],
    },
  ];

  return (
    <Card className="gap-4 rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <h2 className="text-sm font-bold text-primary">{isAr ? "تصفية النتائج" : "Filter Results"}</h2>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={() => {
            setDraft({ applied, value: NO_FILTERS });
            onApply(NO_FILTERS);
          }}
        >
          {isAr ? "إعادة ضبط" : "Reset"}
        </Button>
      </div>
      {groups.map((group) =>
        group.options.length ? (
          <div key={group.key} className="flex flex-col gap-2.5 border-b border-border pb-4">
            <h3 className="text-sm font-semibold text-primary">{group.title}</h3>
            <RadioGroup
              value={draft.value[group.key]}
              onValueChange={(value) => setDraft({ applied, value: { ...draft.value, [group.key]: value } })}
              className="gap-2.5"
            >
              {group.options.map((option) => (
                <div key={option.value} className="flex items-center gap-2">
                  <RadioGroupItem value={option.value} id={`${idPrefix}-${group.key}-${option.value}`} />
                  <Label htmlFor={`${idPrefix}-${group.key}-${option.value}`} className="text-xs font-normal">
                    {option.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>
        ) : null,
      )}
      <Button type="button" className="w-full" onClick={() => onApply(draft.value)}>
        {isAr ? "تطبيق الفلاتر" : "Apply Filters"}
      </Button>
    </Card>
  );
}

export function SearchResultsView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";

  // A new search from the header replaces whatever was typed on the page.
  const [search, setSearch] = React.useState({ urlQuery, query: urlQuery });
  if (search.urlQuery !== urlQuery) setSearch({ urlQuery, query: urlQuery });
  const query = search.query;
  const setQuery = (next: string) => setSearch({ urlQuery, query: next });

  const [sortBy, setSortBy] = React.useState("featured");
  const [filters, setFilters] = React.useState(NO_FILTERS);
  const [visible, setVisible] = React.useState(PAGE_SIZE);
  const [mobileFilterOpen, setMobileFilterOpen] = React.useState(false);

  const matches = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SEED_PRODUCTS;
    return SEED_PRODUCTS.filter((p) =>
      `${p.name.ar} ${p.name.en} ${p.brandName.ar} ${p.brandName.en} ${p.activeIngredient?.ar ?? ""} ${p.description.ar} ${p.barcode}`
        .toLowerCase()
        .includes(q),
    );
  }, [query]);

  const results = React.useMemo(() => {
    const list = matches.filter(
      (p) =>
        (!filters.category || p.categoryId === filters.category) &&
        (!filters.brand || p.brandId === filters.brand) &&
        (!filters.purchase || (p.inStock && p.fulfillmentType === filters.purchase)),
    );
    if (sortBy === "price_asc") return list.toSorted((a, b) => a.price - b.price);
    if (sortBy === "price_desc") return list.toSorted((a, b) => b.price - a.price);
    return list;
  }, [matches, filters, sortBy]);

  const applyFilters = (next: SearchFilterState) => {
    setFilters(next);
    setVisible(PAGE_SIZE);
    setMobileFilterOpen(false);
  };
  const handleReset = () => {
    applyFilters(NO_FILTERS);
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

      {/* Phones have no header search on inner pages. */}
      <div className="relative mb-4 lg:hidden">
        <Search className="pointer-events-none absolute top-1/2 inset-s-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label={isAr ? "البحث" : "Search"}
          placeholder={isAr ? "ابحث باسم الدواء أو الماركة..." : "Search medicine or brand..."}
          className="h-11 ps-9"
        />
      </div>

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
            {isAr ? `عرض ${results.length} منتجات لنتيجة البحث` : `Showing ${results.length} products`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-primary">{isAr ? "ترتيب حسب:" : "Sort by:"}</span>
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
            <SheetContent side={isAr ? "right" : "left"} className="w-[88vw] max-w-sm overflow-y-auto p-4">
              <SheetHeader className="mb-3 text-start">
                <SheetTitle>{isAr ? "تصفية النتائج" : "Filter Results"}</SheetTitle>
              </SheetHeader>
              <SearchFilters idPrefix="m" applied={filters} onApply={applyFilters} matches={matches} />
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Results Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <SearchFilters idPrefix="d" applied={filters} onApply={applyFilters} matches={matches} />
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
              {results.slice(0, visible).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  mobileLayout="horizontal"
                />
              ))}
            </div>
          )}
          {results.length > visible ? (
            <div className="mt-6 flex justify-center">
              <Button type="button" variant="outline" onClick={() => setVisible((count) => count + PAGE_SIZE)}>
                {isAr ? "عرض المزيد من النتائج" : "Show more results"}
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
