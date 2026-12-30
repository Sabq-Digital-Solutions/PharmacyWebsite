"use client";

import Image from "next/image";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  ClipboardCheck,
  Headset,
  Package,
} from "lucide-react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { EmptyStateCard } from "@/components/shared/empty-state-card";
import { useStorefront } from "@/components/shared/storefront-context";
import { OrderStatusBadge } from "@/features/orders/order-status-badge";
import { formatDate } from "@/lib/format-date";
import type { Locale, OrderStatus } from "@/types/domain";

const TIMELINE_STEPS: { key: OrderStatus; num: number; ar: string; en: string }[] = [
  { key: "approved", num: 1, ar: "تم تسجيل الطلب", en: "Order Placed" },
  { key: "pending_review", num: 2, ar: "مراجعة الصيدلي", en: "Pharmacist Review" },
  { key: "processing", num: 3, ar: "تجهيز الطلب", en: "Preparing" },
  { key: "out_for_delivery", num: 4, ar: "في الطريق للتوصيل", en: "Out for Delivery" },
  { key: "delivered", num: 5, ar: "تم التوصيل", en: "Delivered" },
];

const STATUS_STEP_INDEX: Record<OrderStatus, number> = {
  pending_review: 1,
  approved: 2,
  processing: 2,
  out_for_delivery: 3,
  delivered: 4,
  cancelled: 0,
  rejected: 1,
};

