"use client";

import Image from "next/image";
import {
  Baby,
  ChevronLeft,
  Droplets,
  Gem,
  Heart,
  HeartHandshake,
  Leaf,
  Pill,
  Scissors,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { SEED_CATEGORIES } from "@/data/seed";
import type { Locale } from "@/types/domain";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Pill,
  Sparkles,
  Baby,
  Droplets,
  Leaf,
  Scissors,
  ShieldCheck,
  HeartHandshake,
  Gem,
  Heart,
  Stethoscope,
};

export function CategoriesSection() {
  const t = useTranslations("home");
  const tc = useTranslations("common");
  const locale = useLocale() as Locale;

  return (
    <section id="categories" className="border-t border-border bg-background py-8 lg:py-12">
      <div className="mx-auto max-w-330 px-4 sm:px-8">
        {/* Header */}
        <div className="mb-5 flex items-end justify-between gap-4 lg:mb-8">
          <div className="flex flex-col gap-1">
            <h2 className="text-lg leading-6 font-bold text-primary lg:text-2xl lg:leading-8">
              <span className="lg:hidden">{t("categoriesMobileTitle")}</span>
              <span className="hidden lg:inline">{t("categoriesTitle")}</span>
            </h2>
            <p className="hidden text-sm leading-5.5 text-muted-foreground lg:block">
              {t("categoriesSubtitle")}
            </p>
          </div>
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="gap-1 px-2 text-xs font-semibold text-primary hover:bg-secondary lg:border lg:border-border lg:bg-card lg:px-4 lg:text-sm"
          >
            <Link href="/categories">
              <span className="lg:hidden">{tc("viewAll")}</span>
              <span className="hidden lg:inline">{tc("viewAllCategories")}</span>
              <ChevronLeft className="size-4 ltr:rotate-180" />
            </Link>
          </Button>
        </div>

        {/* Mobile Horizontal Pills (< lg) matching Figma Mobile Home */}
        <div className="flex gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:hidden">
          {SEED_CATEGORIES.map((category) => {
            const Icon = ICON_MAP[category.iconName] ?? Pill;
            return (
              <Link
                key={category.id}
                href={`/categories/${category.slug}`}
                className="flex shrink-0 items-center gap-2 rounded-full border border-border bg-card px-2.5 py-1.5 text-xs leading-4 font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-secondary"
              >
                <span className="relative flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-primary">
                  {category.imageUrl ? (
                    <Image
                      src={category.imageUrl}
                      alt={category.name[locale]}
                      fill
                      sizes="28px"
                      className="object-cover"
                    />
                  ) : (
                    <Icon className="size-4" />
                  )}
                </span>
                <span className="whitespace-nowrap">{category.name[locale]}</span>
              </Link>
            );
          })}
        </div>

        {/* Desktop Grid (>= lg) matching Figma Desktop Home */}
        <div className="hidden grid-cols-6 gap-4 lg:grid">
          {SEED_CATEGORIES.map((category) => {
            const Icon = ICON_MAP[category.iconName] ?? Pill;
            return (
              <Link
                key={category.id}
                href={`/categories/${category.slug}`}
                className="group flex flex-col items-center justify-center gap-3 rounded-lg border border-border bg-card p-5 text-center transition-all hover:border-info hover:bg-secondary/60"
              >
                <span className="flex size-12 items-center justify-center rounded-lg bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-6 stroke-[1.75]" />
                </span>
                <span className="text-sm leading-5 font-semibold text-foreground">
                  {category.name[locale]}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
