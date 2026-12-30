"use client";

import * as React from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Headset,
  Info,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  Truck,
  Upload,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { EmptyStateCard } from "@/components/shared/empty-state-card";
import { useStorefront } from "@/components/shared/storefront-context";
import { SEED_PRODUCTS } from "@/data/seed";
import { isAcceptedUpload } from "@/lib/validators";
import type { Locale } from "@/types/domain";

export function CartView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const tc = useTranslations("common");
  const {
    cartItems,
    cartCount,
    updateCartQuantity,
    removeFromCart,
    annotateCartItem,
  } = useStorefront();

  const [removeTargetId, setRemoveTargetId] = React.useState<string | null>(null);
  const [rxTargetId, setRxTargetId] = React.useState<string | null>(null);
  const [reviewInfoOpen, setReviewInfoOpen] = React.useState(false);
  const [rxFileName, setRxFileName] = React.useState("");

  const enrichedItems = cartItems
    .map((item) => {
      const product = SEED_PRODUCTS.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotal = enrichedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return (
    <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-8">
      <PageBreadcrumb
        items={[
          { label: isAr ? "الرئيسية" : "Home", href: "/" },
          { label: isAr ? "سلة التسوق" : "Shopping Cart" },
        ]}
      />

      {/* Header Row matching Figma 1:8680 */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 max-lg:mb-0">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="max-lg:sr-only text-2xl leading-8 font-bold text-primary lg:text-[32px] lg:leading-10">
            {isAr ? "سلة التسوق" : "Shopping Cart"}
          </h1>
          <Badge variant="secondary" className="px-3 py-1 text-xs font-semibold text-primary max-lg:hidden">
            {isAr
              ? `${enrichedItems.length} منتجات (${cartCount} قطع)`
              : `${enrichedItems.length} items (${cartCount} pcs)`}
          </Badge>
        </div>

        <Link
          href="/categories"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline max-lg:hidden"
        >
          <ArrowRight className="size-4 ltr:rotate-180" />
          <span>{isAr ? "متابعة التسوق" : "Continue Shopping"}</span>
        </Link>
      </div>

      {enrichedItems.length === 0 ? (
        <EmptyStateCard
          icon={<ShoppingCart className="size-7" />}
          title={isAr ? "سلة التسوق فارغة" : "Your cart is empty"}
          description={
            isAr
              ? "ابدأ بتصفح الأدوية ومنتجات العناية اليومية أو ارفع صورة الروشتة."
              : "Start browsing medicines and daily care products or upload your prescription."
          }
          actionLabel={isAr ? "تصفح المنتجات" : "Browse Products"}
          actionHref="/categories"
        />
      ) : (
        <>
          {/* Mobile Suez Delivery Notice matching mob_cart.png */}
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-border bg-card px-4 py-3 text-xs leading-5 text-primary lg:hidden">
            <Truck className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>
              {isAr
                ? "التوصيل متاح داخل مدينة السويس فقط — الدفع عند الاستلام أو ببطاقة فيزا"
                : "Delivery inside Suez City only — Cash on Delivery or Visa card"}
            </span>
          </div>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Cart Item Cards (8 cols start) */}
          <div className="flex flex-col gap-4 lg:col-span-8">
            {enrichedItems.map(({ product, quantity, prescriptionUploaded }) => {
              const isRx = product.fulfillmentType === "prescription_required";
              const isReview = product.fulfillmentType === "pharmacy_review";

              return (
                <Card
                  key={product.id}
                  className="flex-col gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-start"
                >
                  <Link
                    href={`/products/${product.slug}`}
                    className="relative size-24 shrink-0 overflow-hidden rounded-lg border border-border bg-background sm:size-28"
                  >
                    {product.imageUrl ? (
                      <Image
                        src={product.imageUrl}
                        alt={product.name[locale]}
                        fill
                        sizes="112px"
                        className="object-cover"
                      />
                    ) : null}
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    {/* Top badges + line total */}
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant={
                              isRx ? "info" : isReview ? "warning" : "success"
                            }
                          >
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
                          <span className="text-xs text-muted-foreground">
                            {product.brandName[locale]}
                          </span>
                        </div>

                        <Link
                          href={`/products/${product.slug}`}
                          className="text-base leading-6 font-bold text-primary hover:underline"
                        >
                          {product.name[locale]}
                        </Link>

                        <p className="text-xs text-muted-foreground">
                          {product.dosageForm?.[locale] ?? ""} ·{" "}
                          {isAr ? "سعر الوحدة:" : "Unit price:"}{" "}
                          {product.price.toFixed(2)} {tc("currency")}
                        </p>
                      </div>

                      <div className="flex flex-col items-end">
                        <span className="text-[11px] text-muted-foreground">
                          {isAr ? "الإجمالي" : "Total"}
                        </span>
                        <span className="text-lg font-bold text-primary tabular-nums">
                          {(product.price * quantity).toFixed(2)} {tc("currency")}
                        </span>
                      </div>
                    </div>

                    {/* Inline Rx / Review Callout matching Figma 1:8680 */}
                    {isRx ? (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-info-border bg-info-soft px-3.5 py-2.5 text-xs">
                        <span className="font-medium text-primary">
                          {prescriptionUploaded
                            ? isAr
                              ? "تم إرفاق صورة الروشتة بنجاح — جاهز للمراجعة."
                              : "Prescription photo attached — ready for review."
                            : isAr
                              ? "يتطلب إرفاق صورة روشتة طبية سارية لمراجعتها من الصيدلي قبل تجهيز الطلب."
                              : "Requires uploading a valid medical prescription for pharmacist review."}
                        </span>
                        <Button
                          type="button"
                          size="xs"
                          variant={prescriptionUploaded ? "success" : "accent"}
                          className="gap-1.5"
                          onClick={() => setRxTargetId(product.id)}
                        >
                          {prescriptionUploaded ? (
                            <CheckCircle2 className="size-3.5" />
                          ) : (
                            <Upload className="size-3.5" />
                          )}
                          <span>
                            {prescriptionUploaded
                              ? isAr
                                ? "تم الإرفاق"
                                : "Attached"
                              : isAr
                                ? "إرفاق الروشتة"
                                : "Attach Rx"}
                          </span>
                        </Button>
                      </div>
                    ) : isReview ? (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-secondary/60 px-3.5 py-2.5 text-xs">
                        <span className="font-medium text-muted-foreground">
                          {isAr
                            ? "يخضع هذا الصنف لمراجعة يدوية من الصيدلي المختص قبل تأكيد الطلب."
                            : "This item undergoes manual pharmacist review before order confirmation."}
                        </span>
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          className="gap-1.5 border-primary/40 bg-card text-primary"
                          onClick={() => setReviewInfoOpen(true)}
                        >
                          <Info className="size-3.5" />
                          <span>{isAr ? "تفاصيل المراجعة" : "Review Details"}</span>
                        </Button>
                      </div>
                    ) : null}

                    {/* Bottom Controls */}
                    <div className="mt-1 flex items-center justify-between pt-1">
                      <div className="inline-flex items-center rounded-md border border-border bg-background">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          aria-label={isAr ? "تقليل الكمية" : "Decrease"}
                          onClick={() => updateCartQuantity(product.id, quantity - 1)}
                        >
                          <Minus className="size-3.5" />
                        </Button>
                        <span className="min-w-8 text-center text-sm font-bold tabular-nums">
                          {quantity}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          aria-label={isAr ? "زيادة الكمية" : "Increase"}
                          disabled={quantity >= product.stockQuantity}
                          onClick={() => updateCartQuantity(product.id, quantity + 1)}
                        >
                          <Plus className="size-3.5" />
                        </Button>
                      </div>

                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        className="gap-1 text-muted-foreground hover:bg-destructive-soft hover:text-destructive-soft-foreground"
                        onClick={() => setRemoveTargetId(product.id)}
                      >
                        <Trash2 className="size-3.5" />
                        <span>{isAr ? "إزالة" : "Remove"}</span>
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Summary Sidebar (4 cols end) matching Figma 1:8680 */}
          <aside className="lg:col-span-4">
            <Card className="sticky top-28 gap-4 rounded-xl border border-border bg-card p-6">
              <h2 className="text-xl font-bold text-primary">
                {isAr ? "ملخص الطلب" : "Order Summary"}
              </h2>

              <Separator />

              <div className="flex flex-col gap-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">
                    {isAr ? "المجموع الفرعي" : "Subtotal"}
                  </span>
                  <span className="font-semibold tabular-nums">
                    {subtotal.toFixed(2)} {tc("currency")}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">
                    {isAr ? "رسوم التوصيل" : "Delivery Fee"}
                  </span>
                  <span className="text-xs font-medium text-muted-foreground">
                    {isAr ? "تُحسب عند إتمام الطلب" : "Calculated at checkout"}
                  </span>
                </div>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-foreground">
                  {isAr ? "الإجمالي قبل التوصيل" : "Total before delivery"}
                </span>
                <span className="text-xl font-bold text-primary tabular-nums">
                  {subtotal.toFixed(2)} {tc("currency")}
                </span>
              </div>

              <div className="flex items-center gap-2 rounded-lg border border-info-border bg-info-soft px-3 py-2.5 text-xs font-medium text-primary">
                <Truck className="size-4 shrink-0 text-info" />
                <span>
                  {isAr
                    ? "خدمة التوصيل متاحة حاليًا داخل مدينة السويس فقط."
                    : "Delivery is currently available inside Suez City only."}
                </span>
              </div>

              {/* Small screens use the sticky bar below instead. */}
              <div className="hidden flex-col gap-2.5 pt-1 lg:flex">
                <Button
                  asChild
                  variant="accent"
                  size="lg"
                  className="h-11 w-full gap-2 font-bold"
                >
                  <Link href="/checkout">
                    <ShoppingBag className="size-4" />
                    <span>{isAr ? "إتمام الطلب" : "Proceed to Checkout"}</span>
                  </Link>
                </Button>
                <Button asChild variant="outline" size="default" className="w-full">
                  <Link href="/categories">
                    {isAr ? "متابعة التسوق" : "Continue Shopping"}
                  </Link>
                </Button>
              </div>

              <Separator />

              <ul className="flex flex-col gap-2 text-xs text-muted-foreground">
                <li className="flex items-center gap-2">
                  <ShieldCheck className="size-4 shrink-0 text-success" />
                  <span>{isAr ? "إتمام طلب آمن وموثوق" : "Secure & trusted checkout"}</span>
                </li>
                <li className="flex items-center gap-2">
                  <ClipboardCheck className="size-4 shrink-0 text-info" />
                  <span>{isAr ? "مراجعة صيدلانية متخصصة عند الحاجة" : "Pharmacist review when needed"}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Headset className="size-4 shrink-0 text-primary" />
                  <span>{isAr ? "دعم العملاء متاح لمتابعة طلبك" : "Customer support ready to help"}</span>
                </li>
              </ul>
            </Card>
          </aside>
        </div>

          {/* Mobile Sticky Checkout Bar above Bottom Nav matching mob_cart.png */}
          <div className="sticky bottom-16 z-30 -mx-4 mt-6 border-t border-border bg-card/95 px-4 py-3 backdrop-blur-md sm:-mx-8 sm:px-8 lg:hidden">
            <Button
              asChild
              variant="default"
              size="lg"
              className="h-12 w-full gap-2 font-bold"
            >
              <Link href="/checkout">
                <span>{isAr ? "متابعة الطلب" : "Proceed to Checkout"}</span>
                <ArrowLeft className="size-4 ltr:rotate-180" />
              </Link>
            </Button>
          </div>
        </>
      )}

      {/* Remove Item Confirmation Dialog */}
      <Dialog
        open={Boolean(removeTargetId)}
        onOpenChange={(open) => !open && setRemoveTargetId(null)}
      >
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>
              {isAr ? "حذف المنتج من السلة؟" : "Remove item from cart?"}
            </DialogTitle>
            <DialogDescription>
              {isAr
                ? "هل أنت متأكد من رغبتك في إزالة هذا المنتج من سلة التسوق؟"
                : "Are you sure you want to remove this item?"}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRemoveTargetId(null)}>
              {tc("cancel")}
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (removeTargetId) removeFromCart(removeTargetId);
                setRemoveTargetId(null);
                toast.info(isAr ? "تم حذف المنتج" : "Item removed");
              }}
            >
              {isAr ? "تأكيد الحذف" : "Confirm Remove"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Prescription Upload Dialog */}
      <Dialog
        open={Boolean(rxTargetId)}
        onOpenChange={(open) => !open && setRxTargetId(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {isAr ? "إرفاق صورة الروشتة الطبية" : "Attach Medical Prescription"}
            </DialogTitle>
            <DialogDescription>
              {isAr
                ? "اختر صورة واضحة للروشتة (JPG / PNG / PDF)."
                : "Select a clear prescription file (JPG / PNG / PDF)."}
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <Label
              htmlFor="cart-rx-file"
              className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed border-info bg-info-soft p-6 text-center text-sm text-primary"
            >
              <FileText className="size-6 text-info" />
              <span>
                {rxFileName || (isAr ? "اضغط لاختيار الملف" : "Click to select file")}
              </span>
            </Label>
            <Input
              id="cart-rx-file"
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
                  setRxFileName("");
                  return;
                }
                setRxFileName(file?.name ?? "");
              }}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRxTargetId(null)}>
              {tc("cancel")}
            </Button>
            <Button
              variant="accent"
              disabled={!rxFileName}
              onClick={() => {
                if (rxTargetId) {
                  annotateCartItem(rxTargetId, {
                    prescriptionUploaded: true,
                    prescriptionFileName: rxFileName,
                  });
                }
                setRxTargetId(null);
                setRxFileName("");
                toast.success(isAr ? "تم إرفاق الروشتة بنجاح" : "Prescription attached");
              }}
            >
              {isAr ? "إرفاق" : "Attach"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Pharmacy Review Details Modal */}
      <Dialog open={reviewInfoOpen} onOpenChange={setReviewInfoOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {isAr ? "تفاصيل مراجعة الصيدلي" : "Pharmacist Review Details"}
            </DialogTitle>
            <DialogDescription>
              {isAr
                ? "بعض الأصناف تتطلب مراجعة سريعة من الصيدلي المختص للتأكد من ملاءمة الجرعة وتجنب أي تعارضات دوائية قبل التجهيز والتوصيل داخل السويس."
                : "Certain items require quick verification by a licensed pharmacist to ensure safe dosage and no interactions prior to dispatch."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => setReviewInfoOpen(false)}>
              {isAr ? "فهمت" : "Got it"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
