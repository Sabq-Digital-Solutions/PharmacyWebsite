"use client";

import { Star } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { SEED_REVIEWS } from "@/data/seed";
import type { Locale } from "@/types/domain";

export function ReviewsSection() {
  const t = useTranslations("home");
  const locale = useLocale() as Locale;

  return (
    <section className="border-t border-border bg-card py-8 lg:py-12">
      <div className="mx-auto max-w-330 px-4 sm:px-8">
        <div className="mb-6 flex flex-col items-center gap-2 text-center lg:mb-8">
          <Badge variant="secondary">{t("reviewsEyebrow")}</Badge>
          <h2 className="text-xl leading-7 font-bold text-primary lg:text-2xl lg:leading-8">
            {t("reviewsTitle")}
          </h2>
          <p className="max-w-2xl text-sm leading-5.5 text-muted-foreground">
            {t("reviewsSubtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {SEED_REVIEWS.map((review) => (
            <Card key={review.id} className="justify-between rounded-lg border border-border bg-background">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-accent">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="size-4 fill-current" />
                    ))}
                  </div>
                  <Badge variant="success">{review.tag[locale]}</Badge>
                </div>
              </CardHeader>
              <CardContent className="flex-1 text-sm leading-6 text-foreground/90">
                «{review.comment[locale]}»
              </CardContent>
              <CardFooter className="gap-3 border-t border-border bg-card">
                <Avatar className="size-10">
                  <AvatarFallback className="bg-secondary font-semibold text-primary">
                    {review.initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <span className="text-sm leading-5 font-semibold text-foreground">
                    {review.customerName[locale]}
                  </span>
                  <span className="text-xs leading-4 text-muted-foreground">
                    {review.district[locale]}
                  </span>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
