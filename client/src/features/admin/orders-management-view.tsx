"use client";

import * as React from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  Download,
  Eye,
  GitMerge,
  LayoutGrid,
  List,
  Search,
  Truck,
} from "lucide-react";
import { Bar, BarChart, XAxis } from "recharts";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { useAdmin } from "@/features/admin/admin-context";
import type { AdminOrder, AdminOrderStatus } from "@/types/admin";
import type { Locale } from "@/types/domain";

type OrdersSubTab = "overview" | "list" | "pharmacist" | "consolidation" | "delivery";

const ORDERS_7D_DATA = [
  { day: "السبت", orders: 142 },
  { day: "الأحد", orders: 178 },
  { day: "الإثنين", orders: 204 },
  { day: "الثلاثاء", orders: 126 },
  { day: "الأربعاء", orders: 238 },
  { day: "الخميس", orders: 268 },
  { day: "الجمعة", orders: 196 },
];

const ORDERS_CHART_CONFIG = {
  orders: { label: "الطلبات", color: "var(--brand-navy)" },
} satisfies ChartConfig;

export function AdminOrdersManagementView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const { orders, updateOrderStatus } = useAdmin();

  const [activeTab, setActiveTab] = React.useState<OrdersSubTab>("overview");
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [selectedOrder, setSelectedOrder] = React.useState<AdminOrder | null>(null);

  const filteredOrders = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  const statusBadge = (s: AdminOrderStatus) => {
    switch (s) {
      case "pending_pharmacist":
        return <Badge variant="warning">{isAr ? "بانتظار مراجعة الصيدلي" : "Pharmacist Review"}</Badge>;
      case "pending_insurance":
        return <Badge variant="info">{isAr ? "بانتظار مراجعة التأمين" : "Insurance Review"}</Badge>;
      case "consolidating":
        return <Badge variant="accent">{isAr ? "قيد التجميع بين الفروع" : "Consolidating"}</Badge>;
      case "preparing":
        return <Badge variant="secondary">{isAr ? "قيد التجهيز" : "Preparing"}</Badge>;
      case "out_for_delivery":
        return <Badge variant="info">{isAr ? "قيد التوصيل" : "Out for Delivery"}</Badge>;
      case "delivered":
        return <Badge variant="success">{isAr ? "مكتمل" : "Delivered"}</Badge>;
      case "cancelled":
        return <Badge variant="destructive">{isAr ? "ملغى" : "Cancelled"}</Badge>;
      default:
        return <Badge variant="outline">{isAr ? "جديد" : "New"}</Badge>;
    }
  };

  return (
    <div className="mx-auto flex max-w-350 flex-col gap-5">
      {/* Header matching Figma 28:22325 */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>{isAr ? "لوحة التحكم" : "Dashboard"}</span>
            <span>›</span>
            <span className="font-semibold text-primary">
              {isAr ? "إدارة الطلبات" : "Orders Management"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl leading-8 font-bold text-primary">
              {isAr ? "إدارة الطلبات" : "Orders Management"}
            </h1>
            <Badge variant="info">
              {isAr
                ? "التوصيل داخل السويس فقط • شحنة واحدة مكتملة"
                : "Suez City Delivery • Single Complete Shipment"}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {isAr
              ? "مركز عمليات طلبات الموقع الإلكتروني (زائر / مسجل) من التسجيل والمراجعة الصيدلانية وتخصيص الفروع حتى التغليف والتسليم."
              : "Web order operations hub from intake, pharmacist review, and branch consolidation to delivery."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => toast.success(isAr ? "تم تصدير سجل الطلبات" : "Orders exported")}
          >
            <Download className="size-4" />
            <span>{isAr ? "تصدير الطلبات" : "Export"}</span>
          </Button>
          <Button
            type="button"
            variant="default"
            size="sm"
            className="gap-1.5 font-semibold"
            onClick={() => setActiveTab("list")}
          >
            <List className="size-4" />
            <span>{isAr ? "عرض الطلبات" : "All Orders"}</span>
          </Button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        {(
          [
            { id: "overview", ar: "نظرة عامة", en: "Overview", icon: LayoutGrid },
            { id: "list", ar: "قائمة الطلبات", en: "Orders List", icon: List },
            { id: "pharmacist", ar: "مراجعة الصيدلي", en: "Pharmacist Queue", icon: ClipboardCheck },
            { id: "consolidation", ar: "التخصيص والتجميع", en: "Consolidation", icon: GitMerge },
            { id: "delivery", ar: "التجهيز والتوصيل", en: "Fulfillment & Delivery", icon: Truck },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          return (
            <Button
              key={tab.id}
              type="button"
              size="sm"
              variant={activeTab === tab.id ? "default" : "outline"}
              className="gap-1.5"
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon className="size-3.5" />
              <span>{isAr ? tab.ar : tab.en}</span>
            </Button>
          );
        })}
      </div>

      {/* TAB 1: ORDERS OVERVIEW (matching dash_orders.png) */}
      {activeTab === "overview" ? (
        <>
          {/* 10 Operational KPI Cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {[
              { label: isAr ? "إجمالي الطلبات" : "Total Orders", val: "1,428", sub: isAr ? "طلبات الموقع الإلكتروني فقط" : "Web orders only", cls: "text-primary" },
              { label: isAr ? "طلبات جديدة" : "New Orders", val: "18", sub: isAr ? "بانتظار الفحص والإسناد" : "Awaiting assignment", cls: "text-info" },
              { label: isAr ? "بانتظار مراجعة الصيدلي" : "Pharmacist Queue", val: "12", sub: isAr ? "وصفات مرفوعة من السلة" : "Uploaded prescriptions", cls: "text-warning" },
              { label: isAr ? "بانتظار مراجعة التأمين" : "Insurance Queue", val: "7", sub: isAr ? "مراجعة يدوية لخدمة العملاء" : "Manual CS review", cls: "text-warning" },
              { label: isAr ? "قيد تجهيز المخزون" : "Stock Allocation", val: "15", sub: isAr ? "تخصيص فروع أو أقل فروع" : "Branch allocation", cls: "text-primary" },
              { label: isAr ? "بانتظار اكتمال التجميع" : "Awaiting Consolidation", val: "9", sub: isAr ? "تحويلات داخلية نحو فرع التجميع" : "Internal transfers", cls: "text-info" },
              { label: isAr ? "قيد التجهيز" : "Preparing", val: "14", sub: isAr ? "التقاط وتغليف بالفرع" : "Picking & packing", cls: "text-primary" },
              { label: isAr ? "قيد التوصيل" : "Out for Delivery", val: "11", sub: isAr ? "داخل نطاق السويس" : "Inside Suez City", cls: "text-info" },
              { label: isAr ? "طلبات مكتملة" : "Completed", val: "1,334", sub: isAr ? "تم تسليمها بشحنة واحدة" : "Delivered complete", cls: "text-success" },
              { label: isAr ? "طلبات تحتاج متابعة" : "Needs Follow-up", val: "8", sub: isAr ? "استثناءات، إلغاء، أو مرتجعات" : "Exceptions & returns", cls: "text-destructive" },
            ].map((k) => (
              <Card key={k.label} className="gap-1 rounded-xl border border-border bg-card p-4">
                <span className="text-xs font-medium text-muted-foreground">{k.label}</span>
                <span className={`font-mono text-2xl font-bold ${k.cls}`}>{k.val}</span>
                <span className="text-[11px] text-subtle-foreground">{k.sub}</span>
              </Card>
            ))}
          </div>

          {/* 3-Column Analytics Row */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* 7-day trend */}
            <Card className="gap-3 rounded-xl border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-primary">
                  {isAr ? "اتجاه الطلبات (آخر 7 أيام)" : "Order Trend (7 Days)"}
                </h2>
                <span className="text-[11px] text-muted-foreground">
                  {isAr ? "متوسط السلة: 384 ج.م" : "AOV: 384 EGP"}
                </span>
              </div>
              <ChartContainer config={ORDERS_CHART_CONFIG} className="h-44 w-full">
                <BarChart data={ORDERS_7D_DATA}>
                  <XAxis dataKey="day" tickLine={false} axisLine={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="orders" fill="var(--brand-blue)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </Card>

            {/* Payment & Source split */}
            <Card className="justify-between gap-4 rounded-xl border border-border bg-card p-5">
              <h2 className="text-sm font-bold text-primary">
                {isAr ? "توزيع الطلبات (الدفع والمصدر)" : "Payment & Customer Split"}
              </h2>
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>{isAr ? "الدفع عند الاستلام (COD)" : "Cash on Delivery"}</span>
                    <span className="font-mono text-primary">68% (971)</span>
                  </div>
                  <Progress value={68} className="h-2" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>{isAr ? "بطاقة فيزا (Visa)" : "Visa Card"}</span>
                    <span className="font-mono text-info">32% (457)</span>
                  </div>
                  <Progress value={32} className="h-2" />
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-3 text-xs font-semibold">
                <span className="text-primary">{isAr ? "عملاء مسجلون: 74%" : "Registered: 74%"}</span>
                <span className="text-muted-foreground">{isAr ? "زوار (Guest): 26%" : "Guests: 26%"}</span>
              </div>
            </Card>

            {/* By Consolidation Branch */}
            <Card className="gap-3 rounded-xl border border-border bg-card p-5">
              <h2 className="text-sm font-bold text-primary">
                {isAr ? "الطلبات حسب فرع التجميع" : "Orders by Consolidation Branch"}
              </h2>
              <div className="flex flex-col gap-2.5 text-xs">
                {[
                  ["فرع شارع الجيش", 492],
                  ["فرع حي الأربعين", 348],
                  ["فرع بورتوفيق", 224],
                  ["فرع مدينة فيصل", 210],
                  ["فرع السلام", 154],
                ].map(([name, cnt]) => (
                  <div key={String(name)} className="flex items-center justify-between border-b border-border/60 pb-2 last:border-0 last:pb-0">
                    <span className="font-semibold text-foreground">{name}</span>
                    <span className="font-mono font-bold text-primary">
                      {cnt} {isAr ? "طلب" : "orders"}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Instant Operational Alerts Grid */}
          <Card className="gap-4 rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-primary">
                {isAr ? "تنبيهات العمليات الفورية" : "Instant Operational Queues"}
              </h2>
              <span className="text-xs text-muted-foreground">
                {isAr ? "اضغط على أي تنبيه للانتقال لمسار العمل المختص" : "Click any queue to open"}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { label: isAr ? "طلبات جديدة بانتظار الإسناد" : "New awaiting assignment", count: 18, variant: "info" as const, tab: "list" as const },
                { label: isAr ? "بانتظار مراجعة الصيدلي" : "Awaiting pharmacist review", count: 12, variant: "warning" as const, tab: "pharmacist" as const },
                { label: isAr ? "بانتظار مراجعة التأمين اليدوية" : "Manual insurance review", count: 7, variant: "warning" as const, tab: "list" as const },
                { label: isAr ? "بانتظار اكتمال التجميع" : "Awaiting consolidation", count: 9, variant: "info" as const, tab: "consolidation" as const },
                { label: isAr ? "طلبات جاهزة للتجهيز" : "Ready for picking", count: 14, variant: "success" as const, tab: "delivery" as const },
                { label: isAr ? "طلبات بانتظار الشحن / التوصيل" : "Ready for dispatch", count: 6, variant: "info" as const, tab: "delivery" as const },
              ].map((q) => (
                <Button
                  key={q.label}
                  type="button"
                  variant="outline"
                  onClick={() => setActiveTab(q.tab)}
                  className="h-auto justify-between rounded-xl px-4 py-3 text-xs font-semibold hover:border-info hover:bg-secondary/40"
                >
                  <span>{q.label}</span>
                  <Badge variant={q.variant} className="font-mono">
                    {q.count}
                  </Badge>
                </Button>
              ))}
            </div>
          </Card>
        </>
      ) : null}

      {/* TAB 2: ORDERS LIST */}
      {activeTab === "list" ? (
        <>
          <Card className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-3">
            <div className="relative sm:col-span-2">
              <Search className="pointer-events-none absolute top-1/2 inset-s-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={isAr ? "ابحث برقم الطلب، اسم العميل، أو الموبايل..." : "Search order #, customer, phone..."}
                className="ps-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{isAr ? "كل الحالات" : "All Statuses"}</SelectItem>
                <SelectItem value="pending_pharmacist">{isAr ? "بانتظار الصيدلي" : "Pharmacist Review"}</SelectItem>
                <SelectItem value="pending_insurance">{isAr ? "بانتظار التأمين" : "Insurance Review"}</SelectItem>
                <SelectItem value="consolidating">{isAr ? "قيد التجميع" : "Consolidating"}</SelectItem>
                <SelectItem value="preparing">{isAr ? "قيد التجهيز" : "Preparing"}</SelectItem>
                <SelectItem value="out_for_delivery">{isAr ? "قيد التوصيل" : "Out for Delivery"}</SelectItem>
                <SelectItem value="delivered">{isAr ? "مكتمل" : "Delivered"}</SelectItem>
              </SelectContent>
            </Select>
          </Card>

          <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{isAr ? "رقم الطلب" : "Order #"}</TableHead>
                    <TableHead>{isAr ? "العميل" : "Customer"}</TableHead>
                    <TableHead>{isAr ? "الفرع" : "Branch"}</TableHead>
                    <TableHead>{isAr ? "الأصناف / الإجمالي" : "Items / Total"}</TableHead>
                    <TableHead>{isAr ? "الدفع" : "Payment"}</TableHead>
                    <TableHead>{isAr ? "المسؤول" : "Assigned"}</TableHead>
                    <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                    <TableHead>{isAr ? "إجراء" : "Action"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.map((o) => (
                    <TableRow key={o.id}>
                      <TableCell className="font-mono text-xs font-bold text-primary">
                        #{o.orderNumber}
                      </TableCell>
                      <TableCell>
                        <p className="text-xs font-bold">{o.customerName}</p>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {o.customerPhone} • {o.customerType === "guest" ? (isAr ? "زائر" : "Guest") : isAr ? "مسجل" : "Registered"}
                        </p>
                      </TableCell>
                      <TableCell className="text-xs">{o.branchName}</TableCell>
                      <TableCell className="font-mono text-xs font-bold text-primary">
                        {o.total} EGP ({o.itemsCount})
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{o.paymentMethod === "visa" ? "Visa" : "COD"}</Badge>
                      </TableCell>
                      <TableCell className="text-xs">{o.assignedTo}</TableCell>
                      <TableCell>{statusBadge(o.status)}</TableCell>
                      <TableCell>
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          className="gap-1"
                          onClick={() => setSelectedOrder(o)}
                        >
                          <Eye className="size-3.5" />
                          <span>{isAr ? "التفاصيل" : "View"}</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </>
      ) : null}

      {/* TAB 3: PHARMACIST RX REVIEW QUEUE */}
      {activeTab === "pharmacist" ? (
        <Card className="gap-4 rounded-xl border border-border bg-card p-5">
          <h2 className="text-base font-bold text-primary">
            {isAr ? "قائمة مراجعة الصيدلي للوصفات الطبية" : "Pharmacist Prescription Review Queue"}
          </h2>
          <div className="flex flex-col gap-3">
            {orders
              .filter((o) => o.requiresRx)
              .map((o) => (
                <div
                  key={o.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-4"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-primary">#{o.orderNumber}</span>
                      {statusBadge(o.status)}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {o.customerName} • {o.branchName} • {o.total} EGP
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="xs"
                      variant="success"
                      className="gap-1"
                      onClick={() => {
                        updateOrderStatus(o.id, "preparing");
                        toast.success(isAr ? "تم اعتماد الوصفة وتحويل الطلب للتجهيز" : "Rx approved");
                      }}
                    >
                      <CheckCircle2 className="size-3.5" />
                      <span>{isAr ? "اعتماد الوصفة" : "Approve Rx"}</span>
                    </Button>
                    <Button type="button" size="xs" variant="outline" onClick={() => setSelectedOrder(o)}>
                      {isAr ? "معاينة المستند" : "Inspect"}
                    </Button>
                  </div>
                </div>
              ))}
          </div>
        </Card>
      ) : null}

      {/* TAB 4: MULTI-BRANCH CONSOLIDATION */}
      {activeTab === "consolidation" ? (
        <Card className="gap-4 rounded-xl border border-border bg-card p-5">
          <h2 className="text-base font-bold text-primary">
            {isAr ? "تجميع مخزون الطلبات من فروع السويس" : "Multi-Branch Order Consolidation"}
          </h2>
          <div className="flex flex-col gap-3">
            {orders
              .filter((o) => o.status === "consolidating" || o.consolidationBranches)
              .map((o) => (
                <div
                  key={o.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-info-border bg-info-soft p-4"
                >
                  <div>
                    <p className="font-mono text-sm font-bold text-primary">
                      #{o.orderNumber} — {o.customerName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {isAr ? "الفروع المشاركة:" : "Source branches:"}{" "}
                      {(o.consolidationBranches ?? [o.branchName]).join(" + ")}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      updateOrderStatus(o.id, "preparing");
                      toast.success(isAr ? "اكتمل التجميع وتم التحويل للتغليف" : "Consolidation completed");
                    }}
                  >
                    {isAr ? "تأكيد اكتمال التجميع" : "Mark Consolidated"}
                  </Button>
                </div>
              ))}
          </div>
        </Card>
      ) : null}

      {/* TAB 5: FULFILLMENT & DELIVERY */}
      {activeTab === "delivery" ? (
        <Card className="gap-4 rounded-xl border border-border bg-card p-5">
          <h2 className="text-base font-bold text-primary">
            {isAr ? "قائمة التجهيز والتوصيل داخل السويس" : "Picking, Packing & Suez Delivery"}
          </h2>
          <div className="flex flex-col gap-3">
            {orders
              .filter((o) => ["preparing", "out_for_delivery"].includes(o.status))
              .map((o) => (
                <div
                  key={o.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-primary">#{o.orderNumber}</span>
                      {statusBadge(o.status)}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {o.customerName} • {o.district} • {o.paymentMethod === "visa" ? "Visa" : "COD"}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="xs"
                    variant={o.status === "preparing" ? "accent" : "success"}
                    onClick={() => {
                      const next = o.status === "preparing" ? "out_for_delivery" : "delivered";
                      updateOrderStatus(o.id, next);
                      toast.success(
                        next === "out_for_delivery"
                          ? isAr
                            ? "خرج الطلب للتوصيل"
                            : "Dispatched"
                          : isAr
                            ? "تم تسليم الطلب للعميل"
                            : "Marked delivered"
                      );
                    }}
                  >
                    {o.status === "preparing"
                      ? isAr
                        ? "تسليم للمندوب"
                        : "Dispatch Courier"
                      : isAr
                        ? "تأكيد التسليم"
                        : "Confirm Delivery"}
                  </Button>
                </div>
              ))}
          </div>
        </Card>
      ) : null}

      {/* 5-Tab Order Details Modal (28:23400 .. 28:24417) */}
      <Dialog open={Boolean(selectedOrder)} onOpenChange={(o) => !o && setSelectedOrder(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-mono">#{selectedOrder?.orderNumber}</DialogTitle>
            <DialogDescription>
              {selectedOrder?.customerName} • {selectedOrder?.district}
            </DialogDescription>
          </DialogHeader>
          {selectedOrder ? (
            <Tabs defaultValue="overview">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="overview">{isAr ? "نظرة عامة" : "Overview"}</TabsTrigger>
                <TabsTrigger value="items">{isAr ? "المنتجات" : "Items"}</TabsTrigger>
                <TabsTrigger value="rx">{isAr ? "الوصفة" : "Rx"}</TabsTrigger>
                <TabsTrigger value="ins">{isAr ? "التأمين" : "Insurance"}</TabsTrigger>
                <TabsTrigger value="timeline">{isAr ? "السجل" : "Timeline"}</TabsTrigger>
              </TabsList>
              <TabsContent value="overview" className="grid grid-cols-2 gap-3 pt-3 text-xs">
                <div className="rounded-lg border border-border p-3">
                  <span className="text-muted-foreground">{isAr ? "الحالة" : "Status"}</span>
                  <div className="mt-1">{statusBadge(selectedOrder.status)}</div>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <span className="text-muted-foreground">{isAr ? "الإجمالي" : "Total"}</span>
                  <p className="mt-1 font-mono text-base font-bold text-primary">
                    {selectedOrder.total} EGP
                  </p>
                </div>
              </TabsContent>
              <TabsContent value="items" className="pt-3 text-xs">
                <p className="font-semibold text-primary">
                  {selectedOrder.itemsCount} {isAr ? "أصناف جاهزة للتجهيز من" : "items allocated at"}{" "}
                  {selectedOrder.branchName}
                </p>
              </TabsContent>
              <TabsContent value="rx" className="pt-3 text-xs text-muted-foreground">
                {selectedOrder.requiresRx
                  ? isAr
                    ? "تم إرفاق صورة روشتة طبية واضحة — جاهزة لاعتماد الصيدلي."
                    : "Clear prescription photo attached — ready for pharmacist review."
                  : isAr
                    ? "لا يتطلب هذا الطلب روشتة طبية."
                    : "No prescription required for this order."}
              </TabsContent>
              <TabsContent value="ins" className="pt-3 text-xs text-muted-foreground">
                {selectedOrder.requiresInsurance
                  ? isAr
                    ? "مرتبط بطلب تأمين طبي قيد التحقق اليدوي."
                    : "Linked to a manual insurance review claim."
                  : isAr
                    ? "طلب عادي بدون تأمين طبي."
                    : "Standard non-insurance order."}
              </TabsContent>
              <TabsContent value="timeline" className="pt-3 text-xs text-muted-foreground">
                {isAr
                  ? `تم تسجيل الطلب في ${selectedOrder.createdAt} وأُسند إلى ${selectedOrder.assignedTo}.`
                  : `Placed at ${selectedOrder.createdAt}, assigned to ${selectedOrder.assignedTo}.`}
              </TabsContent>
            </Tabs>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedOrder(null)}>
              {isAr ? "إغلاق" : "Close"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
