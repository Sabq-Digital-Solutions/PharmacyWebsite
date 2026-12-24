"use client";

import { FileText, ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

export function FinalCtaSection() {
  const t = useTranslations("home");
  const tc = useTranslations("common");

  return (
    <section className="border-t border-border bg-secondary py-10 lg:py-12">
      <div className="mx-auto flex max-w-330 flex-col items-center gap-4 px-4 text-center sm:px-8">
        <h2 className="text-2xl leading-8 font-bold text-primary lg:text-[32px] lg:leading-10">
          {t("finalCtaTitle")}
        </h2>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground lg:text-base">
          {t("finalCtaDesc")}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button asChild variant="default" size="lg" className="h-11 px-6">
            <Link href="/services/prescription">
              <FileText className="size-4" />
              <span>{tc("orderByPrescription")}</span>
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="h-11 border-primary bg-card px-6 text-primary hover:bg-primary hover:text-primary-foreground"
          >
            <Link href="/services/insurance">
              <ShieldCheck className="size-4" />
              <span>{tc("orderByInsurance")}</span>
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
