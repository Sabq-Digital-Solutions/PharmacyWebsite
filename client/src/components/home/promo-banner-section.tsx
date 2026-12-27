"use client";

import Image from "next/image";
import { ArrowLeft, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function PromoBannerSection() {
  const t = useTranslations("home");

  return (
    <section id="promo" className="bg-card pb-8 lg:py-12">
      <div className="mx-auto max-w-330 px-4 sm:px-8">
        <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-border bg-brand-navy text-white lg:grid-cols-12">
          {/* Copy Side */}
          <div className="flex flex-col items-start justify-center gap-4 p-6 sm:p-10 lg:col-span-6">
            <Badge
              variant="outline"
              className="gap-1.5 rounded-full border-white/25 bg-white/10 px-3 py-1 text-xs leading-4 font-medium text-white"
            >
              <Sparkles className="size-3.5 text-accent" />
              <span>{t("promoEyebrow")}</span>
            </Badge>

            <h2 className="text-2xl leading-8 font-bold lg:text-[32px] lg:leading-10">
              {t("promoTitle")}
            </h2>

            <p className="max-w-lg text-sm leading-6 text-white/85">
              {t("promoDesc")}
            </p>

            <Button asChild variant="accent" size="lg" className="mt-1 h-11 px-6">
              <Link href="/offers">
                <span>{t("promoCta")}</span>
                <ArrowLeft className="size-4 ltr:rotate-180" />
              </Link>
            </Button>
          </div>

          {/* Image Side */}
          <div className="relative aspect-video w-full lg:col-span-6 lg:aspect-auto lg:min-h-80">
            <Image
              src="/images/promo-daily-care.webp"
              alt={t("promoTitle")}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
