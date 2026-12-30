"use client";

import * as React from "react";
import Image from "next/image";
import { CheckCircle2, Heart, ShoppingCart, Trash2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { EmptyStateCard } from "@/components/shared/empty-state-card";
import { useStorefront } from "@/components/shared/storefront-context";
import { SEED_PRODUCTS } from "@/data/seed";
import type { Locale, Product } from "@/types/domain";

export function WishlistView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const tc = useTranslations("common");
  const { wishlistIds, toggleWishlist, addToCart } = useStorefront();
  const [recentlyAdded, setRecentlyAdded] = React.useState(false);

  const items = SEED_PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  const handleMoveToCart = (product: Product) => {
    addToCart(product.id, 1);
    setRecentlyAdded(true);
    toast.success(tc("addedToCart"), { description: product.name[locale] });
  };

  return (
    <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-8">
      <PageBreadcrumb
        items={[
          { label: isAr ? "الرئيسية" : "Home", href: "/" },
          { label: isAr ? "المفضلة" : "Wishlist" },
        ]}
      />

      {/* Top Header Card matching Figma 1:8429 */}
      <Card className="mb-5 flex-col justify-between gap-4 rounded-xl border border-border bg-card p-6 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
          <h1 className="max-lg:sr-only text-2xl leading-8 font-bold text-primary lg:text-[32px] lg:leading-10">
            {isAr ? "المفضلة" : "My Wishlist"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isAr
              ? `عدد المنتجات المحفوظة: ${items.length} منتج`
              : `Saved products: ${items.length}`}
          </p>
        </div>

        <Button asChild variant="outline" size="default">
          <Link href="/categories">
            {isAr ? "متابعة التسوق" : "Continue Shopping"}
          </Link>
        </Button>
      </Card>

      {/* Success Banner matching Figma 1:8429 */}
      {recentlyAdded ? (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-success/30 bg-success-soft px-4 py-3 text-sm text-success-soft-foreground">
          <div className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="size-4.5 text-success" />
            <span>
              {isAr
                ? "تمت إضافة المنتج إلى سلة التسوق بنجاح."
                : "Product added to your shopping cart."}
            </span>
          </div>
          <Link
            href="/cart"
            className="font-bold text-success underline underline-offset-4"
          >
            {isAr ? "عرض السلة" : "View Cart"}
          </Link>
        </div>
      ) : null}

      {items.length === 0 ? (
        <EmptyStateCard
          icon={<Heart className="size-7" />}
          title={isAr ? "قائمة المفضلة فارغة" : "Your wishlist is empty"}
          description={
            isAr
              ? "أضف المنتجات التي تهمك للرجوع إليها بسهولة لاحقًا."
              : "Save your favorite products here to find them easily later."
          }
          actionLabel={isAr ? "تصفح المنتجات" : "Browse Products"}
          actionHref="/categories"
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((product) => {
            const isRx = product.fulfillmentType === "prescription_required";
            const isOut = !product.inStock;

            return (
              <Card
                key={product.id}
                className="justify-between gap-3 rounded-xl border border-border bg-card p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge
                    variant={isOut ? "outline" : isRx ? "warning" : "success"}
                  >
                    {isOut
                      ? isAr
                        ? "غير متاح"
                        : "Unavailable"
                      : isRx
                        ? isAr
                          ? "يتطلب روشتة"
                          : "Rx Required"
                        : isAr
                          ? "متاح"
                          : "In Stock"}
                  </Badge>

                  <Button
                    type="button"
                    variant="outline"
                    size="icon-xs"
                    aria-label={isAr ? "إزالة من المفضلة" : "Remove"}
                    className="size-8 rounded-md border-border text-destructive hover:bg-destructive-soft"
                    onClick={() => {
                      toggleWishlist(product.id);
                      toast.info(
                        isAr ? "تمت الإزالة من المفضلة" : "Removed from wishlist"
                      );
                    }}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>

                <Link
                  href={`/products/${product.slug}`}
                  className="relative aspect-square w-full overflow-hidden rounded-lg border border-border/60 bg-background"
                >
                  {product.imageUrl ? (
                    <Image
                      src={product.imageUrl}
                      alt={product.name[locale]}
                      fill
                      sizes="(min-width: 1024px) 22vw, 50vw"
                      className={`object-cover ${isOut ? "opacity-60 grayscale" : ""}`}
                    />
                  ) : null}
                </Link>

                <div className="flex flex-1 flex-col gap-1">
                  <span className="text-xs text-muted-foreground">
                    {product.brandName[locale]}
                  </span>
                  <Link
                    href={`/products/${product.slug}`}
                    className="line-clamp-2 min-h-10 text-sm leading-5 font-bold text-primary hover:underline"
                  >
                    {product.name[locale]}
                  </Link>
                </div>

                <Separator />

                <div className="flex flex-col gap-3">
                  <span className="text-base font-bold text-primary tabular-nums">
                    {product.price.toFixed(2)} {tc("currency")}
                  </span>

                  {isRx ? (
                    <Button asChild variant="outline" size="sm" className="w-full border-primary/40 text-primary">
                      <Link href={`/products/${product.slug}`}>
                        {isAr ? "عرض التفاصيل (يتطلب روشتة)" : "View Details (Rx)"}
                      </Link>
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      disabled={isOut}
                      onClick={() => handleMoveToCart(product)}
                      className="w-full gap-1.5"
                    >
                      <ShoppingCart className="size-4" />
                      <span>
                        {isOut
                          ? isAr
                            ? "غير متاح حاليًا"
                            : "Out of Stock"
                          : isAr
                            ? "أضف للسلة"
                            : "Add to Cart"}
                      </span>
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
