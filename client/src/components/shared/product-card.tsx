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
  className?: string;
}

export function ProductCard({
  product,
  showOfferBadge = false,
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

  return (
    <Card
      className={`justify-between gap-3 rounded-xl border border-border bg-card p-3 transition-shadow hover:shadow-md lg:rounded-lg ${className}`}
    >
      {/* Image */}
      <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-border/60 bg-background">
        <Link href={`/products/${product.slug}`} className="block size-full">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name[locale]}
              fill
              sizes="(min-width: 1024px) 22vw, 50vw"
              className={`object-cover transition-transform duration-300 hover:scale-105 ${
                isOut ? "opacity-60 grayscale" : ""
              }`}
            />
          ) : null}
        </Link>

        {/* Top Badge */}
        {showOfferBadge || hasDiscount ? (
          <Badge
            variant="accent"
            className="pointer-events-none absolute top-2 inset-s-2 rounded-sm px-2 py-0.5 text-[11px] leading-4 font-semibold"
          >
            {locale === "ar" ? "عرض خاص" : "Special Offer"}
          </Badge>
        ) : isRx || isReview ? (
          <Badge
            variant={isRx ? "info" : "warning"}
            className="pointer-events-none absolute top-2 inset-s-2 max-w-[calc(100%-3rem)] truncate rounded-sm px-2 py-0.5 text-[11px] leading-4 font-semibold"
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
          className={`absolute top-2 inset-e-2 size-8 rounded-full border-border bg-card/95 ${
            isWished
              ? "text-destructive hover:text-destructive"
              : "text-muted-foreground hover:text-primary"
          }`}
        >
          <Heart className={`size-4 ${isWished ? "fill-current" : ""}`} />
        </Button>
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col gap-1.5 px-0.5">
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
            className="shrink-0 px-2 py-0.5 text-[10px] leading-3.5"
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
          className="line-clamp-2 min-h-10 text-sm leading-5 font-semibold text-foreground transition-colors hover:text-primary"
        >
          {product.name[locale]}
        </Link>

        {product.activeIngredient && !isOut ? (
          <p className="line-clamp-1 text-xs leading-4 text-muted-foreground">
            {product.activeIngredient[locale]}
          </p>
        ) : null}
      </div>

      {/* Price + Action */}
      <div className="flex flex-col gap-2.5 px-0.5">
        <div className="flex items-baseline gap-2">
          <span className="text-base leading-6 font-bold text-primary tabular-nums">
            {product.price.toFixed(2)} {tc("currency")}
          </span>
          {hasDiscount && product.originalPrice ? (
            <span className="text-xs leading-4 text-subtle-foreground line-through tabular-nums">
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
          className={`h-9.5 w-full gap-1.5 text-xs font-semibold ${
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
    </Card>
  );
}
