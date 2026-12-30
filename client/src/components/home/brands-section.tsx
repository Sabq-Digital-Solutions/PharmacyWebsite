"use client";

import { ChevronLeft } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { SEED_BRANDS } from "@/data/seed";
import type { Locale } from "@/types/domain";

/** The six brands the home page features, in reading order. */
const HOME_BRANDS = ["amoun", "pharco", "eva-pharma", "sedico", "la-roche-posay", "cerave"];

export function BrandsSection() {
  const t = useTranslations("home");
  const tc = useTranslations("common");
  const locale = useLocale() as Locale;

  return (
    <section id="brands" className="border-t border-border bg-background py-8 lg:py-12">
      <div className="mx-auto max-w-330 px-4 sm:px-8">
        <div className="mb-5 flex items-end justify-between gap-4 lg:mb-8">
          <div className="flex flex-col gap-1">
            <h2 className="text-lg leading-6 font-bold text-primary lg:text-2xl lg:leading-8">
              {t("brandsTitle")}
            </h2>
            <p className="hidden text-sm leading-5.5 text-muted-foreground lg:block">
              {t("brandsSubtitle")}
            </p>
          </div>

          <Button
            asChild
            variant="ghost"
            size="sm"
            className="gap-1 px-2 text-xs font-semibold text-primary lg:border lg:border-border lg:bg-card lg:px-4 lg:text-sm"
          >
            <Link href="/brands">
              <span className="lg:hidden">{tc("viewAll")}</span>
              <span className="hidden lg:inline">{tc("viewAllBrands")}</span>
              <ChevronLeft className="size-4 ltr:rotate-180" />
            </Link>
          </Button>
        </div>

        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1 lg:grid lg:grid-cols-6 lg:gap-4 lg:overflow-visible">
          {HOME_BRANDS.flatMap((slug) => SEED_BRANDS.filter((brand) => brand.slug === slug)).map((brand) => (
            <Link
              key={brand.id}
              href={`/brands/${brand.slug}`}
              className="flex min-w-32 shrink-0 flex-col items-center justify-center gap-1 rounded-xl border border-border bg-card px-4 py-4 text-center transition-all hover:border-info hover:bg-secondary/60 lg:min-w-0 lg:rounded-lg lg:py-5"
            >
              <span className="text-sm leading-5 font-bold text-primary">
                {brand.name[locale]}
              </span>
              <span className="font-mono text-xs leading-4 text-muted-foreground">
                {brand.logoText}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
