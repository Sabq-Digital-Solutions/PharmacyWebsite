"use client";

import {
  FileText,
  Layers,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { useTranslations } from "next-intl";

export function WhyAlOmranSection() {
  const t = useTranslations("home");

  const items = [
    { icon: ShoppingBag, label: t("why1"), mobileSpan: false },
    { icon: FileText, label: t("why2"), mobileSpan: false },
    { icon: ShieldCheck, label: t("why3"), mobileSpan: false },
    { icon: Truck, label: t("why4"), mobileSpan: false },
    {
      icon: Layers,
      label: t("why5"),
      mobileLabel: t("why5Mobile"),
      mobileSpan: true,
    },
  ];

  return (
    <section className="border-t border-border bg-card py-8 lg:py-12">
      <div className="mx-auto max-w-330 px-4 sm:px-8">
        <h2 className="mb-5 text-start text-lg leading-6 font-bold text-primary lg:mb-8 lg:text-center lg:text-[32px] lg:leading-10">
          {t("whyTitle")}
        </h2>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5 lg:gap-4">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className={`flex items-center gap-3 rounded-xl border border-border bg-background p-4 lg:flex-col lg:justify-center lg:rounded-lg lg:p-5 lg:text-center ${
                  item.mobileSpan ? "col-span-2 lg:col-span-1" : ""
                }`}
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-info lg:size-12">
                  <Icon className="size-5 lg:size-6" />
                </span>
                <span className="text-xs leading-5 font-semibold text-primary lg:text-base lg:leading-6">
                  {item.mobileLabel ? (
                    <>
                      <span className="lg:hidden">{item.mobileLabel}</span>
                      <span className="hidden lg:inline">{item.label}</span>
                    </>
                  ) : (
                    item.label
                  )}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
