"use client";

import * as React from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Heart,
  ShieldAlert,
  ShoppingCart,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useStorefront } from "@/components/shared/storefront-context";
import { SEED_FEATURED_PRODUCTS } from "@/data/seed";
import type { Locale, Product } from "@/types/domain";

export function FeaturedProductsSection() {
  const t = useTranslations("home");
  const tc = useTranslations("common");
  const locale = useLocale() as Locale;
  const { addToCart, wishlistIds, toggleWishlist } = useStorefront();
  const scrollRef = React.useRef<HTMLDivElement | null>(null);

  const handleScroll = (direction: "prev" | "next") => {
    const el = scrollRef.current;
    if (!el) return;
    const isRtl = locale === "ar";
    const delta = direction === "next" ? 320 : -320;
    el.scrollBy({ left: isRtl ? -delta : delta, behavior: "smooth" });
  };

  const handleProductAction = (product: Product) => {
    if (product.fulfillmentType === "prescription_required") {
      toast.info(tc("prescriptionRedirect"), {
        description: product.name[locale],
      });
      return;
    }
    if (product.fulfillmentType === "pharmacy_review") {
      toast.warning(tc("reviewRequested"), {
        description: product.name[locale],
      });
      return;
    }
    addToCart(product.id, 1);
    toast.success(tc("addedToCart"), {
      description: product.name[locale],
    });
  };

  const handleWishlist = (product: Product) => {
    const added = toggleWishlist(product.id);
    if (added) {
      toast.success(tc("addedToWishlist"), { description: product.name[locale] });
    } else {
      toast.info(tc("removedFromWishlist"), { description: product.name[locale] });
    }
  };

  return (
    <section id="featured" className="border-t border-border bg-card py-8 lg:py-12">
      <div className="mx-auto max-w-330 px-4 sm:px-8">
        {/* Section Header */}
        <div className="mb-5 flex items-end justify-between gap-4 lg:mb-8">
          <div className="flex flex-col gap-1">
            <h2 className="text-lg leading-6 font-bold text-primary lg:text-2xl lg:leading-8">
              {t("featuredTitle")}
            </h2>
            <p className="text-xs leading-5 text-muted-foreground lg:text-sm lg:leading-5.5">
              <span className="lg:hidden">{t("featuredMobileSubtitle")}</span>
              <span className="hidden lg:inline">{t("featuredSubtitle")}</span>
            </p>
          </div>

          <Button
            asChild
            variant="ghost"
            size="sm"
            className="gap-1 px-2 text-xs font-semibold text-primary lg:hidden"
          >
            <Link href="/categories/medicines">
              <span>{tc("more")}</span>
              <ChevronLeft className="size-4 ltr:rotate-180" />
            </Link>
          </Button>

          <div className="hidden items-center gap-2 lg:flex">
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label={tc("previous")}
              onClick={() => handleScroll("prev")}
            >
              <ChevronRight className="size-4 ltr:rotate-180" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label={tc("next")}
              onClick={() => handleScroll("next")}
            >
              <ChevronLeft className="size-4 ltr:rotate-180" />
            </Button>
          </div>
        </div>

        {/* Horizontal Swipe on Mobile / 5-Column Grid on Desktop */}
        <div
          ref={scrollRef}
          className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:grid lg:grid-cols-5 lg:gap-4 lg:overflow-visible lg:pb-0"
        >
          {SEED_FEATURED_PRODUCTS.map((product) => {
            const isWished = wishlistIds.includes(product.id);
            const isRx = product.fulfillmentType === "prescription_required";
            const isReview = product.fulfillmentType === "pharmacy_review";

            return (
              <Card
                key={product.id}
                className="w-[70%] shrink-0 snap-start justify-between gap-3 rounded-xl border border-border bg-card p-3 transition-shadow hover:shadow-md sm:w-[42%] lg:w-auto lg:rounded-lg"
              >
                {/* Image Slot */}
                <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-border/60 bg-background">
                  <Link href={`/products/${product.slug}`} className="block size-full">
                    {product.imageUrl ? (
                      <Image
                        src={product.imageUrl}
                        alt={product.name[locale]}
                        fill
                        sizes="(min-width: 1024px) 20vw, 70vw"
                        className="object-cover"
                      />
                    ) : null}
                  </Link>

                  {/* Status Pill (Top Start) */}
                  {isRx || isReview ? (
                    <Badge
                      variant={isRx ? "info" : "warning"}
                      className="absolute top-2 inset-s-2 max-w-[calc(100%-3rem)] truncate rounded-sm px-2 py-0.5 text-[11px] leading-4 font-semibold"
                    >
                      {product.badgeLabel?.[locale]}
                    </Badge>
                  ) : null}

                  {/* Wishlist Toggle (Top End) */}
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-xs"
                    aria-label={tc("wishlist")}
                    onClick={() => handleWishlist(product)}
                    className={`absolute top-2 inset-e-2 size-8 rounded-full border-border bg-card/95 ${
                      isWished
                        ? "text-destructive hover:text-destructive"
                        : "text-muted-foreground hover:text-primary"
                    }`}
                  >
                    <Heart
                      className={`size-4 ${isWished ? "fill-current" : ""}`}
                    />
                  </Button>
                </div>

                {/* Details */}
                <div className="flex flex-1 flex-col gap-1.5 px-0.5">
                  <span className="text-xs leading-4 font-medium text-info">
                    {product.brandName[locale]}
                  </span>
                  <Link
                    href={`/products/${product.slug}`}
                    className="line-clamp-2 min-h-10 text-sm leading-5 font-semibold text-foreground transition-colors hover:text-primary"
                  >
                    {product.name[locale]}
                  </Link>
                </div>

                {/* Price + Stock + CTA */}
                <div className="flex flex-col gap-2.5 px-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base leading-6 font-bold text-primary tabular-nums">
                      {product.price.toFixed(2)} {tc("currency")}
                    </span>
                    <Badge
                      variant={isRx ? "info" : isReview ? "warning" : "success"}
                      className="px-2 py-0.5 text-[11px] leading-4"
                    >
                      {isRx
                        ? tc("requiresPrescription")
                        : isReview
                          ? tc("requiresPharmacyReview")
                          : tc("inStock")}
                    </Badge>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    variant={isRx ? "secondary" : isReview ? "outline" : "default"}
                    onClick={() => handleProductAction(product)}
                    className={`h-9.5 w-full gap-1.5 text-xs font-semibold ${
                      isRx
                        ? "border border-info-border text-primary hover:bg-primary hover:text-primary-foreground"
                        : isReview
                          ? "border-primary/40 text-primary hover:bg-secondary"
                          : ""
                    }`}
                  >
                    {isRx ? (
                      <FileText className="size-3.5" />
                    ) : isReview ? (
                      <ShieldAlert className="size-3.5" />
                    ) : (
                      <ShoppingCart className="size-3.5" />
                    )}
                    <span className="truncate">{product.ctaLabel[locale]}</span>
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
