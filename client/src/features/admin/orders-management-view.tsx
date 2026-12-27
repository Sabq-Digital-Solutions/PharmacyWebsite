"use client";

import * as React from "react";
import {
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Eye,
  GitMerge,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  Truck,
  UserCheck,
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
import { AdminTabBar, type AdminTabOption } from "@/features/admin/admin-tab-bar";
import { useAdmin } from "@/features/admin/admin-context";
import { hasPermission } from "@/lib/admin-access";
import type { AdminOrder, AdminOrderStatus } from "@/types/admin";
import type { Locale } from "@/types/domain";

type OrdersSubTab =
  | "overview"
  | "list"
  | "queues"
  | "pharmacist"
  | "consolidation"
  | "delivery"
  | "returns"
  | "reports";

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

const REFUND_CASES = [
  { id: "rf-1", ref: "RFD-2026-112", order: "ORD-9398", customer: "طارق محمود حسن", reason: "إلغاء قبل التجهيز", method: "بطاقة فيزا", amount: 340, status: "pending" },
  { id: "rf-2", ref: "RFD-2026-109", order: "ORD-9384", customer: "نهى عادل علي", reason: "صنف غير متوفر بالوصفة", method: "استرداد بنكي", amount: 185, status: "completed" },
  { id: "rf-3", ref: "RFD-2026-104", order: "ORD-9371", customer: "إبراهيم سعيد", reason: "استرجاع منتج عناية مغلق", method: "رصيد / نقدي", amount: 210, status: "pending" },
];

export function AdminOrdersManagementView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const { staff, orders, updateOrderStatus, assignOrder } = useAdmin();
  const canApproveRx = hasPermission(staff.role, "pharmacist_review");

  const [activeTab, setActiveTab] = React.useState<OrdersSubTab>("overview");
  const [search, setSearch] = React.useState("");
  const [periodFilter, setPeriodFilter] = React.useState("30d");
  const [branchFilter, setBranchFilter] = React.useState("all");
  const [sourceFilter, setSourceFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [selectedOrder, setSelectedOrder] = React.useState<AdminOrder | null>(null);
  const [refunds, setRefunds] = React.useState(REFUND_CASES);

  const tabs: AdminTabOption<OrdersSubTab>[] = [
    { id: "overview", label: isAr ? "نظرة عامة" : "Overview", icon: LayoutGrid },
    { id: "list", label: isAr ? "قائمة الطلبات" : "Orders List", icon: List },
    { id: "queues", label: isAr ? "الإسناد وقوائم العمل" : "Assignment & Queues", icon: UserCheck },
    { id: "pharmacist", label: isAr ? "مراجعة الصيدلي" : "Pharmacist Review", icon: ClipboardCheck },
    { id: "consolidation", label: isAr ? "التخصيص والتجميع" : "Allocation & Consolidation", icon: GitMerge },
    { id: "delivery", label: isAr ? "التجهيز والتوصيل" : "Fulfillment & Delivery", icon: Truck },
    { id: "returns", label: isAr ? "الإلغاء والمرتجعات والاسترداد" : "Returns & Refunds", icon: RotateCcw },
    { id: "reports", label: isAr ? "التقارير" : "Reports", icon: BarChart3 },
  ];

  const filteredOrders = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (branchFilter !== "all" && o.branchId !== branchFilter) return false;
      if (sourceFilter !== "all" && o.customerType !== sourceFilter) return false;
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.includes(q)
      );
    });
  }, [orders, search, branchFilter, sourceFilter, statusFilter]);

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
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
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

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 bg-card px-4"
            onClick={() => toast.success(isAr ? "تم تصدير سجل الطلبات" : "Orders exported")}
          >
            <Download className="size-4" />
            <span>{isAr ? "تصدير الطلبات" : "Export"}</span>
          </Button>
          <Button
            type="button"
            variant="default"
            size="sm"
            className="h-9 gap-1.5 px-4 font-semibold"
            onClick={() => setActiveTab("list")}
          >
            <List className="size-4" />
            <span>{isAr ? "عرض الطلبات" : "All Orders"}</span>
          </Button>
        </div>
      </div>

      {/* Global View Filter Bar matching dash_orders.png */}
      <Card className="flex-row flex-wrap items-center gap-3 rounded-xl border border-border bg-card px-4 py-3">
        <span className="text-xs font-semibold text-muted-foreground">
          {isAr ? "تصفية العرض:" : "Filter view:"}
        </span>
        <Select value={periodFilter} onValueChange={setPeriodFilter}>
          <SelectTrigger className="h-8 w-36 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">{isAr ? "آخر 7 أيام" : "Last 7 days"}</SelectItem>
            <SelectItem value="30d">{isAr ? "آخر 30 يوم" : "Last 30 days"}</SelectItem>
            <SelectItem value="90d">{isAr ? "آخر 90 يوم" : "Last 90 days"}</SelectItem>
          </SelectContent>
        </Select>
        <Select value={branchFilter} onValueChange={setBranchFilter}>
          <SelectTrigger className="h-8 w-44 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{isAr ? "كل فروع السويس" : "All Suez Branches"}</SelectItem>
            <SelectItem value="br-suz-01">{isAr ? "فرع شارع الجيش" : "Al-Geish"}</SelectItem>
            <SelectItem value="br-suz-02">{isAr ? "فرع حي الأربعين" : "Al-Arbaeen"}</SelectItem>
            <SelectItem value="br-suz-03">{isAr ? "فرع مدينة فيصل" : "Faisal"}</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sourceFilter} onValueChange={setSourceFilter}>
          <SelectTrigger className="h-8 w-44 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{isAr ? "كل المصادر (الموقع)" : "All Sources (Web)"}</SelectItem>
            <SelectItem value="registered">{isAr ? "عملاء مسجلون" : "Registered"}</SelectItem>
            <SelectItem value="guest">{isAr ? "عملاء زوار" : "Guest"}</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="h-8 w-36 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{isAr ? "كل الحالات" : "All Statuses"}</SelectItem>
            <SelectItem value="new">{isAr ? "جديد" : "New"}</SelectItem>
            <SelectItem value="pending_pharmacist">{isAr ? "مراجعة الصيدلي" : "Pharmacist"}</SelectItem>
            <SelectItem value="preparing">{isAr ? "قيد التجهيز" : "Preparing"}</SelectItem>
            <SelectItem value="delivered">{isAr ? "تم التسليم" : "Delivered"}</SelectItem>
          </SelectContent>
        </Select>
      </Card>

      {/* Exact 8-Tab Figma Underline Bar */}
      <AdminTabBar tabs={tabs} value={activeTab} onChange={setActiveTab} />

      {/* TAB 1: ORDERS OVERVIEW */}
      {activeTab === "overview" ? (
        <>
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

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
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
                    <span className="font-mono font-bold text-primary">{cnt} {isAr ? "طلب" : "orders"}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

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
                { label: isAr ? "طلبات جديدة بانتظار الإسناد" : "New awaiting assignment", count: 18, variant: "info" as const, tab: "queues" as const },
                { label: isAr ? "بانتظار مراجعة الصيدلي" : "Awaiting pharmacist review", count: 12, variant: "warning" as const, tab: "pharmacist" as const },
                { label: isAr ? "بانتظار مراجعة التأمين اليدوية" : "Manual insurance review", count: 7, variant: "warning" as const, tab: "queues" as const },
                { label: isAr ? "بانتظار اكتمال التجميع" : "Awaiting consolidation", count: 9, variant: "info" as const, tab: "consolidation" as const },
                { label: isAr ? "طلبات جاهزة للتجهيز" : "Ready for picking", count: 14, variant: "success" as const, tab: "delivery" as const },
                { label: isAr ? "مبالغ استرداد بانتظار المعالجة" : "Pending refunds", count: 5, variant: "destructive" as const, tab: "returns" as const },
              ].map((q) => (
                <Button
                  key={q.label}
                  type="button"
                  variant="outline"
                  onClick={() => setActiveTab(q.tab)}
                  className="h-auto justify-between rounded-xl px-4 py-3 text-xs font-semibold hover:border-info hover:bg-secondary/40"
                >
                  <span>{q.label}</span>
                  <Badge variant={q.variant} className="font-mono">{q.count}</Badge>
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
              <SelectTrigger><SelectValue /></SelectTrigger>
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
                      <TableCell className="font-mono text-xs font-bold text-primary">#{o.orderNumber}</TableCell>
                      <TableCell>
                        <p className="text-xs font-bold">{o.customerName}</p>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {o.customerPhone} • {o.customerType === "guest" ? (isAr ? "زائر" : "Guest") : isAr ? "مسجل" : "Registered"}
                        </p>
                      </TableCell>
                      <TableCell className="text-xs">{o.branchName}</TableCell>
                      <TableCell className="font-mono text-xs font-bold text-primary">{o.total} EGP ({o.itemsCount})</TableCell>
                      <TableCell><Badge variant="outline">{o.paymentMethod === "visa" ? "Visa" : "COD"}</Badge></TableCell>
                      <TableCell className="text-xs">{o.assignedTo}</TableCell>
                      <TableCell>{statusBadge(o.status)}</TableCell>
                      <TableCell>
                        <Button type="button" variant="outline" size="xs" className="gap-1" onClick={() => setSelectedOrder(o)}>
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

      {/* TAB 3: ASSIGNMENT & ROLE QUEUES (28:24613 .. 28:25624) */}
      {activeTab === "queues" ? (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              { title: isAr ? "قائمة خدمة العملاء" : "Customer Service Queue", count: 7, desc: isAr ? "تأكيد العنوان ومراجعة التأمين" : "Address & insurance checks" },
              { title: isAr ? "قائمة الصيدلي" : "Pharmacist Queue", count: 12, desc: isAr ? "اعتماد الوصفات الطبية" : "Rx verification" },
              { title: isAr ? "قائمة تنسيق المخزون" : "Inventory Coordination", count: 9, desc: isAr ? "تحويلات وتجميع الفروع" : "Branch transfers" },
              { title: isAr ? "نظرة الإدارة / المشرف" : "Manager Overview", count: 4, desc: isAr ? "استثناءات وتصعيدات" : "Escalations" },
            ].map((q) => (
              <Card key={q.title} className="gap-1 rounded-xl border border-border bg-card p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-primary">{q.title}</span>
                  <Badge variant="info" className="font-mono">{q.count}</Badge>
                </div>
                <span className="text-[11px] text-muted-foreground">{q.desc}</span>
              </Card>
            ))}
          </div>

          <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-base font-bold text-primary">
                {isAr ? "إسناد الطلبات لفرق العمل" : "Assign Orders to Staff"}
              </h2>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "رقم الطلب" : "Order #"}</TableHead>
                  <TableHead>{isAr ? "العميل" : "Customer"}</TableHead>
                  <TableHead>{isAr ? "الفرع" : "Branch"}</TableHead>
                  <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                  <TableHead>{isAr ? "إسناد إلى" : "Assign To"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-mono text-xs font-bold text-primary">#{o.orderNumber}</TableCell>
                    <TableCell className="text-xs font-semibold">{o.customerName}</TableCell>
                    <TableCell className="text-xs">{o.branchName}</TableCell>
                    <TableCell>{statusBadge(o.status)}</TableCell>
                    <TableCell className="w-52">
                      <Select
                        value={o.assignedTo}
                        onValueChange={(val) => {
                          assignOrder(o.id, val);
                          toast.success(isAr ? `تم إسناد #${o.orderNumber} إلى ${val}` : `Assigned to ${val}`);
                        }}
                      >
                        <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="د. سارة أحمد">د. سارة أحمد (صيدلي)</SelectItem>
                          <SelectItem value="أ. ندى طارق">أ. ندى طارق (خدمة عملاء)</SelectItem>
                          <SelectItem value="أ. كريم حسن">أ. كريم حسن (مخزون)</SelectItem>
                          <SelectItem value="د. سارة المنشاوي">د. سارة المنشاوي (مدير فرع)</SelectItem>
                          <SelectItem value="د. طارق حسن">د. طارق حسن (مدير فرع)</SelectItem>
                          <SelectItem value="د. مريم عادل">د. مريم عادل (مدير فرع)</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      ) : null}

      {/* TAB 4: PHARMACIST RX REVIEW */}
      {activeTab === "pharmacist" ? (
        <Card className="gap-4 rounded-xl border border-border bg-card p-5">
          <h2 className="text-base font-bold text-primary">
            {isAr ? "قائمة مراجعة الصيدلي للوصفات الطبية" : "Pharmacist Prescription Review Queue"}
          </h2>
          <div className="flex flex-col gap-3">
            {orders
              .filter((o) => o.requiresRx)
              .map((o) => (
                <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-4">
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
                    {canApproveRx ? (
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
                    ) : null}
                    <Button type="button" size="xs" variant="outline" onClick={() => setSelectedOrder(o)}>
                      {isAr ? "معاينة المستند" : "Inspect"}
                    </Button>
                  </div>
                </div>
              ))}
          </div>
        </Card>
      ) : null}

      {/* TAB 5: ALLOCATION & CONSOLIDATION */}
      {activeTab === "consolidation" ? (
        <Card className="gap-4 rounded-xl border border-border bg-card p-5">
          <h2 className="text-base font-bold text-primary">
            {isAr ? "تخصيص وتجميع مخزون الطلبات من فروع السويس" : "Stock Allocation & Multi-Branch Consolidation"}
          </h2>
          <div className="flex flex-col gap-3">
            {orders
              .filter((o) => o.status === "consolidating" || o.consolidationBranches)
              .map((o) => (
                <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-info-border bg-info-soft p-4">
                  <div>
                    <p className="font-mono text-sm font-bold text-primary">#{o.orderNumber} — {o.customerName}</p>
                    <p className="text-xs text-muted-foreground">
                      {isAr ? "الفروع المشاركة:" : "Source branches:"} {(o.consolidationBranches ?? [o.branchName]).join(" + ")}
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

      {/* TAB 6: FULFILLMENT & DELIVERY */}
      {activeTab === "delivery" ? (
        <Card className="gap-4 rounded-xl border border-border bg-card p-5">
          <h2 className="text-base font-bold text-primary">
            {isAr ? "التقاط وتغليف وتوصيل الطلبات داخل السويس" : "Picking, Packing & Suez Delivery"}
          </h2>
          <div className="flex flex-col gap-3">
            {orders
              .filter((o) => ["preparing", "out_for_delivery"].includes(o.status))
              .map((o) => (
                <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-4">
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
                      toast.success(next === "out_for_delivery" ? (isAr ? "خرج الطلب للتوصيل" : "Dispatched") : isAr ? "تم تسليم الطلب" : "Delivered");
                    }}
                  >
                    {o.status === "preparing" ? (isAr ? "تسليم للمندوب" : "Dispatch Courier") : isAr ? "تأكيد التسليم" : "Confirm Delivery"}
                  </Button>
                </div>
              ))}
          </div>
        </Card>
      ) : null}

      {/* TAB 7: CANCELLATIONS, RETURNS & REFUNDS (28:20593) */}
      {activeTab === "returns" ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-base font-bold text-primary">
              {isAr ? "طلبات الإلغاء والمرتجعات والاسترداد المالي" : "Cancellations, Returns & Refunds"}
            </h2>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{isAr ? "مرجع الاسترداد" : "Refund Ref"}</TableHead>
                <TableHead>{isAr ? "الطلب" : "Order"}</TableHead>
                <TableHead>{isAr ? "العميل" : "Customer"}</TableHead>
                <TableHead>{isAr ? "السبب" : "Reason"}</TableHead>
                <TableHead>{isAr ? "الوسيلة / المبلغ" : "Method / Amount"}</TableHead>
                <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                <TableHead>{isAr ? "إجراء" : "Action"}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {refunds.map((rf) => (
                <TableRow key={rf.id}>
                  <TableCell className="font-mono text-xs font-bold text-primary">{rf.ref}</TableCell>
                  <TableCell className="font-mono text-xs text-info">#{rf.order}</TableCell>
                  <TableCell className="text-xs font-semibold">{rf.customer}</TableCell>
                  <TableCell className="text-xs">{rf.reason}</TableCell>
                  <TableCell className="font-mono text-xs font-bold">{rf.amount} EGP ({rf.method})</TableCell>
                  <TableCell>
                    <Badge variant={rf.status === "completed" ? "success" : "warning"}>
                      {rf.status === "completed" ? (isAr ? "تم الاسترداد" : "Refunded") : isAr ? "بانتظار المعالجة" : "Pending"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {rf.status === "pending" ? (
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        onClick={() => {
                          setRefunds((prev) => prev.map((r) => (r.id === rf.id ? { ...r, status: "completed" } : r)));
                          toast.success(isAr ? "تم تنفيذ الاسترداد المالي" : "Refund processed");
                        }}
                      >
                        {isAr ? "تأكيد الاسترداد" : "Process Refund"}
                      </Button>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : null}

      {/* TAB 8: ORDERS REPORTS (28:20936 .. 28:21957) */}
      {activeTab === "reports" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[
            { title: isAr ? "تقرير التجهيز والتوصيل" : "Fulfillment & Delivery SLA", stat: "38 دقيقة", desc: isAr ? "متوسط زمن التوصيل داخل مدينة السويس ونسبة الشحن الموحد." : "Average delivery time & unified shipment rate." },
            { title: isAr ? "تقرير مراجعة الصيدلي" : "Pharmacist Review Report", stat: "94.2%", desc: isAr ? "نسبة اعتماد الوصفات الطبية ومتوسط زمن المراجعة اليدوية." : "Rx approval rate & review duration." },
            { title: isAr ? "تقرير المدفوعات والاسترداد" : "Payments & Refunds Report", stat: "68% COD", desc: isAr ? "توزيع الدفع عند الاستلام مقابل فيزا ومبالغ الاسترداد." : "COD vs Visa & refund volume." },
            { title: isAr ? "تقرير الإلغاء والمرتجعات" : "Cancellations & Returns", stat: "2.4%", desc: isAr ? "أسباب الإلغاء والمرتجعات وتأثير نواقص المخزون." : "Cancellation & return breakdown." },
          ].map((r) => (
            <Card key={r.title} className="justify-between gap-3 rounded-xl border border-border bg-card p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-primary">{r.title}</h3>
                  <Badge variant="info" className="font-mono">{r.stat}</Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{r.desc}</p>
              </div>
              <Button type="button" variant="outline" size="xs" className="w-fit gap-1.5" onClick={() => toast.success(isAr ? `تم تصدير ${r.title}` : `Exported ${r.title}`)}>
                <Download className="size-3.5" />
                <span>{isAr ? "تصدير التقرير" : "Export"}</span>
              </Button>
            </Card>
          ))}
        </div>
      ) : null}

      {/* 5-Tab Order Details Modal */}
      <Dialog open={Boolean(selectedOrder)} onOpenChange={(o) => !o && setSelectedOrder(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-mono">#{selectedOrder?.orderNumber}</DialogTitle>
            <DialogDescription>{selectedOrder?.customerName} • {selectedOrder?.district}</DialogDescription>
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
                  <p className="mt-1 font-mono text-base font-bold text-primary">{selectedOrder.total} EGP</p>
                </div>
              </TabsContent>
              <TabsContent value="items" className="pt-3 text-xs">
                <p className="font-semibold text-primary">
                  {selectedOrder.itemsCount} {isAr ? "أصناف جاهزة للتجهيز من" : "items allocated at"} {selectedOrder.branchName}
                </p>
              </TabsContent>
              <TabsContent value="rx" className="pt-3 text-xs text-muted-foreground">
                {selectedOrder.requiresRx
                  ? isAr
                    ? "تم إرفاق صورة روشتة طبية واضحة — جاهزة لاعتماد الصيدلي."
                    : "Clear prescription photo attached — ready for pharmacist review."
                  : isAr
                    ? "لا يتطلب هذا الطلب روشتة طبية."
                    : "No prescription required."}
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
            <Button variant="outline" onClick={() => setSelectedOrder(null)}>{isAr ? "إغلاق" : "Close"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
