"use client";

import * as React from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { useLocale } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SEED_BRANDS } from "@/data/seed";
import type { Locale } from "@/types/domain";

export interface CatalogFilterState {
  fulfillment: "all" | "standard" | "prescription_required" | "pharmacy_review";
  productType: "all" | "medicine" | "care";
  brandId: string;
  availability: "all" | "in_stock" | "out_of_stock";
  minPrice: string;
  maxPrice: string;
}

export const DEFAULT_CATALOG_FILTERS: CatalogFilterState = {
  fulfillment: "all",
  productType: "all",
  brandId: "all",
  availability: "all",
  minPrice: "",
  maxPrice: "",
};

interface CatalogFiltersProps {
  value: CatalogFilterState;
  onChange: (next: CatalogFilterState) => void;
  onReset: () => void;
  onApply?: () => void;
}

export function CatalogFilters({
  value: applied,
  onChange: commit,
  onReset,
  onApply,
}: CatalogFiltersProps) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const [brandQuery, setBrandQuery] = React.useState("");
  const [draft, setDraft] = React.useState({ applied, value: applied });
  if (draft.applied !== applied) setDraft({ applied, value: applied });
  const value = draft.value;
  const onChange = (next: CatalogFilterState) => setDraft({ applied, value: next });

  const filteredBrands = React.useMemo(() => {
    const q = brandQuery.trim().toLowerCase();
    if (!q) return SEED_BRANDS.slice(0, 6);
    return SEED_BRANDS.filter(
      (b) =>
        b.name.ar.toLowerCase().includes(q) ||
        b.name.en.toLowerCase().includes(q)
    );
  }, [brandQuery]);

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2 text-sm font-bold text-primary">
          <SlidersHorizontal className="size-4" />
          <span>{isAr ? "تصفية النتائج" : "Filter Results"}</span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={() => {
            setDraft({ applied, value: DEFAULT_CATALOG_FILTERS });
            onReset();
          }}
          className="gap-1 text-xs text-muted-foreground hover:text-primary"
        >
          <RotateCcw className="size-3" />
          <span>{isAr ? "مسح الكل" : "Clear All"}</span>
        </Button>
      </div>

      <Accordion
        type="multiple"
        defaultValue={[
          "fulfillment",
          "productType",
          "brand",
          "price",
          "availability",
        ]}
        className="w-full"
      >
        {/* Fulfillment */}
        <AccordionItem value="fulfillment">
          <AccordionTrigger className="py-3 text-sm font-semibold text-foreground">
            {isAr ? "طريقة الصرف" : "Fulfillment Method"}
          </AccordionTrigger>
          <AccordionContent>
            <RadioGroup
              value={value.fulfillment}
              onValueChange={(v) =>
                onChange({
                  ...value,
                  fulfillment: v as CatalogFilterState["fulfillment"],
                })
              }
              className="gap-2.5"
            >
              {[
                { v: "all", ar: "الكل", en: "All" },
                {
                  v: "standard",
                  ar: "متاح للشراء المباشر",
                  en: "Direct Purchase",
                },
                {
                  v: "prescription_required",
                  ar: "يصرف بروشتة طبية",
                  en: "Prescription Required",
                },
                {
                  v: "pharmacy_review",
                  ar: "يتطلب مراجعة الصيدلية",
                  en: "Pharmacist Review",
                },
              ].map((opt) => (
                <div key={opt.v} className="flex items-center gap-2">
                  <RadioGroupItem value={opt.v} id={`ful-${opt.v}`} />
                  <Label
                    htmlFor={`ful-${opt.v}`}
                    className="cursor-pointer text-xs font-normal text-foreground"
                  >
                    {isAr ? opt.ar : opt.en}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </AccordionContent>
        </AccordionItem>

        {/* Product Type */}
        <AccordionItem value="productType">
          <AccordionTrigger className="py-3 text-sm font-semibold text-foreground">
            {isAr ? "نوع المنتج" : "Product Type"}
          </AccordionTrigger>
          <AccordionContent>
            <RadioGroup
              value={value.productType}
              onValueChange={(v) =>
                onChange({
                  ...value,
                  productType: v as CatalogFilterState["productType"],
                })
              }
              className="gap-2.5"
            >
              {[
                { v: "all", ar: "جميع المنتجات", en: "All Products" },
                { v: "medicine", ar: "أدوية", en: "Medicines" },
                {
                  v: "care",
                  ar: "مستحضرات عناية وفيتامينات",
                  en: "Care & Vitamins",
                },
              ].map((opt) => (
                <div key={opt.v} className="flex items-center gap-2">
                  <RadioGroupItem value={opt.v} id={`type-${opt.v}`} />
                  <Label
                    htmlFor={`type-${opt.v}`}
                    className="cursor-pointer text-xs font-normal text-foreground"
                  >
                    {isAr ? opt.ar : opt.en}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </AccordionContent>
        </AccordionItem>

        {/* Brand */}
        <AccordionItem value="brand">
          <AccordionTrigger className="py-3 text-sm font-semibold text-foreground">
            {isAr ? "العلامة التجارية" : "Brand"}
          </AccordionTrigger>
          <AccordionContent className="flex flex-col gap-3">
            <Input
              type="search"
              value={brandQuery}
              onChange={(e) => setBrandQuery(e.target.value)}
              placeholder={isAr ? "ابحث عن علامة تجارية..." : "Search brand..."}
              className="h-9 text-xs"
            />
            <RadioGroup
              value={value.brandId}
              onValueChange={(v) => onChange({ ...value, brandId: v })}
              className="gap-2"
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem value="all" id="brand-all" />
                <Label
                  htmlFor="brand-all"
                  className="cursor-pointer text-xs font-normal"
                >
                  {isAr ? "كل العلامات" : "All Brands"}
                </Label>
              </div>
              {filteredBrands.map((brand) => (
                <div key={brand.id} className="flex items-center gap-2">
                  <RadioGroupItem value={brand.id} id={`flt-${brand.id}`} />
                  <Label
                    htmlFor={`flt-${brand.id}`}
                    className="cursor-pointer text-xs font-normal"
                  >
                    {brand.name[locale]} ({brand.logoText})
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </AccordionContent>
        </AccordionItem>

        {/* Price Range */}
        <AccordionItem value="price">
          <AccordionTrigger className="py-3 text-sm font-semibold text-foreground">
            {isAr ? "نطاق السعر" : "Price Range"}
          </AccordionTrigger>
          <AccordionContent>
            <div className="grid grid-cols-2 gap-2.5">
              <Input
                type="number"
                min={0}
                value={value.minPrice}
                onChange={(e) =>
                  onChange({ ...value, minPrice: e.target.value })
                }
                placeholder={isAr ? "من (ج.م)" : "Min (EGP)"}
                className="h-9 text-xs"
              />
              <Input
                type="number"
                min={0}
                value={value.maxPrice}
                onChange={(e) =>
                  onChange({ ...value, maxPrice: e.target.value })
                }
                placeholder={isAr ? "إلى (ج.م)" : "Max (EGP)"}
                className="h-9 text-xs"
              />
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Availability */}
        <AccordionItem value="availability" className="border-b-0">
          <AccordionTrigger className="py-3 text-sm font-semibold text-foreground">
            {isAr ? "التوفر" : "Availability"}
          </AccordionTrigger>
          <AccordionContent>
            <RadioGroup
              value={value.availability}
              onValueChange={(v) =>
                onChange({
                  ...value,
                  availability: v as CatalogFilterState["availability"],
                })
              }
              className="gap-2.5"
            >
              {[
                { v: "all", ar: "الكل", en: "All" },
                { v: "in_stock", ar: "متاح", en: "In Stock" },
                { v: "out_of_stock", ar: "غير متاح", en: "Out of Stock" },
              ].map((opt) => (
                <div key={opt.v} className="flex items-center gap-2">
                  <RadioGroupItem value={opt.v} id={`avl-${opt.v}`} />
                  <Label
                    htmlFor={`avl-${opt.v}`}
                    className="cursor-pointer text-xs font-normal"
                  >
                    {isAr ? opt.ar : opt.en}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <Button
        type="button"
        variant="default"
        className="w-full"
        onClick={() => {
          commit(value);
          onApply?.();
        }}
      >
        {isAr ? "تطبيق الفلاتر" : "Apply Filters"}
      </Button>
    </div>
  );
}
