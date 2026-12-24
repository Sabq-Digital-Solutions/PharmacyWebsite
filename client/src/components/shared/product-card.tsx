"use client";

import Image from "next/image";
import {
  Ban,
  FileText,
  Heart,
  ShieldAlert,
  ShoppingCart,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useStorefront } from "@/components/shared/storefront-context";
import type { Locale, Product } from "@/types/domain";

interface ProductCardProps {
  product: Product;
  showOfferBadge?: boolean;
  mobileLayout?: "vertical" | "horizontal";
  className?: string;
}

export function ProductCard({
  product,
  showOfferBadge = false,
  mobileLayout = "vertical",
  className = "",
}: ProductCardProps) {
  const tc = useTranslations("common");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const { addToCart, wishlistIds, toggleWishlist } = useStorefront();

  const isWished = wishlistIds.includes(product.id);
  const isRx = product.fulfillmentType === "prescription_required";
  const isReview = product.fulfillmentType === "pharmacy_review";
  const isOut = !product.inStock;
  const hasDiscount = Boolean(
    product.originalPrice && product.originalPrice > product.price
  );

  const handleAction = () => {
    if (isOut) return;
    if (isRx) {
      toast.info(tc("prescriptionRedirect"), {
        description: product.name[locale],
      });
      router.push(`/products/${product.slug}`);
      return;
    }
    if (isReview) {
      toast.warning(tc("reviewRequested"), {
        description: product.name[locale],
      });
      router.push(`/products/${product.slug}`);
      return;
    }
    addToCart(product.id, 1);
    toast.success(tc("addedToCart"), {
      description: product.name[locale],
    });
  };

  const handleWishlist = () => {
    const added = toggleWishlist(product.id);
    if (added) {
      toast.success(tc("addedToWishlist"), { description: product.name[locale] });
    } else {
      toast.info(tc("removedFromWishlist"), { description: product.name[locale] });
    }
  };

  const isHorizontalMobile = mobileLayout === "horizontal";

  return (
    <Card
      className={`${
        isHorizontalMobile
          ? "flex-row items-stretch gap-3 sm:flex-col sm:justify-between"
          : "justify-between gap-3"
      } rounded-xl border border-border bg-card p-3 transition-shadow hover:shadow-md lg:rounded-lg ${className}`}
    >
      {/* Image */}
      <div
        className={`relative overflow-hidden rounded-lg border border-border/60 bg-background ${
          isHorizontalMobile
            ? "aspect-4/5 w-26 shrink-0 self-stretch sm:aspect-square sm:w-full"
            : "aspect-square w-full"
        }`}
      >
        <Link href={`/products/${product.slug}`} className="block size-full">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name[locale]}
              fill
              sizes="(min-width: 1024px) 22vw, 45vw"
              className={`object-cover transition-transform duration-300 hover:scale-105 ${
                isOut ? "opacity-60 grayscale" : ""
              }`}
            />
          ) : null}
        </Link>

        {/* Top Badge (hidden inside image on mobile horizontal since it shows inline matching mob_listing.png) */}
        {showOfferBadge || hasDiscount ? (
          <Badge
            variant="accent"
            className={`pointer-events-none absolute top-2 inset-s-2 rounded-sm px-2 py-0.5 text-[11px] leading-4 font-semibold ${
              isHorizontalMobile ? "hidden sm:inline-flex" : ""
            }`}
          >
            {locale === "ar" ? "عرض خاص" : "Special Offer"}
          </Badge>
        ) : isRx || isReview ? (
          <Badge
            variant={isRx ? "info" : "warning"}
            className={`pointer-events-none absolute top-2 inset-s-2 max-w-[calc(100%-3rem)] truncate rounded-sm px-2 py-0.5 text-[11px] leading-4 font-semibold ${
              isHorizontalMobile ? "hidden sm:inline-flex" : ""
            }`}
          >
            {product.badgeLabel?.[locale]}
          </Badge>
        ) : null}

        {/* Wishlist Toggle */}
        <Button
          type="button"
          variant="outline"
          size="icon-xs"
          aria-label={tc("wishlist")}
          onClick={handleWishlist}
          className={`absolute top-2 inset-e-2 size-7 rounded-full border-border bg-card/95 sm:size-8 ${
            isWished
              ? "text-destructive hover:text-destructive"
              : "text-muted-foreground hover:text-primary"
          }`}
        >
          <Heart className={`size-3.5 sm:size-4 ${isWished ? "fill-current" : ""}`} />
        </Button>
      </div>

      {/* Right / Bottom Wrapper */}
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5">
        {/* Info */}
        <div className="flex flex-1 flex-col gap-1 px-0.5">
          {isHorizontalMobile ? (
            <div className="flex items-center justify-between gap-1.5 sm:hidden">
              <Badge
                variant={
                  isRx ? "info" : isReview ? "warning" : "success"
                }
                className="max-w-[75%] truncate px-2 py-0.5 text-[10px] leading-3.5"
              >
                {isRx
                  ? locale === "ar"
                    ? "يصرف بروشتة طبية"
                    : "Prescription Only"
                  : isReview
                    ? locale === "ar"
                      ? "يتطلب مراجعة الصيدلية"
                      : "Pharmacy Review"
                    : locale === "ar"
                      ? "متاح للشراء المباشر"
                      : "Direct Purchase"}
              </Badge>
              <span
                className={`shrink-0 text-[11px] font-semibold ${
                  isOut ? "text-muted-foreground" : "text-success"
                }`}
              >
                {isOut
                  ? locale === "ar"
                    ? "غير متاح"
                    : "Out"
                  : locale === "ar"
                    ? "متاح"
                    : "In Stock"}
              </span>
            </div>
          ) : null}

          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs leading-4 font-medium text-info">
              {product.brandName[locale]}
            </span>
            <Badge
              variant={
                isOut
                  ? "outline"
                  : isRx
                    ? "info"
                    : isReview
                      ? "warning"
                      : "success"
              }
              className={`shrink-0 px-2 py-0.5 text-[10px] leading-3.5 ${
                isHorizontalMobile ? "hidden sm:inline-flex" : ""
              }`}
            >
              {isOut
                ? locale === "ar"
                  ? "غير متاح"
                  : "Unavailable"
                : isRx
                  ? tc("requiresPrescription")
                  : isReview
                    ? tc("requiresPharmacyReview")
                    : tc("inStock")}
            </Badge>
          </div>

          <Link
            href={`/products/${product.slug}`}
            className={`line-clamp-2 text-sm leading-5 font-semibold text-foreground transition-colors hover:text-primary ${
              isHorizontalMobile ? "sm:min-h-10" : "min-h-10"
            }`}
          >
            {product.name[locale]}
          </Link>

          {product.activeIngredient && !isOut ? (
            <p
              className={`line-clamp-1 text-xs leading-4 text-muted-foreground ${
                isHorizontalMobile ? "hidden sm:block" : ""
              }`}
            >
              {product.activeIngredient[locale]}
            </p>
          ) : null}
        </div>

        {/* Price + Action */}
        <div
          className={`flex px-0.5 ${
            isHorizontalMobile
              ? "flex-row items-center justify-between gap-2 border-t border-border/70 pt-2 sm:flex-col sm:items-stretch sm:gap-2.5 sm:border-t-0 sm:pt-0"
              : "flex-col gap-2.5"
          }`}
        >
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="text-sm leading-5 font-bold text-primary tabular-nums sm:text-base sm:leading-6">
              {product.price.toFixed(2)} {tc("currency")}
            </span>
            {hasDiscount && product.originalPrice ? (
              <span className="text-[11px] leading-4 text-subtle-foreground line-through tabular-nums sm:text-xs">
                {product.originalPrice.toFixed(2)} {tc("currency")}
              </span>
            ) : null}
          </div>

          <Button
            type="button"
            size="sm"
            disabled={isOut}
            variant={
              isOut
                ? "outline"
                : isRx
                  ? "accent"
                  : isReview
                    ? "outline"
                    : "default"
            }
            onClick={handleAction}
            className={`h-9 gap-1.5 text-xs font-semibold sm:h-9.5 sm:w-full ${
              isHorizontalMobile ? "shrink-0 px-3 sm:px-4" : "w-full"
            } ${
              isReview
                ? "border-primary/40 text-primary hover:bg-secondary"
                : ""
            }`}
          >
            {isOut ? (
              <Ban className="size-3.5" />
            ) : isRx ? (
              <FileText className="size-3.5" />
            ) : isReview ? (
              <ShieldAlert className="size-3.5" />
            ) : (
              <ShoppingCart className="size-3.5" />
            )}
            <span className="truncate">{product.ctaLabel[locale]}</span>
          </Button>
        </div>
      </div>
    </Card>
  );
}
