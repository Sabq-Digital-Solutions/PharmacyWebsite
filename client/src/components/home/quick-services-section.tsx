"use client";

import {
  ArrowLeft,
  ChevronLeft,
  FileText,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function QuickServicesSection() {
  const t = useTranslations("home");
  const tc = useTranslations("common");

  return (
    <section id="services" className="bg-card py-6 lg:py-12">
      <div className="mx-auto max-w-330 px-4 sm:px-8">
        {/* Mobile Layout (< lg) matching Figma Mobile Home */}
        <div className="flex flex-col gap-3 lg:hidden">
          <h2 className="text-base leading-6 font-bold text-primary">
            {t("servicesTitle")}
          </h2>

          <div className="grid grid-cols-2 gap-3">
            {/* Prescription Navy Card */}
            <Link
              href="/services/prescription"
              className="flex flex-col justify-between gap-3 rounded-xl bg-brand-navy p-4 text-white transition-transform active:scale-[0.98]"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-white">
                  <FileText className="size-5" />
                </span>
                <ArrowLeft className="size-4 text-white/80 ltr:rotate-180" />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-sm leading-5 font-bold">
                  {t("prescriptionCardTitle")}
                </span>
                <span className="text-[11px] leading-4 text-white/80">
                  {t("prescriptionCardMobileDesc")}
                </span>
              </div>
            </Link>

            {/* Insurance White Card */}
            <Link
              href="/services/insurance"
              className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-4 text-foreground transition-transform active:scale-[0.98]"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-lg bg-secondary text-info">
                  <ShieldCheck className="size-5" />
                </span>
                <ArrowLeft className="size-4 text-muted-foreground ltr:rotate-180" />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-sm leading-5 font-bold text-primary">
                  {t("insuranceCardTitle")}
                </span>
                <span className="text-[11px] leading-4 text-muted-foreground">
                  {t("insuranceCardMobileDesc")}
                </span>
              </div>
            </Link>
          </div>

          {/* Mobile Insurance Partners Strip */}
          <Link
            href="/services/insurance"
            className="flex items-center justify-between gap-3 rounded-xl border border-border bg-secondary/70 px-3.5 py-3 transition-colors hover:bg-secondary"
          >
            <div className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-primary">
                <ShieldCheck className="size-4.5" />
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="text-xs leading-4 font-bold text-primary">
                  {t("insuranceStripTitle")}
                </span>
                <span className="text-[11px] leading-4 text-muted-foreground">
                  {t("insuranceStripDesc")}
                </span>
              </div>
            </div>
            <ChevronLeft className="size-4 shrink-0 text-muted-foreground ltr:rotate-180" />
          </Link>
        </div>

        {/* Desktop 2-Column Service Cards (>= lg) matching Figma Desktop 1:267 */}
        <div className="hidden grid-cols-2 gap-6 lg:grid">
          {/* Card A: Prescription Request */}
          <Card className="min-w-0 flex-row items-center gap-6 overflow-hidden rounded-lg border border-border bg-secondary p-6 xl:p-8">
            <div className="flex min-w-0 flex-1 flex-col items-start gap-3">
              <div className="flex size-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <FileText className="size-6" />
              </div>
              <h2 className="text-2xl leading-8 font-semibold text-primary">
                {t("prescriptionCardTitle")}
              </h2>
              <p className="text-sm leading-5.5 text-muted-foreground">
                {t("prescriptionCardDesc")}
              </p>
              <Button asChild variant="default" className="mt-1 h-10 px-5">
                <Link href="/services/prescription">
                  <span>{tc("uploadPrescription")}</span>
                  <Upload className="size-4" />
                </Link>
              </Button>
            </div>
            <div className="hidden size-20 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-primary xl:flex xl:size-24">
              <FileText className="size-10 stroke-[1.5] xl:size-11" />
            </div>
          </Card>

          {/* Card B: Insurance Request */}
          <Card className="min-w-0 flex-row items-center gap-6 overflow-hidden rounded-lg border border-border bg-background p-6 xl:p-8">
            <div className="flex min-w-0 flex-1 flex-col items-start gap-3">
              <div className="flex size-12 items-center justify-center rounded-lg bg-info text-info-foreground">
                <ShieldCheck className="size-6" />
              </div>
              <h2 className="text-2xl leading-8 font-semibold text-primary">
                {t("insuranceCardTitle")}
              </h2>
              <p className="text-sm leading-5.5 text-muted-foreground">
                {t("insuranceCardDesc")}
              </p>
              <Button
                asChild
                variant="outline"
                className="mt-1 h-10 border-info bg-card px-5 text-info hover:bg-info hover:text-info-foreground"
              >
                <Link href="/services/insurance">
                  <span>{tc("startInsurance")}</span>
                  <ShieldCheck className="size-4" />
                </Link>
              </Button>
            </div>
            <div className="hidden size-20 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-info xl:flex xl:size-24">
              <ShieldCheck className="size-10 stroke-[1.5] xl:size-11" />
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
