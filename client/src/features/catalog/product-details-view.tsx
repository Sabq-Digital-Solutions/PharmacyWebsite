"use client";

import * as React from "react";
import Image from "next/image";
import {
  Ban,
  ChevronLeft,
  FileText,
  Heart,
  Minus,
  Plus,
  ShieldAlert,
  ShoppingCart,
  Upload,
  ZoomIn,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { ProductCard } from "@/components/shared/product-card";
import { useStorefront } from "@/components/shared/storefront-context";
import { SEED_CATEGORIES, SEED_PRODUCTS } from "@/data/seed";
import { isAcceptedUpload } from "@/lib/validators";
import type { Locale, Product } from "@/types/domain";

export function ProductDetailsView({ product }: { product: Product }) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const tc = useTranslations("common");
  const { addToCart, annotateCartItem, wishlistIds, toggleWishlist } =
    useStorefront();

  const gallery = product.gallery?.length
    ? product.gallery
    : product.imageUrl
      ? [product.imageUrl]
      : [];

  const [activeImage, setActiveImage] = React.useState(gallery[0] ?? "");
  const [quantity, setQuantity] = React.useState(1);
  const [zoomOpen, setZoomOpen] = React.useState(false);
  const [rxModalOpen, setRxModalOpen] = React.useState(false);
  const [reviewModalOpen, setReviewModalOpen] = React.useState(false);
  const [uploadedFileName, setUploadedFileName] = React.useState("");
  const [reviewNotes, setReviewNotes] = React.useState("");

  const category = SEED_CATEGORIES.find((c) => c.id === product.categoryId);
  const related = SEED_PRODUCTS.filter((p) => p.id !== product.id).slice(0, 4);

  const isWished = wishlistIds.includes(product.id);
  const isRx = product.fulfillmentType === "prescription_required";
  const isReview = product.fulfillmentType === "pharmacy_review";
  const isOut = !product.inStock;

  const handlePrimaryAction = () => {
    if (isOut) return;
    if (isRx) {
      setRxModalOpen(true);
      return;
    }
    if (isReview) {
      setReviewModalOpen(true);
      return;
    }
    addToCart(product.id, quantity);
    toast.success(tc("addedToCart"), { description: product.name[locale] });
  };

  const handleRxSubmit = () => {
    if (!uploadedFileName) return;
    addToCart(product.id, quantity);
    annotateCartItem(product.id, {
      prescriptionUploaded: true,
      prescriptionFileName: uploadedFileName,
    });
    setRxModalOpen(false);
    toast.success(
      isAr
        ? "تم رفع الروشتة وإضافة المنتج للسلة للمراجعة"
        : "Prescription uploaded & product added for review"
    );
  };

  const handleReviewSubmit = () => {
    addToCart(product.id, quantity);
    annotateCartItem(product.id, {
      pharmacistNotes: reviewNotes.trim() || undefined,
    });
    setReviewModalOpen(false);
    setReviewNotes("");
    toast.success(
      isAr
        ? "تم إرسال طلب مراجعة الصيدلي بنجاح"
        : "Pharmacist review request sent"
    );
  };

  return (
    <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-8">
      <PageBreadcrumb
        items={[
          { label: isAr ? "الرئيسية" : "Home", href: "/" },
          { label: isAr ? "جميع الأقسام" : "Categories", href: "/categories" },
          ...(category
            ? [
                {
                  label: category.name[locale],
                  href: `/categories/${category.slug}`,
                },
              ]
            : []),
          { label: product.name[locale] },
        ]}
      />

      {/* Top Split matching fig_product.png */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Gallery Column */}
        <div className="flex flex-col gap-3 lg:col-span-6">
          <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-border bg-card">
            {activeImage ? (
              <Image
                src={activeImage}
                alt={product.name[locale]}
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            ) : null}

            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label={tc("wishlist")}
              onClick={() => {
                const added = toggleWishlist(product.id);
                toast[added ? "success" : "info"](
                  added ? tc("addedToWishlist") : tc("removedFromWishlist")
                );
              }}
              className={`absolute top-4 inset-e-4 rounded-full bg-card/95 ${
                isWished ? "text-destructive" : "text-muted-foreground"
              }`}
            >
              <Heart className={`size-4 ${isWished ? "fill-current" : ""}`} />
            </Button>

            {gallery.length > 1 ? (
              <span className="absolute bottom-4 inset-s-4 rounded-full bg-card/95 px-2.5 py-1 font-mono text-xs font-semibold text-primary shadow-sm">
                {gallery.indexOf(activeImage) + 1} / {gallery.length}
              </span>
            ) : null}

            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setZoomOpen(true)}
              className="absolute bottom-4 inset-e-4 gap-1.5 rounded-full bg-card/95 text-foreground shadow-sm"
            >
              <ZoomIn className="size-4" />
              <span>{isAr ? "تكبير الصورة" : "Zoom"}</span>
            </Button>
          </div>

          {gallery.length > 1 ? (
            <div className="grid grid-cols-4 gap-3">
              {gallery.map((img) => (
                <Button
                  key={img}
                  type="button"
                  variant="outline"
                  onClick={() => setActiveImage(img)}
                  className={`relative aspect-square h-auto overflow-hidden rounded-lg p-0 ${
                    activeImage === img
                      ? "border-2 border-primary"
                      : "border-border"
                  }`}
                >
                  <Image
                    src={img}
                    alt={product.name[locale]}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </Button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Info Column */}
        <div className="flex flex-col gap-5 lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={isRx ? "info" : isReview ? "warning" : "success"}>
              {isRx
                ? isAr
                  ? "يصرف بروشتة طبية"
                  : "Prescription Required"
                : isReview
                  ? isAr
                    ? "يتطلب مراجعة الصيدلية"
                    : "Pharmacy Review"
                  : isAr
                    ? "متاح للشراء المباشر"
                    : "Direct Purchase"}
            </Badge>
            <Badge variant={isOut ? "outline" : "success"}>
              {isOut
                ? isAr
                  ? "غير متاح حاليًا"
                  : "Out of Stock"
                : tc("inStock")}
            </Badge>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-info">
              {product.brandName[locale]}
            </span>
            <h1 className="text-2xl leading-8 font-bold text-primary lg:text-[32px] lg:leading-10">
              {product.name[locale]}
            </h1>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-primary tabular-nums">
                {product.price.toFixed(2)} {tc("currency")}
              </span>
              {product.originalPrice && product.originalPrice > product.price ? (
                <span className="text-base text-subtle-foreground line-through tabular-nums">
                  {product.originalPrice.toFixed(2)} {tc("currency")}
                </span>
              ) : null}
            </div>
            <span className="text-xs font-medium text-muted-foreground sm:hidden">
              {isAr ? "التوصيل داخل السويس" : "Delivery in Suez"}
            </span>
          </div>

          {/* Specs Card */}
          <Card className="grid grid-cols-2 gap-4 rounded-xl border border-border bg-card p-4 text-sm">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs text-muted-foreground">
                {isAr ? "المادة الفعالة" : "Active Ingredient"}
              </span>
              <span className="font-semibold text-foreground">
                {product.activeIngredient?.[locale] ?? "—"}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-xs text-muted-foreground">
                {isAr ? "القسم" : "Category"}
              </span>
              <span className="font-semibold text-foreground">
                {category?.name[locale] ?? "—"}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-xs text-muted-foreground">
                {isAr ? "الباركود" : "Barcode"}
              </span>
              <span className="font-mono font-semibold text-foreground">
                {product.barcode}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-xs text-muted-foreground">
                {isAr ? "التوصيل" : "Delivery"}
              </span>
              <span className="font-semibold text-foreground">
                {isAr ? "داخل مدينة السويس" : "Inside Suez City"}
              </span>
            </div>
          </Card>

          {/* Fulfillment Notice Banner matching fig_product_rx.png */}
          {isRx ? (
            <div className="flex items-start gap-2.5 rounded-lg border border-info/25 bg-info-soft px-4 py-3 text-xs leading-5 text-primary">
              <FileText className="mt-0.5 size-4 shrink-0 text-info" />
              <p>
                {isAr
                  ? "هذا المنتج يتطلب تقديم روشتة طبية. يرجى إرسال صورة الروشتة لمراجعة طلبك بواسطة فريق الصيدلية."
                  : "This product requires a medical prescription. Please upload a photo of your prescription for pharmacy review."}
              </p>
            </div>
          ) : isReview ? (
            <div className="flex items-start gap-2.5 rounded-lg border border-warning/25 bg-warning-soft px-4 py-3 text-xs leading-5 text-warning-foreground">
              <ShieldAlert className="mt-0.5 size-4 shrink-0 text-warning" />
              <p>
                {isAr
                  ? "هذا المنتج يتطلب مراجعة الصيدلي المختص قبل تأكيد الصرف والتوصيل."
                  : "This product requires a quick pharmacist review before order confirmation."}
              </p>
            </div>
          ) : null}

          {/* Quantity + CTA (framed card on mobile matching mob_product.png) */}
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0">
            <div className="flex items-center justify-between gap-2 sm:justify-start">
              <span className="text-sm font-semibold text-foreground sm:font-medium sm:text-muted-foreground">
                {isAr ? "الكمية" : "Quantity"}
              </span>
              <div className="inline-flex items-center rounded-md border border-border bg-background lg:bg-card">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={isAr ? "تقليل الكمية" : "Decrease quantity"}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  <Minus className="size-3.5" />
                </Button>
                <span className="min-w-9 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={isAr ? "زيادة الكمية" : "Increase quantity"}
                  disabled={quantity >= product.stockQuantity}
                  onClick={() => setQuantity((q) => q + 1)}
                >
                  <Plus className="size-3.5" />
                </Button>
              </div>
            </div>

            <Button
              type="button"
              size="lg"
              disabled={isOut}
              variant={isOut ? "outline" : isRx ? "accent" : isReview ? "info" : "default"}
              onClick={handlePrimaryAction}
              className="h-12 flex-1 gap-2 text-sm font-bold"
            >
              {isOut ? (
                <Ban className="size-4" />
              ) : isRx ? (
                <FileText className="size-4" />
              ) : isReview ? (
                <ShieldAlert className="size-4" />
              ) : (
                <ShoppingCart className="size-4" />
              )}
              <span>{product.ctaLabel[locale]}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Details Accordions */}
      <section className="mt-12 flex flex-col gap-4">
        <h2 className="text-xl font-bold text-primary">
          {isAr ? "تفاصيل ومعلومات المنتج" : "Product Details & Information"}
        </h2>
        <Card className="rounded-xl border border-border bg-card p-5">
          <Accordion
            type="multiple"
            defaultValue={["desc", "ingredients", "usage", "extra"]}
          >
            <AccordionItem value="desc">
              <AccordionTrigger className="font-semibold">
                {isAr ? "وصف المنتج" : "Description"}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-6 text-muted-foreground">
                {product.description[locale]}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="ingredients">
              <AccordionTrigger className="font-semibold">
                {isAr ? "المكونات الفعالة" : "Active Ingredients"}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-6 text-muted-foreground">
                {product.activeIngredient?.[locale] ?? (isAr ? "غير محدد" : "Not specified")}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="usage">
              <AccordionTrigger className="font-semibold">
                {isAr ? "طريقة الاستخدام" : "Usage Instructions"}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-6 text-muted-foreground">
                {product.usageInstructions?.[locale] ??
                  (isAr
                    ? "يرجى الالتزام بإرشادات الطبيب أو الصيدلي المختص."
                    : "Please follow your doctor or pharmacist instructions.")}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="extra" className="border-b-0">
              <AccordionTrigger className="font-semibold">
                {isAr ? "معلومات إضافية" : "Additional Information"}
              </AccordionTrigger>
              <AccordionContent>
                <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      {isAr ? "العلامة التجارية" : "Brand"}
                    </p>
                    <p className="font-semibold">{product.brandName[locale]}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">
                      {isAr ? "الشكل الصيدلي" : "Form"}
                    </p>
                    <p className="font-semibold">
                      {product.dosageForm?.[locale] ?? "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">
                      {isAr ? "الباركود" : "Barcode"}
                    </p>
                    <p className="font-mono font-semibold">{product.barcode}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">
                      {isAr ? "نطاق التوصيل" : "Delivery Zone"}
                    </p>
                    <p className="font-semibold">
                      {isAr ? "مدينة السويس" : "Suez City"}
                    </p>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </Card>
      </section>

      {/* Related Products */}
      <section className="mt-12 flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-primary">
            {isAr ? "منتجات قد تهمك" : "You May Also Like"}
          </h2>
          <Button asChild variant="ghost" size="sm" className="gap-1 text-info">
            <Link href="/categories/medicines">
              <span>{isAr ? "عرض جميع الأدوية" : "View All Medicines"}</span>
              <ChevronLeft className="size-4 ltr:rotate-180" />
            </Link>
          </Button>
        </div>
        <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:pb-0 lg:grid-cols-4">
          {related.map((item) => (
            <ProductCard
              key={item.id}
              product={item}
              className="w-[72%] shrink-0 snap-start sm:w-auto"
            />
          ))}
        </div>
      </section>

      {/* Image Zoom Dialog */}
      <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
        <DialogContent className="max-w-2xl p-4">
          <DialogHeader>
            <DialogTitle className="text-base">{product.name[locale]}</DialogTitle>
          </DialogHeader>
          <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-background">
            {activeImage ? (
              <Image
                src={activeImage}
                alt={product.name[locale]}
                fill
                sizes="640px"
                className="object-contain"
              />
            ) : null}
          </div>
        </DialogContent>
      </Dialog>

      {/* Prescription Upload Dialog */}
      <Dialog open={rxModalOpen} onOpenChange={setRxModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {isAr ? "رفع الروشتة الطبية" : "Upload Medical Prescription"}
            </DialogTitle>
            <DialogDescription>
              {isAr
                ? "هذا الدواء يصرف بروشتة طبية معتمدة فقط. ارفع صورة واضحة للروشتة."
                : "This medication requires a valid prescription. Upload a clear photo."}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3 py-2">
            <Label htmlFor="rx-file" className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-info bg-info-soft p-6 text-center text-sm text-primary">
              <Upload className="size-6 text-info" />
              <span>
                {uploadedFileName ||
                  (isAr ? "اضغط لاختيار صورة الروشتة (JPG/PNG/PDF)" : "Click to select prescription file")}
              </span>
            </Label>
            <Input
              id="rx-file"
              type="file"
              accept="image/*,.pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file && !isAcceptedUpload(file)) {
                  toast.error(
                    isAr ? "الملف لازم يكون صورة أو PDF بحد أقصى 5 ميجابايت" : "Use an image or PDF up to 5 MB"
                  );
                  e.target.value = "";
                  setUploadedFileName("");
                  return;
                }
                setUploadedFileName(file?.name ?? "");
              }}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRxModalOpen(false)}>
              {tc("cancel")}
            </Button>
            <Button variant="accent" disabled={!uploadedFileName} onClick={handleRxSubmit}>
              {isAr ? "إرسال وإضافة للسلة" : "Submit & Add to Cart"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Pharmacy Review Dialog */}
      <Dialog open={reviewModalOpen} onOpenChange={setReviewModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {isAr ? "طلب مراجعة الصيدلي" : "Request Pharmacist Review"}
            </DialogTitle>
            <DialogDescription>
              {isAr
                ? "سيراجع الصيدلي المختص ملاءمة المنتج لحالتك قبل تأكيد الطلب."
                : "Our pharmacist will review this item for suitability before confirming."}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2 py-2">
            <Label htmlFor="review-notes">
              {isAr ? "ملاحظات للصيدلي (اختياري)" : "Notes for pharmacist (optional)"}
            </Label>
            <Textarea
              id="review-notes"
              value={reviewNotes}
              onChange={(e) => setReviewNotes(e.target.value)}
              placeholder={
                isAr
                  ? "العمر أو أي حساسية دوائية..."
                  : "Age or any known allergies..."
              }
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewModalOpen(false)}>
              {tc("cancel")}
            </Button>
            <Button variant="info" onClick={handleReviewSubmit}>
              {isAr ? "إرسال الطلب" : "Send Request"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
