"use client";

import Image from "next/image";
import {
  FileText,
  Layers,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export function HeroSection() {
  const t = useTranslations("home");
  const tc = useTranslations("common");

  const trustItems = [
    { icon: Truck, label: t("trustDelivery") },
    { icon: FileText, label: t("trustPrescription") },
    { icon: Layers, label: t("trustVariety") },
  ];

  return (
    <section className="bg-secondary/50 lg:border-b lg:border-border">
      {/* Mobile Compact Hero Card (< lg) matching Figma Mobile Home */}
      <div className="px-4 pt-4 pb-2 lg:hidden">
        <Card className="gap-4 rounded-xl border border-border bg-card p-4 shadow-xs">
          <div className="grid grid-cols-[minmax(0,1fr)_104px] items-center gap-3">
            <div className="flex min-w-0 flex-col gap-2">
              <Badge
                variant="info"
                className="w-fit gap-1 rounded-full px-2.5 py-0.5 text-[11px] leading-4 font-medium"
              >
                <Truck className="size-3" />
                <span>{tc("deliveryBadge")}</span>
              </Badge>
              <h1 className="text-lg leading-6 font-bold text-primary">
                {t("heroTitleLine1")} {t("heroTitleLine2")}
              </h1>
            </div>
            <div className="relative aspect-square w-26 overflow-hidden rounded-lg border border-border bg-secondary">
              <Image
                src="/images/hero-pharmacy.webp"
                alt={tc("brandName")}
                fill
                priority
                sizes="104px"
                className="object-cover"
              />
            </div>
          </div>

          <p className="text-xs leading-5 text-muted-foreground">
            {t("heroDescription")}
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            <Button asChild variant="accent" size="default" className="h-10.5 w-full text-xs font-semibold">
              <Link href="/categories">
                <ShoppingBag className="size-4" />
                <span>{tc("shopNow")}</span>
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="default"
              className="h-10.5 w-full border-primary/30 text-xs font-semibold text-primary"
            >
              <Link href="/services/prescription">
                <FileText className="size-4" />
                <span>{tc("orderByPrescription")}</span>
              </Link>
            </Button>
          </div>
        </Card>
      </div>

      {/* Desktop Hero (>= lg) matching Figma Desktop Home */}
      <div className="mx-auto hidden max-w-330 px-8 py-12 lg:block">
        <div className="grid grid-cols-12 items-center gap-10">
          {/* Copy Column */}
          <div className="col-span-6 flex flex-col items-start gap-5">
            <Badge
              variant="info"
              className="gap-1.5 rounded-full px-3 py-1 text-xs leading-4 font-semibold"
            >
              <Truck className="size-3.5 text-info" />
              <span>{t("heroEyebrow")}</span>
            </Badge>

            <h1 className="text-[40px] leading-12 font-bold tracking-tight text-primary">
              {t("heroTitleLine1")}
              <br />
              <span className="text-info">{t("heroTitleLine2")}</span>
            </h1>

            <p className="max-w-lg text-base leading-6 text-muted-foreground">
              {t("heroDescription")}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button asChild variant="accent" size="lg" className="h-11 px-7">
                <Link href="/categories">
                  <ShoppingBag className="size-4" />
                  <span>{tc("shopNow")}</span>
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-11 border-primary bg-card px-6 text-primary hover:bg-primary hover:text-primary-foreground"
              >
                <Link href="/services/prescription">
                  <FileText className="size-4" />
                  <span>{tc("orderByPrescription")}</span>
                </Link>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-3 text-xs leading-4 font-medium text-muted-foreground">
              {trustItems.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-center gap-2">
                    <span className="flex size-7 items-center justify-center rounded-full border border-border bg-card text-primary">
                      <Icon className="size-3.5" />
                    </span>
                    <span>{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Visual Column */}
          <div className="col-span-6">
            <div className="relative aspect-4/3 w-full overflow-hidden rounded-xl border border-border bg-card shadow-(--shadow-elevated)">
              <Image
                src="/images/hero-pharmacy.webp"
                alt={tc("brandName")}
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
