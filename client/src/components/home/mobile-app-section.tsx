"use client";

import Image from "next/image";
import { CheckCircle2, Smartphone } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export function MobileAppSection() {
  const t = useTranslations("home");

  const perks = [t("appPerk1"), t("appPerk2"), t("appPerk3"), t("appPerk4")];

  return (
    <section className="border-t border-border bg-background py-8 lg:py-12">
      <div className="mx-auto max-w-330 px-4 sm:px-8">
        <Card className="grid grid-cols-1 items-center gap-8 rounded-xl border border-border bg-card p-6 sm:p-10 lg:grid-cols-12">
          {/* Mockup Column */}
          <div className="flex items-center justify-center lg:order-2 lg:col-span-5">
            <div className="relative aspect-4/3 w-full max-w-md overflow-hidden rounded-xl border border-border bg-secondary">
              <Image
                src="/images/app-mockup.webp"
                alt={t("appTitle")}
                fill
                sizes="(min-width: 1024px) 40vw, 90vw"
                className="object-cover"
              />
            </div>
          </div>

          {/* Copy Column */}
          <div className="flex flex-col items-start gap-4 lg:order-1 lg:col-span-7">
            <Badge variant="info" className="gap-1.5">
              <Smartphone className="size-3.5" />
              <span>{t("appEyebrow")}</span>
            </Badge>

            <h2 className="text-2xl leading-8 font-bold text-primary lg:text-[32px] lg:leading-10">
              {t("appTitle")}
            </h2>

            <p className="text-sm leading-6 text-muted-foreground">
              {t("appDesc")}
            </p>

            <ul className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
              {perks.map((perk) => (
                <li
                  key={perk}
                  className="flex items-center gap-2 text-sm leading-5 font-medium text-foreground"
                >
                  <CheckCircle2 className="size-4 shrink-0 text-success" />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                type="button"
                variant="default"
                size="lg"
                onClick={() => toast.info(t("appStore"))}
                className="h-12 flex-col items-start gap-0 px-5 leading-tight"
              >
                <span className="text-[10px] leading-3 font-normal opacity-85">
                  {t("appStoreTop")}
                </span>
                <span className="text-sm leading-5 font-bold">
                  {t("appStore")}
                </span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => toast.info(t("appGooglePlay"))}
                className="h-12 flex-col items-start gap-0 px-5 leading-tight"
              >
                <span className="text-[10px] leading-3 font-normal opacity-85">
                  {t("appGooglePlayTop")}
                </span>
                <span className="text-sm leading-5 font-bold">
                  {t("appGooglePlay")}
                </span>
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
}
