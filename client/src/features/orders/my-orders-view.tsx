"use client";

import * as React from "react";
import Image from "next/image";
import { ArrowLeft, Package, RefreshCw, Search } from "lucide-react";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { EmptyStateCard } from "@/components/shared/empty-state-card";
import { useStorefront } from "@/components/shared/storefront-context";
import { OrderStatusBadge } from "@/features/orders/order-status-badge";
import { formatDate } from "@/lib/format-date";
import type { Locale, Order } from "@/types/domain";

export function MyOrdersView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const { orders, addToCart } = useStorefront();

  const [tab, setTab] = React.useState("all");
  const [query, setQuery] = React.useState("");
  const [dateFilter, setDateFilter] = React.useState("all");
  const [sinceDate, setSinceDate] = React.useState("");

  const handleDateFilter = (value: string) => {
    setDateFilter(value);
    const days = value === "30d" ? 30 : value === "90d" ? 90 : 0;
    setSinceDate(
      days ? new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10) : ""
    );
  };

  const activeCount = orders.filter(
    (o) => !["delivered", "cancelled", "rejected"].includes(o.status)
  ).length;
  const deliveredCount = orders.filter((o) => o.status === "delivered").length;

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (tab === "active" && ["delivered", "cancelled", "rejected"].includes(o.status)) {
        return false;
      }
      if (tab === "rejected" && o.status === "cancelled") {
        return true;
      }
      if (tab !== "all" && tab !== "active" && o.status !== tab) {
        return false;
      }
      if (sinceDate && o.createdAt < sinceDate) return false;
      if (!q) return true;
      return o.orderNumber.toLowerCase().includes(q);
    });
  }, [orders, query, sinceDate, tab]);

  const handleReorder = (order: Order) => {
    order.items.forEach((item) => addToCart(item.productId, item.quantity));
    toast.success(
      isAr
        ? `تمت إضافة منتجات الطلب #${order.orderNumber} إلى السلة`
        : `Items from #${order.orderNumber} added to cart`
    );
  };

  return (
    <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-8">
      <PageBreadcrumb
        items={[
          { label: isAr ? "الرئيسية" : "Home", href: "/" },
          { label: isAr ? "طلباتي" : "My Orders" },
        ]}
      />

      {/* Header + 3 KPI Boxes matching Figma 1:15768 */}
      <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex flex-col gap-1">
          <h1 className="max-lg:sr-only text-2xl leading-8 font-bold text-primary lg:text-[32px] lg:leading-10">
            {isAr ? "طلباتي" : "My Orders"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isAr
              ? "تصفح وتابع حالة طلباتك في صيدليات آل عمران."
              : "Browse and track your orders at Al-Omran Pharmacies."}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Card className="items-center gap-0.5 rounded-xl border border-border bg-card px-5 py-3 text-center">
            <span className="text-[11px] text-muted-foreground">{isAr ? "إجمالي الطلبات" : "Total"}</span>
            <span className="text-xl font-bold text-primary tabular-nums">{orders.length}</span>
          </Card>
          <Card className="items-center gap-0.5 rounded-xl border border-border bg-card px-5 py-3 text-center">
            <span className="text-[11px] text-muted-foreground">{isAr ? "الطلبات النشطة" : "Active"}</span>
            <span className="text-xl font-bold text-info tabular-nums">{activeCount}</span>
          </Card>
          <Card className="items-center gap-0.5 rounded-xl border border-border bg-card px-5 py-3 text-center">
            <span className="text-[11px] text-muted-foreground">{isAr ? "المكتملة" : "Completed"}</span>
            <span className="text-xl font-bold text-success tabular-nums">{deliveredCount}</span>
          </Card>
        </div>
      </div>

      {/* Filter Card matching Figma 1:15768 */}
      <Card className="mb-6 gap-4 rounded-xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all", ar: "الكل", en: "All" },
            { id: "active", ar: "النشطة", en: "Active" },
            { id: "pending_review", ar: "قيد المراجعة", en: "Pending Review" },
            { id: "processing", ar: "قيد التجهيز", en: "Processing" },
            { id: "delivered", ar: "تم التوصيل", en: "Delivered" },
            { id: "rejected", ar: "ملغي", en: "Cancelled" },
          ].map((pill) => (
            <Button
              key={pill.id}
              type="button"
              size="sm"
              variant={tab === pill.id ? "default" : "outline"}
              onClick={() => setTab(pill.id)}
              className="h-9 rounded-md px-3.5 text-xs font-semibold"
            >
              {isAr ? pill.ar : pill.en}
            </Button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 inset-e-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isAr ? "ابحث برقم الطلب (مثال: #ALM-2026-1041)..." : "Search order number..."
              }
              className="h-10 pe-10"
            />
          </div>

          <Select value={dateFilter} onValueChange={handleDateFilter}>
            <SelectTrigger className="w-full sm:w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{isAr ? "جميع التواريخ" : "All Dates"}</SelectItem>
              <SelectItem value="30d">{isAr ? "آخر 30 يومًا" : "Last 30 Days"}</SelectItem>
              <SelectItem value="90d">{isAr ? "آخر 3 أشهر" : "Last 3 Months"}</SelectItem>
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setTab("all");
              setQuery("");
              handleDateFilter("all");
            }}
          >
            {isAr ? "مسح الفلاتر" : "Clear Filters"}
          </Button>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyStateCard
          icon={<Package className="size-7" />}
          title={isAr ? "لا توجد طلبات مطابقة" : "No matching orders"}
          description={isAr ? "لا توجد طلبات تحت هذا التصنيف حاليًا." : "No orders match this filter."}
          actionLabel={isAr ? "عرض كل الطلبات" : "Show All Orders"}
          onAction={() => {
            setTab("all");
            setQuery("");
            handleDateFilter("all");
          }}
        />
      ) : (
        <div className="flex flex-col gap-4">
          {filtered.map((order) => (
            <Card
              key={order.id}
              className="gap-4 rounded-xl border border-border bg-card p-5"
            >
              {/* Row Top */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="font-mono text-base font-bold text-primary">
                    #{order.orderNumber}
                  </span>
                  <span>·</span>
                  <span>{formatDate(order.createdAt, locale)}</span>
                  <span>·</span>
                  <span>
                    {order.items.length} {isAr ? "منتجات" : "items"} ({order.itemsCount}{" "}
                    {isAr ? "قطع" : "pcs"})
                  </span>
                </div>
                <OrderStatusBadge status={order.status} locale={locale} />
              </div>

              {/* Row Bottom: Thumbnails + Note + Total + CTA */}
              <div className="flex flex-col justify-between gap-4 border-t border-border/70 pt-4 sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2">
                    {order.items.slice(0, 4).map((item) => (
                      <div
                        key={item.productId}
                        className="relative size-11 overflow-hidden rounded-md border border-border bg-background"
                      >
                        {item.imageUrl ? (
                          <Image
                            src={item.imageUrl}
                            alt={item.name[locale]}
                            fill
                            sizes="44px"
                            className="object-cover"
                          />
                        ) : null}
                      </div>
                    ))}
                  </div>

                  {order.status === "pending_review" ? (
                    <Badge variant="info" className="text-[11px]">
                      {isAr ? "تم إرفاق الروشتة — قيد التحقق اليدوي" : "Rx attached — manual review"}
                    </Badge>
                  ) : order.status === "rejected" ? (
                    <Badge variant="destructive" className="text-[11px]">
                      {isAr ? "تعذر اعتماد الصنف — يرجى التواصل مع الدعم" : "Item rejected — contact support"}
                    </Badge>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                  <div className="flex flex-col sm:items-end">
                    <span className="text-[11px] text-muted-foreground">
                      {order.paymentMethod === "card"
                        ? isAr
                          ? "بطاقة فيزا (Visa) · تم الدفع"
                          : "Visa Card · Paid"
                        : isAr
                          ? "الدفع عند الاستلام"
                          : "Cash on Delivery"}
                    </span>
                    <span className="text-lg font-bold text-primary tabular-nums">
                      {order.total.toFixed(2)} {isAr ? "ج.م" : "EGP"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {order.status === "delivered" ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="gap-1.5"
                        onClick={() => handleReorder(order)}
                      >
                        <RefreshCw className="size-3.5" />
                        <span>{isAr ? "إعادة الطلب" : "Reorder"}</span>
                      </Button>
                    ) : null}
                    <Button asChild variant="default" size="sm" className="gap-1.5">
                      <Link href={`/orders/${order.orderNumber}`}>
                        <span>{isAr ? "عرض التفاصيل" : "View Details"}</span>
                        <ArrowLeft className="size-4 ltr:rotate-180" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
