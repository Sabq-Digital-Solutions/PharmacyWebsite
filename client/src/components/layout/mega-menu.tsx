"use client";

import * as React from "react";
import { ChevronDown, LayoutGrid } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { Locale } from "@/types/domain";

const MEGA_MENU_GROUPS = [
  {
    key: "groupHealth" as const,
    items: [
      { href: "/categories/medicines", label: { ar: "الأدوية", en: "Medicines" } },
      {
        href: "/categories/vitamins-nutrition",
        label: { ar: "الفيتامينات والطعام الصحي", en: "Vitamins & Healthy Food" },
      },
      {
        href: "/categories/medical-devices",
        label: { ar: "الأجهزة والمستلزمات الطبية", en: "Medical Devices & Supplies" },
      },
    ],
  },
  {
    key: "groupBeauty" as const,
    items: [
      {
        href: "/categories/skincare-body",
        label: { ar: "العناية بالبشرة والجسم", en: "Skin & Body Care" },
      },
      { href: "/categories/hair-care", label: { ar: "العناية بالشعر", en: "Hair Care" } },
      {
        href: "/categories/cosmetics-accessories",
        label: { ar: "منتجات التجميل والإكسسوارات", en: "Beauty & Accessories" },
      },
    ],
  },
  {
    key: "groupFamily" as const,
    items: [
      {
        href: "/categories/mom-and-baby",
        label: { ar: "العناية بالأم والطفل", en: "Mom & Baby Care" },
      },
      {
        href: "/categories/baby-health",
        label: { ar: "العناية بصحة الأطفال", en: "Baby Health Care" },
      },
      {
        href: "/categories/personal-care",
        label: { ar: "العناية الشخصية واليومية", en: "Personal & Daily Care" },
      },
    ],
  },
];

export function MegaMenu() {
  const t = useTranslations("nav");
  const locale = useLocale() as Locale;
  const [open, setOpen] = React.useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-9 gap-1.5 rounded-md px-3 text-sm font-semibold text-primary hover:bg-secondary hover:text-primary"
        >
          <LayoutGrid className="size-4" />
          <span>{t("allCategories")}</span>
          <ChevronDown
            className={`size-3.5 transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={8}
        className="w-170 max-w-[calc(100vw-2rem)] rounded-lg border border-border bg-popover p-6 shadow-(--shadow-elevated)"
      >
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {MEGA_MENU_GROUPS.map((group) => (
            <div key={group.key} className="flex flex-col gap-3">
              <h3 className="border-b border-border pb-2 text-sm font-bold text-primary">
                {t(group.key)}
              </h3>
              <ul className="flex flex-col gap-2">
                {group.items.map((item) => (
                  <li key={item.label.en}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="block rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-primary"
                    >
                      {item.label[locale]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
