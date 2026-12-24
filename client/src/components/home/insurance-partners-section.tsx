"use client";

import { Building2, ShieldCheck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SEED_INSURANCE_PARTNERS } from "@/data/seed";
import type { Locale } from "@/types/domain";

export function InsurancePartnersSection() {
  const t = useTranslations("home");
  const locale = useLocale() as Locale;

  return (
    <section
      id="insurance"
      className="border-t border-border bg-background py-8 lg:py-12"
    >
      <div className="mx-auto max-w-330 px-4 sm:px-8">
        <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end lg:mb-8">
          <div className="flex flex-col gap-2">
            <Badge variant="info" className="w-fit">
              {t("insuranceEyebrow")}
            </Badge>
            <h2 className="text-xl leading-7 font-bold text-primary lg:text-2xl lg:leading-8">
              {t("insuranceTitle")}
            </h2>
            <p className="max-w-2xl text-sm leading-5.5 text-muted-foreground">
              {t("insuranceSubtitle")}
            </p>
          </div>

          <Button asChild variant="outline" size="default" className="shrink-0 border-info bg-card text-info hover:bg-info hover:text-info-foreground">
            <Link href="/services/insurance">
              <ShieldCheck className="size-4" />
              <span>{t("insuranceCta")}</span>
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4">
          {SEED_INSURANCE_PARTNERS.map((partner) => {
            const isCorporate = partner.type === "corporate";
            return (
              <div
                key={partner.id}
                className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:border-info hover:bg-secondary/40"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                  {isCorporate ? (
                    <Building2 className="size-5 text-info" />
                  ) : (
                    <ShieldCheck className="size-5 text-primary" />
                  )}
                </span>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="truncate text-sm leading-5 font-bold text-foreground">
                    {partner.name[locale]}
                  </span>
                  <span className="truncate text-xs leading-4 text-muted-foreground">
                    {partner.subtitle
                      ? partner.subtitle[locale]
                      : partner.name.en}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