export function OrderDetailsView({ orderNumber }: { orderNumber: string }) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const { orders } = useStorefront();

  const order = orders.find(
    (o) => o.orderNumber.toLowerCase() === orderNumber.toLowerCase()
  );

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-8">
        <EmptyStateCard
          icon={<Package className="size-7" />}
          title={isAr ? "الطلب غير موجود" : "Order not found"}
          description={isAr ? "تعذر العثور على هذا الطلب." : "Could not find this order."}
          actionLabel={isAr ? "العودة لطلباتي" : "Back to My Orders"}
          actionHref="/orders"
        />
      </div>
    );
  }

  const activeStep = STATUS_STEP_INDEX[order.status];

  return (
    <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-8">
      {/* Top Breadcrumb + Back Link matching Figma 1:18490 */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <PageBreadcrumb
          items={[
            { label: isAr ? "الرئيسية" : "Home", href: "/" },
            { label: isAr ? "طلباتي" : "My Orders", href: "/orders" },
            { label: `#${order.orderNumber}` },
          ]}
        />
        <Link
          href="/orders"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowRight className="size-4 ltr:rotate-180" />
          <span>{isAr ? "العودة إلى طلباتي" : "Back to My Orders"}</span>
        </Link>
      </div>

      {/* Header Card */}
      <Card className="mb-5 flex-col justify-between gap-4 rounded-xl border border-border bg-card p-6 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-2xl font-bold text-primary">
              {isAr ? `طلب #${order.orderNumber}` : `Order #${order.orderNumber}`}
            </h1>
            <OrderStatusBadge status={order.status} locale={locale} />
          </div>
          <p className="text-xs text-muted-foreground">
            {isAr
              ? `تاريخ الطلب: ${formatDate(order.createdAt, locale)} · آخر تحديث: ${formatDate(order.createdAt, locale)}`
              : `Placed: ${formatDate(order.createdAt, locale)} · Last update: ${formatDate(order.createdAt, locale)}`}
          </p>
        </div>

        <Button asChild variant="outline" size="sm" className="gap-1.5 self-start sm:self-auto">
          <Link href="/contact">
            <Headset className="size-4" />
            <span>{isAr ? "تواصل مع الدعم" : "Contact Support"}</span>
          </Link>
        </Button>
      </Card>

      {/* 5-Step Connected Road Timeline matching Figma 1:18490 */}
      <Card className="mb-5 gap-6 rounded-xl border border-border bg-card p-6">
        <h2 className="text-lg font-bold text-primary">
          {isAr ? "تتبع حالة الطلب" : "Track Order Status"}
        </h2>
        <ol className="grid grid-cols-1 sm:grid-cols-5">
          {TIMELINE_STEPS.map((step, idx) => {
            const completed = idx < activeStep;
            const current = idx === activeStep;
            const isLast = idx === TIMELINE_STEPS.length - 1;
            const lineCompleted = idx < activeStep;

            return (
              <li
                key={step.num}
                className="relative flex items-start gap-3.5 pb-6 last:pb-0 sm:flex-col sm:items-center sm:gap-2.5 sm:px-2 sm:pb-0 sm:text-center"
              >
                {/* Horizontal connector line between steps (Desktop >= sm) */}
                {!isLast ? (
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-4.5 inset-s-1/2 z-0 hidden w-full -translate-y-1/2 sm:block ${
                      lineCompleted
                        ? "h-0.5 bg-success"
                        : "border-t-2 border-dashed border-border"
                    }`}
                  />
                ) : null}

                {/* Vertical connector line between steps (Mobile < sm) */}
                {!isLast ? (
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-9 inset-s-4.5 z-0 h-[calc(100%-2.25rem)] -translate-x-1/2 rtl:translate-x-1/2 sm:hidden ${
                      lineCompleted
                        ? "w-0.5 bg-success"
                        : "border-s-2 border-dashed border-border"
                    }`}
                  />
                ) : null}

                <span
                  className={`relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-4 ring-card ${
                    completed
                      ? "bg-success-soft text-success"
                      : current
                        ? "bg-primary text-primary-foreground ring-secondary"
                        : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {completed ? <Check className="size-4" /> : step.num}
                </span>
                <span
                  className={`pt-2 text-xs font-semibold sm:pt-0 ${
                    completed
                      ? "text-success"
                      : current
                        ? "text-primary"
                        : "text-muted-foreground"
                  }`}
                >
                  {isAr ? step.ar : step.en}
                </span>
              </li>
            );
          })}
        </ol>
      </Card>

      {/* Status Callout Banner */}
      {order.status === "rejected" && order.rejectionReason ? (
        <Alert variant="destructive" className="mb-5 rounded-xl p-5">
          <AlertTriangle />
          <AlertTitle className="font-bold">
            {isAr ? "تم رفض الطلب" : "Order Rejected"}
          </AlertTitle>
          <AlertDescription>{order.rejectionReason[locale]}</AlertDescription>
        </Alert>
      ) : order.status === "pending_review" ? (
        <Alert variant="warning" className="mb-5 rounded-xl p-5">
          <ClipboardCheck />
          <AlertTitle className="text-base font-bold">
            {isAr ? "تفاصيل مراجعة الصيدلي" : "Pharmacist Review Details"}
          </AlertTitle>
          <AlertDescription>
            {isAr
              ? "تم تسجيل طلبك بنجاح. يقوم الصيدلي حاليًا بمراجعة الأصناف المطلوبة والمستندات المرفقة للتأكد من التوفر قبل التجهيز."
              : "Your order has been recorded. Our pharmacist is currently reviewing your items and attached prescription."}
          </AlertDescription>
        </Alert>
      ) : null}

      {/* Bottom 8 + 4 Split matching Figma 1:18490 */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <Card className="gap-4 rounded-xl border border-border bg-card p-6 lg:col-span-8">
          <h2 className="text-lg font-bold text-primary">
            {isAr ? "المنتجات المطلوبة" : "Ordered Items"}
          </h2>
          <div className="flex flex-col divide-y divide-border">
            {order.items.map((item) => (
              <div key={item.productId} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                {item.imageUrl ? (
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-lg border border-border bg-background">
                    <Image
                      src={item.imageUrl}
                      alt={item.name[locale]}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                ) : null}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-primary">{item.name[locale]}</p>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {isAr ? "الكمية:" : "Qty:"} {item.quantity} × {item.price.toFixed(2)}{" "}
                    {isAr ? "ج.م" : "EGP"}
                  </p>
                </div>
                {item.prescriptionFileName ? (
                  <Badge variant="info" className="hidden sm:inline-flex">
                    {isAr ? "تم إرفاق الروشتة" : "Rx Attached"}
                  </Badge>
                ) : null}
                <span className="shrink-0 font-bold text-primary tabular-nums">
                  {(item.price * item.quantity).toFixed(2)} {isAr ? "ج.م" : "EGP"}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <div className="flex flex-col gap-5 lg:col-span-4">
          <Card className="gap-3 rounded-xl border border-border bg-card p-6">
            <h2 className="text-lg font-bold text-primary">
              {isAr ? "معلومات الدفع" : "Payment Info"}
            </h2>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{isAr ? "وسيلة الدفع" : "Method"}</span>
              <span className="font-semibold text-primary">
                {order.paymentMethod === "card"
                  ? "Visa"
                  : isAr
                    ? "الدفع عند الاستلام"
                    : "Cash on Delivery"}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{isAr ? "حالة الدفع" : "Status"}</span>
              <span className="font-semibold text-info">
                {order.paymentMethod === "card"
                  ? isAr
                    ? "تم الدفع"
                    : "Paid"
                  : isAr
                    ? "مستحق عند الاستلام"
                    : "Due on delivery"}
              </span>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold">{isAr ? "الإجمالي قبل التوصيل" : "Total"}</span>
              <span className="text-xl font-bold text-primary tabular-nums">
                {order.total.toFixed(2)} {isAr ? "ج.م" : "EGP"}
              </span>
            </div>
          </Card>

          <Card className="gap-3 rounded-xl border border-border bg-card p-6">
            <h2 className="text-lg font-bold text-primary">
              {isAr ? "بيانات التوصيل (السويس)" : "Delivery Details (Suez)"}
            </h2>
            <div className="text-sm">
              <span className="text-xs text-muted-foreground">{isAr ? "رقم الموبايل" : "Phone"}</span>
              <p className="font-mono font-semibold text-primary">{order.phone}</p>
            </div>
            <div className="text-sm">
              <span className="text-xs text-muted-foreground">{isAr ? "العنوان" : "Address"}</span>
              <p className="font-medium text-foreground">
                {order.deliveryDistrict[locale]} — {order.addressLine}
              </p>
            </div>
            {order.customerName ? (
              <div className="text-sm">
                <span className="text-xs text-muted-foreground">{isAr ? "المستلم" : "Recipient"}</span>
                <p className="font-medium text-foreground">{order.customerName}</p>
              </div>
            ) : null}
            {order.deliveryNotes ? (
              <div className="text-sm">
                <span className="text-xs text-muted-foreground">{isAr ? "تعليمات التوصيل" : "Delivery notes"}</span>
                <p className="font-medium text-foreground">{order.deliveryNotes}</p>
              </div>
            ) : null}
          </Card>
        </div>
      </div>
    </div>
  );
}
