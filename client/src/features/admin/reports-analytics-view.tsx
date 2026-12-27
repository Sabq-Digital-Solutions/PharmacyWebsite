"use client";

import * as React from "react";
import {
  AlertTriangle,
  Building2,
  CreditCard,
  Download,
  FileBarChart2,
  Globe,
  LayoutGrid,
  Package,
  Percent,
  RefreshCw,
  Shield,
  ShoppingBag,
  SlidersHorizontal,
  Store,
  TrendingUp,
  Users,
  Warehouse,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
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
import { REPORTS_30D_TREND } from "@/data/admin-seed";
import { useAdmin } from "@/features/admin/admin-context";
import type { Locale } from "@/types/domain";

type ReportsTab =
  | "overview"
  | "sales"
  | "website_sales"
  | "pos_sales"
  | "branches"
  | "products"
  | "inventory"
  | "orders"
  | "payments";

const LINE_CONFIG = {
  pos: { label: "مبيعات POS المعتمدة", color: "var(--brand-navy)" },
  web: { label: "مبيعات الموقع الإلكتروني", color: "var(--brand-orange)" },
} satisfies ChartConfig;

const BAR_CONFIG = {
  webSales: { label: "مبيعات الموقع", color: "var(--brand-orange)" },
  posSales: { label: "مبيعات POS", color: "var(--brand-navy)" },
} satisfies ChartConfig;

export function AdminReportsAnalyticsView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const { branches, inventory, orders, refreshData } = useAdmin();

  const [activeTab, setActiveTab] = React.useState<ReportsTab>("overview");
  const [granularity, setGranularity] = React.useState<
    "daily" | "weekly" | "monthly" | "quarterly"
  >("daily");
  const [periodFilter, setPeriodFilter] = React.useState("30d");
  const [compareFilter, setCompareFilter] = React.useState("prev_30d");
  const [branchFilter, setBranchFilter] = React.useState("all");
  const [sourceFilter, setSourceFilter] = React.useState("all");
  const [categoryFilter, setCategoryFilter] = React.useState("all");

  // Custom Report Builder modal
  const [customOpen, setCustomOpen] = React.useState(false);
  const [customTitle, setCustomTitle] = React.useState("");
  const [customScope, setCustomScope] = React.useState("sales");

  const retailBranches = branches.filter((b) => b.type === "branch");

  const tabs: AdminTabOption<ReportsTab>[] = [
    { id: "overview", label: isAr ? "نظرة عامة" : "Overview", icon: LayoutGrid },
    { id: "sales", label: isAr ? "أداء المبيعات" : "Sales Performance", icon: TrendingUp },
    { id: "website_sales", label: isAr ? "مبيعات الموقع" : "Website Sales", icon: Globe },
    { id: "pos_sales", label: isAr ? "مبيعات POS" : "POS Sales", icon: Store },
    { id: "branches", label: isAr ? "أداء الفروع" : "Branch Performance", icon: Building2 },
    { id: "products", label: isAr ? "المنتجات" : "Products", icon: Package },
    { id: "inventory", label: isAr ? "المخزون" : "Inventory", icon: Warehouse },
    { id: "orders", label: isAr ? "الطلبات والتجهيز" : "Orders & Fulfillment", icon: ShoppingBag },
    { id: "payments", label: isAr ? "المدفوعات" : "Payments", icon: CreditCard },
  ];

  const activeTabLabel =
    tabs.find((t) => t.id === activeTab)?.label ??
    (isAr ? "التقارير والتحليلات" : "Reports & Analytics");

  return (
    <div className="mx-auto flex max-w-350 flex-col gap-5">
      {/* Header matching dash_reports.png (stacked) & dash_sales_report.png */}
      <div
        className={
          activeTab === "overview"
            ? "flex flex-col gap-3"
            : "flex flex-col justify-between gap-4 lg:flex-row lg:items-start"
        }
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>{isAr ? "الرئيسية" : "Home"}</span>
            <span>›</span>
            <span>{isAr ? "التقارير والتحليلات" : "Reports & Analytics"}</span>
            {activeTab !== "overview" ? (
              <>
                <span>›</span>
                <span className="font-semibold text-primary">
                  {activeTabLabel}
                </span>
              </>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl leading-8 font-bold text-primary">
              {activeTab === "overview"
                ? isAr
                  ? "التقارير والتحليلات"
                  : "Reports & Analytics"
                : activeTabLabel}
            </h1>
            <Badge variant="info">
              {isAr
                ? "بيانات توضيحية • بدون أرباح أو تكلفة"
                : "Read-Only • Excludes COGS/Profit"}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {isAr
              ? "مركز التقارير والتحليلات لمتابعة أداء صيدليات آل عمران ومقارنة المبيعات والفروع والمنتجات والمخزون والعمليات التشغيلية."
              : "Analytics center comparing website & POS sales, Suez branch performance, products, and operations."}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="default"
            size="sm"
            className="h-9 gap-1.5 px-4 font-semibold"
            onClick={() =>
              toast.success(
                isAr
                  ? `تم تصدير تقرير (${activeTabLabel}) بصيغة Excel`
                  : "Report exported to Excel"
              )
            }
          >
            <Download className="size-4" />
            <span>{isAr ? "تصدير التقرير" : "Export Report"}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 bg-card px-4"
            onClick={() => {
              refreshData();
              toast.success(
                isAr ? "تم تحديث بيانات التقارير" : "Reports refreshed"
              );
            }}
          >
            <RefreshCw className="size-4" />
            <span>{isAr ? "تحديث البيانات" : "Refresh"}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 bg-card px-4"
            onClick={() => setCustomOpen(true)}
          >
            <SlidersHorizontal className="size-4" />
            <span>{isAr ? "تقرير مخصص" : "Custom Report"}</span>
          </Button>
        </div>
      </div>

      {/* Figma 9-Tab Underline Bar */}
      <AdminTabBar tabs={tabs} value={activeTab} onChange={setActiveTab} />

      {/* 5-Filter Control Bar matching dash_reports.png */}
      <Card className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-muted-foreground">
              {isAr ? "الفترة الزمنية" : "Date Range"}
            </span>
            <Select value={periodFilter} onValueChange={setPeriodFilter}>
              <SelectTrigger className="h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">{isAr ? "آخر 7 أيام" : "Last 7 days"}</SelectItem>
                <SelectItem value="30d">
                  {isAr ? "آخر 30 يومًا (28 نوف - 27 ديس)" : "Last 30 days"}
                </SelectItem>
                <SelectItem value="90d">{isAr ? "آخر 90 يومًا" : "Last 90 days"}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-muted-foreground">
              {isAr ? "فترة المقارنة" : "Comparison"}
            </span>
            <Select value={compareFilter} onValueChange={setCompareFilter}>
              <SelectTrigger className="h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="prev_30d">
                  {isAr ? "الفترة السابقة (30 يومًا سابقة)" : "Previous 30 days"}
                </SelectItem>
                <SelectItem value="prev_quarter">
                  {isAr ? "الربع السابق" : "Previous quarter"}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-muted-foreground">
              {isAr ? "الفرع" : "Branch"}
            </span>
            <Select value={branchFilter} onValueChange={setBranchFilter}>
              <SelectTrigger className="h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  {isAr ? "جميع فروع المبيعات (4 فروع)" : "All 4 Branches"}
                </SelectItem>
                {retailBranches.map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    {b.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-muted-foreground">
              {isAr ? "مصدر المبيعات" : "Sales Source"}
            </span>
            <Select value={sourceFilter} onValueChange={setSourceFilter}>
              <SelectTrigger className="h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  {isAr ? "جميع المصادر الصالحة (الموقع + POS)" : "All Valid Sources"}
                </SelectItem>
                <SelectItem value="web">{isAr ? "الموقع الإلكتروني" : "Website"}</SelectItem>
                <SelectItem value="pos">{isAr ? "فروع POS" : "POS Branches"}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-muted-foreground">
              {isAr ? "تصنيف التقرير" : "Category"}
            </span>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  {isAr ? "كافة التصنيفات" : "All Categories"}
                </SelectItem>
                <SelectItem value="otc">{isAr ? "أدوية بدون روشتة" : "OTC"}</SelectItem>
                <SelectItem value="rx">{isAr ? "أدوية بروشتة" : "Prescription"}</SelectItem>
                <SelectItem value="skincare">
                  {isAr ? "العناية بالبشرة" : "Skincare"}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-muted-foreground">
              {isAr ? "الفلاتر النشطة:" : "Active filters:"}
            </span>
            <Badge variant="info">{isAr ? "آخر 30 يومًا" : "Last 30d"}</Badge>
            <Badge variant="secondary">
              {isAr ? "المقارنة: الفترة السابقة" : "Compare: Previous"}
            </Badge>
            <Badge variant="warning">
              {isAr
                ? "تنبيه: فرع حي الأربعين بمزامنة POS غير مكتملة"
                : "Notice: BR-SUZ-02 incomplete POS sync"}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="xs"
              variant="ghost"
              onClick={() => {
                setPeriodFilter("30d");
                setCompareFilter("prev_30d");
                setBranchFilter("all");
                setSourceFilter("all");
                setCategoryFilter("all");
              }}
            >
              {isAr ? "مسح الكل" : "Clear All"}
            </Button>
            <Button
              type="button"
              size="xs"
              onClick={() =>
                toast.success(isAr ? "تم تطبيق فلاتر التقارير" : "Filters applied")
              }
            >
              {isAr ? "تطبيق الفلاتر" : "Apply"}
            </Button>
          </div>
        </div>
      </Card>

      {/* Financial Data Quality Banner matching 28:48628 */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning/30 bg-warning-soft px-4 py-3 text-xs text-warning-soft-foreground">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
          <p className="leading-5">
            <strong>
              {isAr ? "تنبيه جودة البيانات والضوابط المالية:" : "Data Quality Notice:"}
            </strong>{" "}
            {isAr
              ? "يتم استبعاد السجلات المرفوضة والتكرارات غير المحلولة من مبيعات POS. فرع حي الأربعين (BR-SUZ-02) متأخر في المزامنة بـ 14 سجلاً بانتظار المراجعة. لا تتضمن التقارير أي حسابات أرباح أو تكلفة بضاعة (COGS)."
              : "Rejected/duplicate POS records are excluded. BR-SUZ-02 has 14 pending records. Reports exclude profit/COGS."}
          </p>
        </div>
        <Badge variant="outline" className="shrink-0 bg-card text-primary">
          {isAr ? "فصل طلبات الموقع عن POS" : "Web & POS Separated"}
        </Badge>
      </div>

      {/* TAB 1: REPORTS OVERVIEW (1:1 with dash_reports.png) */}
      {activeTab === "overview" ? (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              {
                label: isAr ? "إجمالي المبيعات (المجمع الصالح)" : "Combined Valid Sales",
                val: "1,284,650 EGP",
                sub: isAr ? "+8.4% عن السابق • سجلات متوافقة فقط" : "+8.4% valid records",
              },
              {
                label: isAr ? "مبيعات الموقع الإلكتروني" : "Website Sales",
                val: "386,420 EGP",
                sub: isAr ? "+12.1% عن السابق • إدارة الطلبات" : "+12.1% web orders",
              },
              {
                label: isAr ? "مبيعات الفروع (POS المعتمدة)" : "Approved POS Sales",
                val: "898,230 EGP",
                sub: isAr ? "+6.8% عن السابق • تكامل POS" : "+6.8% POS sync",
              },
              {
                label: isAr ? "عدد طلبات الموقع الإلكتروني" : "Web Orders Count",
                val: "1,142",
                sub: isAr ? "طلبات الموقع فقط • منفصل عن POS" : "Web only",
              },
              {
                label: isAr ? "عدد معاملات POS الفيزيائية" : "POS Physical Txns",
                val: "4,890",
                sub: isAr ? "سجلات مقبولة فقط • 14 بانتظار المراجعة" : "14 pending review",
              },
              {
                label: isAr ? "متوسط قيمة طلب الموقع" : "Web AOV",
                val: "338.37 EGP",
                sub: isAr ? "+3.2% • طلبات الموقع فقط" : "+3.2% web only",
              },
              {
                label: isAr ? "إجمالي الخصومات المسجلة" : "Total Discounts",
                val: "42,180 EGP",
                sub: isAr ? "كوبونات الموقع + خصم POS" : "Coupons + POS",
              },
              {
                label: isAr ? "حالة تحديث البيانات" : "Data Freshness",
                val: isAr ? "مكتملة جزئيًا" : "Partial",
                sub: isAr ? "آخر تحديث 14:20 • فرع واحد متأخر" : "1 branch delayed",
              },
            ].map((k) => (
              <Card
                key={k.label}
                className="gap-1 rounded-xl border border-border bg-card p-4"
              >
                <span className="text-[11px] font-medium text-muted-foreground">
                  {k.label}
                </span>
                <span className="font-mono text-xl font-bold text-primary">
                  {k.val}
                </span>
                <span className="text-[11px] text-subtle-foreground">{k.sub}</span>
              </Card>
            ))}
          </div>

          {/* Line Chart + Channel Mix */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Card className="gap-4 rounded-xl border border-border bg-card p-5 lg:col-span-8">
              <div>
                <h2 className="text-base font-bold text-primary">
                  {isAr
                    ? "اتجاهات المبيعات اليومية (آخر 30 يومًا)"
                    : "Daily Sales Trends (30 Days)"}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {isAr
                    ? "مقارنة منفصلة بين مبيعات الموقع الإلكتروني ومبيعات الفروع المعتمدة من POS"
                    : "Separate comparison of website sales vs approved branch POS sales"}
                </p>
              </div>
              <ChartContainer config={LINE_CONFIG} className="h-64 w-full">
                <LineChart data={REPORTS_30D_TREND}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} width={48} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line
                    type="monotone"
                    dataKey="pos"
                    stroke="var(--brand-navy)"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="web"
                    stroke="var(--brand-orange)"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ChartContainer>
            </Card>

            <Card className="justify-between gap-4 rounded-xl border border-border bg-card p-5 lg:col-span-4">
              <div>
                <h2 className="text-base font-bold text-primary">
                  {isAr ? "توزيع مصادر المبيعات" : "Sales Sources Split"}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {isAr
                    ? "نسبة المساهمة من إجمالي المبيعات الصالحة"
                    : "Share of valid combined revenue"}
                </p>
              </div>
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span>{isAr ? "مبيعات الفروع (POS)" : "Branch POS"}</span>
                    <span className="font-mono text-primary">69.9%</span>
                  </div>
                  <Progress value={69.9} className="h-2.5" />
                  <span className="font-mono text-[11px] text-muted-foreground">
                    898,230 EGP • 4,890 {isAr ? "معاملة" : "txns"}
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span>{isAr ? "الموقع الإلكتروني" : "Website"}</span>
                    <span className="font-mono text-accent">30.1%</span>
                  </div>
                  <Progress value={30.1} className="h-2.5" />
                  <span className="font-mono text-[11px] text-muted-foreground">
                    386,420 EGP • 1,142 {isAr ? "طلب" : "orders"}
                  </span>
                </div>
              </div>
              <p className="rounded-lg border border-border bg-background p-3 text-[11px] text-muted-foreground">
                {isAr
                  ? "يُحسب التوزيع من السجلات المعتمدة فقط مع فصل تام لعدد الطلبات عن معاملات الكاشير."
                  : "Computed from approved records only with strict separation of orders and POS receipts."}
              </p>
            </Card>
          </div>

          {/* Branch Performance + Top Products */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Card className="gap-4 rounded-xl border border-border bg-card p-5 lg:col-span-8">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-primary">
                  {isAr ? "ملخص أداء الفروع" : "Branch Performance Summary"}
                </h2>
                <Button
                  type="button"
                  variant="link"
                  size="xs"
                  className="text-info"
                  onClick={() => setActiveTab("branches")}
                >
                  {isAr ? "عرض مقارنة الفروع" : "Compare Branches"}
                </Button>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{isAr ? "الفرع" : "Branch"}</TableHead>
                      <TableHead>{isAr ? "مبيعات POS" : "POS Sales"}</TableHead>
                      <TableHead>{isAr ? "معاملات POS" : "POS Txns"}</TableHead>
                      <TableHead>{isAr ? "طلبات الموقع" : "Web Orders"}</TableHead>
                      <TableHead>{isAr ? "حالة البيانات" : "Data State"}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[
                      {
                        name: "فرع شارع الجيش (BR-SUZ-01)",
                        pos: "342,800 EGP",
                        txns: "1,840",
                        web: "486",
                        state: isAr ? "محدثة" : "Fresh",
                        variant: "success" as const,
                      },
                      {
                        name: "فرع مدينة فيصل (BR-SUZ-03)",
                        pos: "264,150 EGP",
                        txns: "1,490",
                        web: "324",
                        state: isAr ? "استيراد يدوي محدث" : "Manual Sync",
                        variant: "info" as const,
                      },
                      {
                        name: "فرع حي الأربعين (BR-SUZ-02)",
                        pos: "189,400 EGP",
                        txns: "980",
                        web: "212",
                        state: isAr ? "متأخرة (14 قيد المراجعة)" : "Delayed (14)",
                        variant: "warning" as const,
                      },
                      {
                        name: "فرع بورتوفيق (BR-SUZ-04)",
                        pos: "101,880 EGP",
                        txns: "580",
                        web: "120",
                        state: isAr ? "غير مهيأ آليًا" : "Unconfigured",
                        variant: "outline" as const,
                      },
                    ].map((r) => (
                      <TableRow key={r.name}>
                        <TableCell className="text-xs font-bold text-primary">
                          {r.name}
                        </TableCell>
                        <TableCell className="font-mono text-xs font-semibold">
                          {r.pos}
                        </TableCell>
                        <TableCell className="font-mono text-xs">{r.txns}</TableCell>
                        <TableCell className="font-mono text-xs">{r.web}</TableCell>
                        <TableCell>
                          <Badge variant={r.variant}>{r.state}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>

            <Card className="gap-3 rounded-xl border border-border bg-card p-5 lg:col-span-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-primary">
                  {isAr ? "أعلى المنتجات مبيعًا (بالوحدات)" : "Top Selling Products"}
                </h2>
                <Button
                  type="button"
                  variant="link"
                  size="xs"
                  className="text-info"
                  onClick={() => setActiveTab("products")}
                >
                  {isAr ? "كل المنتجات" : "All"}
                </Button>
              </div>
              {[
                {
                  name: "بانادول إكسترا 24 قرص",
                  sub: "أدوية مسكنة • 62210045012",
                  units: "642 وحدة",
                  rev: "41,730 EGP",
                },
                {
                  name: "لاروش بوزيه غسول إيفاكلار 400 مل",
                  sub: "العناية بالبشرة • 33378724119",
                  units: "218 وحدة",
                  rev: "139,520 EGP",
                },
                {
                  name: "فيتامين د3 5000 وحدة دولية",
                  sub: "فيتامينات ومكملات • 62230018944",
                  units: "194 وحدة",
                  rev: "46,560 EGP",
                },
              ].map((p) => (
                <div
                  key={p.name}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-primary">
                      {p.name}
                    </p>
                    <p className="truncate text-[10px] text-muted-foreground">
                      {p.sub}
                    </p>
                  </div>
                  <div className="shrink-0 text-end">
                    <p className="text-xs font-bold text-primary">{p.units}</p>
                    <p className="font-mono text-[10px] text-muted-foreground">
                      {p.rev}
                    </p>
                  </div>
                </div>
              ))}
            </Card>
          </div>

          {/* MISSING ROW A from dash_reports.png: Inventory Alerts + Web Order Statuses + Payment Methods */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* Inventory Alerts */}
            <Card className="gap-3 rounded-xl border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-primary">
                  {isAr ? "تنبيهات المخزون" : "Inventory Alerts"}
                </h2>
                <Button
                  type="button"
                  variant="link"
                  size="xs"
                  className="text-info"
                  onClick={() => setActiveTab("inventory")}
                >
                  {isAr ? "التفاصيل" : "Details"}
                </Button>
              </div>
              <div className="flex flex-col gap-2 text-xs">
                <div className="flex items-center justify-between rounded-lg border border-warning-border bg-warning-soft px-3 py-2.5">
                  <span className="font-semibold text-warning-soft-foreground">
                    {isAr ? "أصناف تحت الحد الأدنى" : "Low Stock Items"}
                  </span>
                  <span className="font-mono font-bold text-warning-soft-foreground">
                    23 {isAr ? "صنف" : "items"}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2.5">
                  <span className="font-medium text-primary">
                    {isAr
                      ? "تشغيلات قريبة الانتهاء (60 يومًا)"
                      : "Near-Expiry Batches (60d)"}
                  </span>
                  <span className="font-mono font-bold text-primary">
                    11 {isAr ? "تشغيلة" : "batches"}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-destructive-border bg-destructive-soft px-3 py-2.5">
                  <span className="font-semibold text-destructive">
                    {isAr ? "أصناف نافدة الرصيد بالفروع" : "Out of Stock"}
                  </span>
                  <span className="font-mono font-bold text-destructive">
                    6 {isAr ? "أصناف" : "items"}
                  </span>
                </div>
              </div>
            </Card>

            {/* Web Order Status Distribution */}
            <Card className="gap-3 rounded-xl border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-primary">
                  {isAr ? "توزيع حالات طلبات الموقع" : "Web Order Statuses"}
                </h2>
                <Button
                  type="button"
                  variant="link"
                  size="xs"
                  className="text-info"
                  onClick={() => setActiveTab("orders")}
                >
                  {isAr ? "التحليلات" : "Analytics"}
                </Button>
              </div>
              <div className="flex flex-col gap-2 text-xs">
                {[
                  [isAr ? "مكتمل" : "Delivered", "918 (80.4%)", "text-success"],
                  [isAr ? "قيد التجهيز / التجميع" : "Preparing", "112 (9.8%)", "text-info"],
                  [isAr ? "بانتظار مراجعة الصيدلي" : "Pharmacist Review", "44 (3.9%)", "text-warning"],
                  [isAr ? "ملغي / مرتجع" : "Cancelled / Returned", "68 (5.9%)", "text-destructive"],
                ].map(([lbl, val, cls]) => (
                  <div
                    key={lbl}
                    className="flex items-center justify-between border-b border-border/60 py-1.5 last:border-0"
                  >
                    <span className="text-muted-foreground">{lbl}</span>
                    <span className={`font-mono font-bold ${cls}`}>{val}</span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Payment Methods (Web vs POS) */}
            <Card className="gap-3 rounded-xl border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-primary">
                  {isAr
                    ? "طرق الدفع (الموقع مقابل POS)"
                    : "Payment Methods (Web vs POS)"}
                </h2>
                <Button
                  type="button"
                  variant="link"
                  size="xs"
                  className="text-info"
                  onClick={() => setActiveTab("payments")}
                >
                  {isAr ? "التفاصيل" : "Details"}
                </Button>
              </div>
              <div className="flex flex-col gap-2 text-xs">
                {[
                  [isAr ? "الموقع – الدفع عند الاستلام" : "Web – Cash on Delivery", "241,800 EGP"],
                  [isAr ? "الموقع – بطاقة فيزا" : "Web – Visa Card", "144,620 EGP"],
                  [isAr ? "نقدي (حسب المصدر) – POS" : "POS – Cash", "612,430 EGP"],
                  [isAr ? "بطاقة بنكية (حسب المصدر) – POS" : "POS – Bank Card", "285,800 EGP"],
                ].map(([lbl, val]) => (
                  <div
                    key={lbl}
                    className="flex items-center justify-between border-b border-border/60 py-1.5 last:border-0"
                  >
                    <span className="text-muted-foreground">{lbl}</span>
                    <span className="font-mono font-bold text-primary">{val}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* MISSING ROW B from dash_reports.png: Quick Report Categories + Recent Activity */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Card className="gap-3 rounded-xl border border-border bg-card p-5 lg:col-span-8">
              <h2 className="text-sm font-bold text-primary">
                {isAr ? "تصنيفات التقارير السريعة" : "Quick Report Categories"}
              </h2>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                {[
                  { label: isAr ? "المبيعات" : "Sales", icon: TrendingUp, tab: "sales" as ReportsTab },
                  { label: isAr ? "الفروع" : "Branches", icon: Building2, tab: "branches" as ReportsTab },
                  { label: isAr ? "المنتجات" : "Products", icon: Package, tab: "products" as ReportsTab },
                  { label: isAr ? "المخزون" : "Inventory", icon: Warehouse, tab: "inventory" as ReportsTab },
                  { label: isAr ? "الطلبات" : "Orders", icon: ShoppingBag, tab: "orders" as ReportsTab },
                  { label: isAr ? "المدفوعات" : "Payments", icon: CreditCard, tab: "payments" as ReportsTab },
                  { label: isAr ? "العملاء" : "Customers", icon: Users, tab: "website_sales" as ReportsTab },
                  { label: isAr ? "التأمين" : "Insurance", icon: Shield, tab: "orders" as ReportsTab },
                  { label: isAr ? "العروض" : "Offers", icon: Percent, tab: "website_sales" as ReportsTab },
                  { label: isAr ? "الاتجاهات" : "Trends", icon: FileBarChart2, tab: "pos_sales" as ReportsTab },
                ].map((tile) => {
                  const Icon = tile.icon;
                  return (
                    <Button
                      key={tile.label}
                      type="button"
                      variant="outline"
                      onClick={() => setActiveTab(tile.tab)}
                      className="h-auto flex-col gap-1.5 rounded-xl py-3 text-xs font-semibold text-primary hover:border-primary/40 hover:bg-secondary/60"
                    >
                      <Icon className="size-4 text-info" />
                      <span>{tile.label}</span>
                    </Button>
                  );
                })}
              </div>
            </Card>

            <Card className="gap-3 rounded-xl border border-border bg-card p-5 lg:col-span-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-primary">
                  {isAr ? "أحدث نشاط التقارير" : "Recent Report Activity"}
                </h2>
                <Badge variant="outline">{isAr ? "سجل التدقيق" : "Audit"}</Badge>
              </div>
              <div className="flex flex-col gap-2.5 text-xs">
                {[
                  {
                    t: isAr
                      ? "تصدير تقرير المبيعات الشهري (Excel)"
                      : "Monthly Sales Report Export",
                    meta: "13:45 • د. محمود",
                  },
                  {
                    t: isAr
                      ? "إنشاء تقرير مخصص: نواقص الفروع"
                      : "Custom Report: Branch Shortages",
                    meta: "11:20 • د. سارة",
                  },
                  {
                    t: isAr
                      ? "مراجعة تقرير مبيعات POS – فيصل"
                      : "Reviewed Faisal POS Sales",
                    meta: "09:15 • د. كريم",
                  },
                ].map((act) => (
                  <div
                    key={act.t}
                    className="flex items-center justify-between gap-2 border-b border-border/60 pb-2 last:border-0 last:pb-0"
                  >
                    <span className="font-medium text-primary">{act.t}</span>
                    <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                      {act.meta}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      ) : null}

      {/* TAB 2: SALES PERFORMANCE (28:49373) */}
      {activeTab === "sales" ? (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              {
                label: isAr ? "إجمالي مبيعات الموقع" : "Website Sales",
                val: "386,420 EGP",
                sub: "+12.1% عن الفترة السابقة",
              },
              {
                label: isAr ? "إجمالي مبيعات الفروع POS" : "Branch POS Sales",
                val: "898,230 EGP",
                sub: "+6.8% عن الفترة السابقة",
              },
              {
                label: isAr ? "الإجمالي المجمع (عند التوافق)" : "Combined Valid",
                val: "1,284,650 EGP",
                sub: "باستثناء 14 سجل POS قيد المراجعة",
              },
              {
                label: isAr ? "متوسط قيمة طلب الموقع فقط" : "Website AOV",
                val: "338.37 EGP",
                sub: "1,142 طلب موقع • 4,890 معاملة POS",
              },
            ].map((k) => (
              <Card
                key={k.label}
                className="gap-1 rounded-xl border border-border bg-card p-4"
              >
                <span className="text-xs text-muted-foreground">{k.label}</span>
                <span className="font-mono text-xl font-bold text-primary">
                  {k.val}
                </span>
                <span className="text-[11px] text-muted-foreground">{k.sub}</span>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Card className="gap-4 rounded-xl border border-border bg-card p-5 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-primary">
                    {isAr ? "منحنى تطور المبيعات" : "Sales Performance Curve"}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {isAr
                      ? "آخر 30 يومًا (28 نوفمبر – 27 ديسمبر 2026)"
                      : "Last 30 days"}
                  </p>
                </div>
                <div className="flex items-center rounded-lg border border-border bg-background p-0.5">
                  {(
                    [
                      { id: "daily", ar: "يومي", en: "Daily" },
                      { id: "weekly", ar: "أسبوعي", en: "Weekly" },
                      { id: "monthly", ar: "شهري", en: "Monthly" },
                      { id: "quarterly", ar: "ربع سنوي", en: "Quarterly" },
                    ] as const
                  ).map((g) => (
                    <Button
                      key={g.id}
                      type="button"
                      size="xs"
                      variant={granularity === g.id ? "default" : "ghost"}
                      onClick={() => setGranularity(g.id)}
                    >
                      {isAr ? g.ar : g.en}
                    </Button>
                  ))}
                </div>
              </div>
              <ChartContainer config={LINE_CONFIG} className="h-60 w-full">
                <LineChart data={REPORTS_30D_TREND}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} width={48} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line
                    type="monotone"
                    dataKey="pos"
                    stroke="var(--brand-navy)"
                    strokeWidth={2.5}
                  />
                  <Line
                    type="monotone"
                    dataKey="web"
                    stroke="var(--brand-orange)"
                    strokeWidth={2.5}
                  />
                </LineChart>
              </ChartContainer>
            </Card>

            <Card className="gap-3 rounded-xl border border-border bg-card p-5 lg:col-span-4">
              <h2 className="text-base font-bold text-primary">
                {isAr ? "مقارنة الفترات حسب المصدر" : "Period Comparison"}
              </h2>
              <div className="flex flex-col gap-3 text-xs">
                <div className="flex items-center justify-between rounded-xl border border-border bg-background p-3.5">
                  <div>
                    <p className="font-bold text-primary">
                      {isAr ? "الموقع الإلكتروني" : "Website"}
                    </p>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      +41,720 EGP
                    </span>
                  </div>
                  <Badge variant="success">+12.1%</Badge>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-border bg-background p-3.5">
                  <div>
                    <p className="font-bold text-primary">
                      {isAr ? "فروع POS المعتمدة" : "Approved POS"}
                    </p>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      +57,190 EGP
                    </span>
                  </div>
                  <Badge variant="success">+6.8%</Badge>
                </div>
                <div className="rounded-xl border border-warning/30 bg-warning-soft p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-warning-soft-foreground">
                      {isAr ? "نفس الفترة العام الماضي" : "Same Period Last Year"}
                    </span>
                    <Badge variant="warning">
                      {isAr ? "بيانات غير كافية" : "Insufficient"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {isAr
                      ? "لا تتوفر بيانات تاريخية كاملة للعام الماضي"
                      : "Full historical baseline unavailable"}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-base font-bold text-primary">
                {isAr
                  ? "تفاصيل المبيعات حسب المصدر والتاريخ"
                  : "Sales Breakdown by Source & Date"}
              </h2>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{isAr ? "التاريخ" : "Date"}</TableHead>
                    <TableHead>{isAr ? "مصدر المبيعات" : "Source"}</TableHead>
                    <TableHead>{isAr ? "الفرع" : "Branch"}</TableHead>
                    <TableHead>{isAr ? "المرجع" : "Reference"}</TableHead>
                    <TableHead>{isAr ? "العمليات" : "Count"}</TableHead>
                    <TableHead>{isAr ? "إجمالي المبيعات" : "Total"}</TableHead>
                    <TableHead>{isAr ? "الخصومات" : "Discounts"}</TableHead>
                    <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    {
                      date: "2026-12-27",
                      src: isAr ? "الموقع الإلكتروني" : "Website",
                      br: isAr ? "متعدد الفروع" : "Multi-Branch",
                      ref: "ORD-DAY-1227",
                      cnt: "64 طلب",
                      tot: "19,450 EGP",
                      disc: "620 EGP",
                      st: isAr ? "معتمد" : "Approved",
                      v: "success" as const,
                    },
                    {
                      date: "2026-12-27",
                      src: isAr ? "فرع POS فعلي" : "POS Branch",
                      br: "فرع شارع الجيش",
                      ref: "BATCH-2026-0914",
                      cnt: "186 معاملة",
                      tot: "48,120 EGP",
                      disc: "1,140 EGP",
                      st: isAr ? "مطابق" : "Matched",
                      v: "success" as const,
                    },
                    {
                      date: "2026-12-27",
                      src: isAr ? "فرع POS فعلي" : "POS Branch",
                      br: "فرع مدينة فيصل",
                      ref: "IMP-2026-0913",
                      cnt: "118 معاملة",
                      tot: "36,090 EGP",
                      disc: "890 EGP",
                      st: isAr ? "6 مستبعدة" : "6 Excluded",
                      v: "warning" as const,
                    },
                  ].map((row) => (
                    <TableRow key={row.ref}>
                      <TableCell className="font-mono text-xs">{row.date}</TableCell>
                      <TableCell>
                        <Badge variant="info">{row.src}</Badge>
                      </TableCell>
                      <TableCell className="text-xs font-semibold">
                        {row.br}
                      </TableCell>
                      <TableCell className="font-mono text-xs font-bold text-primary">
                        {row.ref}
                      </TableCell>
                      <TableCell className="text-xs">{row.cnt}</TableCell>
                      <TableCell className="font-mono text-xs font-bold text-primary">
                        {row.tot}
                      </TableCell>
                      <TableCell className="font-mono text-xs">{row.disc}</TableCell>
                      <TableCell>
                        <Badge variant={row.v}>{row.st}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </>
      ) : null}

      {/* TAB 3: WEBSITE SALES */}
      {activeTab === "website_sales" ? (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              [isAr ? "صافي مبيعات الموقع" : "Net Web Sales", "386,420 EGP"],
              [isAr ? "إجمالي الطلبات" : "Total Orders", "1,142"],
              [isAr ? "متوسط قيمة الطلب (AOV)" : "Web AOV", "338.37 EGP"],
              [isAr ? "كوبونات الخصم المستخدمة" : "Coupons Used", "184"],
            ].map(([lbl, val]) => (
              <Card key={lbl} className="gap-1 p-4">
                <span className="text-xs text-muted-foreground">{lbl}</span>
                <span className="font-mono text-xl font-bold text-primary">
                  {val}
                </span>
              </Card>
            ))}
          </div>
          <Card className="gap-3 p-5">
            <h2 className="text-sm font-bold text-primary">
              {isAr
                ? "نمو مبيعات الموقع الإلكتروني (منفصل عن POS)"
                : "Website Sales Growth"}
            </h2>
            <ChartContainer config={LINE_CONFIG} className="h-60 w-full">
              <LineChart data={REPORTS_30D_TREND}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="date" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={48} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line
                  type="monotone"
                  dataKey="web"
                  stroke="var(--brand-orange)"
                  strokeWidth={2.5}
                />
              </LineChart>
            </ChartContainer>
          </Card>
        </div>
      ) : null}

      {/* TAB 4: POS SALES */}
      {activeTab === "pos_sales" ? (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              [isAr ? "مبيعات POS المعتمدة" : "Approved POS Sales", "898,230 EGP"],
              [isAr ? "معاملات الكاشير" : "POS Transactions", "4,890"],
              [isAr ? "مرتجعات POS" : "POS Returns", "74 (-18,420 EGP)"],
              [isAr ? "سجلات مستبعدة" : "Excluded Records", "14"],
            ].map(([lbl, val]) => (
              <Card key={lbl} className="gap-1 p-4">
                <span className="text-xs text-muted-foreground">{lbl}</span>
                <span className="font-mono text-xl font-bold text-primary">
                  {val}
                </span>
              </Card>
            ))}
          </div>
          <Card className="overflow-hidden p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "الفرع" : "Branch"}</TableHead>
                  <TableHead>{isAr ? "مبيعات POS" : "POS Sales"}</TableHead>
                  <TableHead>{isAr ? "عدد المعاملات" : "Transactions"}</TableHead>
                  <TableHead>{isAr ? "فاشلة / مستبعدة" : "Excluded"}</TableHead>
                  <TableHead>{isAr ? "آخر مزامنة" : "Last Sync"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {retailBranches.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="text-xs font-bold text-primary">
                      {b.name}
                    </TableCell>
                    <TableCell className="font-mono text-xs font-bold">
                      {b.posSales.toLocaleString()} EGP
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {b.posTransactions}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-destructive">
                      {b.failedRecords}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {b.lastSyncAt}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      ) : null}

      {/* TAB 5: BRANCH PERFORMANCE */}
      {activeTab === "branches" ? (
        <div className="flex flex-col gap-4">
          <Card className="gap-3 p-5">
            <h2 className="text-sm font-bold text-primary">
              {isAr
                ? "مقارنة مبيعات فروع السويس (الموقع مقابل POS)"
                : "Suez Branches Comparison (Web vs POS)"}
            </h2>
            <ChartContainer config={BAR_CONFIG} className="h-64 w-full">
              <BarChart
                data={retailBranches.map((b) => ({
                  name: b.name.replace("فرع ", ""),
                  webSales: b.webSales,
                  posSales: b.posSales,
                }))}
              >
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar
                  dataKey="posSales"
                  fill="var(--brand-navy)"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="webSales"
                  fill="var(--brand-orange)"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ChartContainer>
          </Card>
        </div>
      ) : null}

      {/* TAB 6: PRODUCTS ANALYTICS */}
      {activeTab === "products" ? (
        <Card className="overflow-hidden p-0">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-sm font-bold text-primary">
              {isAr
                ? "تحليل حركة المنتجات الأكثر والأقل مبيعًا"
                : "Top & Slow-Moving Products Report"}
            </h2>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{isAr ? "المنتج" : "Product"}</TableHead>
                <TableHead>{isAr ? "التصنيف" : "Category"}</TableHead>
                <TableHead>{isAr ? "الوحدات المباعة" : "Units Sold"}</TableHead>
                <TableHead>{isAr ? "إجمالي المبيعات" : "Revenue"}</TableHead>
                <TableHead>{isAr ? "الحركة" : "Velocity"}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[
                ["بانادول إكسترا 24 قرص", "أدوية مسكنة", "642", "41,730 EGP", "سريع"],
                ["لاروش بوزيه غسول إيفاكلار 400 مل", "العناية بالبشرة", "218", "139,520 EGP", "سريع"],
                ["فيتامين د3 5000 وحدة دولية", "فيتامينات ومكملات", "194", "46,560 EGP", "متوسط"],
                ["موستيلا شامبو أطفال 500 مل", "الأم والطفل", "82", "34,440 EGP", "متوسط"],
                ["فنتولين بخاخ 100 ميكروجرام", "الجهاز التنفسي", "164", "24,600 EGP", "سريع"],
              ].map(([name, cat, units, rev, vel]) => (
                <TableRow key={name}>
                  <TableCell className="text-xs font-bold text-primary">
                    {name}
                  </TableCell>
                  <TableCell className="text-xs">{cat}</TableCell>
                  <TableCell className="font-mono text-xs font-bold">
                    {units}
                  </TableCell>
                  <TableCell className="font-mono text-xs">{rev}</TableCell>
                  <TableCell>
                    <Badge variant={vel === "سريع" ? "success" : "info"}>
                      {vel}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : null}

      {/* TAB 7: INVENTORY ANALYTICS */}
      {activeTab === "inventory" ? (
        <Card className="overflow-hidden p-0">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-sm font-bold text-primary">
              {isAr
                ? "ملخص صحة المخزون والنواقص وصلاحية التشغيلات"
                : "Inventory Health, Shortages & Expiry Report"}
            </h2>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{isAr ? "الصنف" : "Item"}</TableHead>
                <TableHead>{isAr ? "الموقع" : "Location"}</TableHead>
                <TableHead>{isAr ? "المتاح" : "Available"}</TableHead>
                <TableHead>{isAr ? "الحد الأدنى" : "Min"}</TableHead>
                <TableHead>{isAr ? "انتهاء الصلاحية" : "Expiry"}</TableHead>
                <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inventory.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="text-xs font-bold text-primary">
                    {row.productName}
                  </TableCell>
                  <TableCell className="text-xs">{row.locationName}</TableCell>
                  <TableCell className="font-mono text-xs font-bold">
                    {row.availableQty}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {row.minThreshold}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {row.expiryDate}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        row.status === "in_stock"
                          ? "success"
                          : row.status === "low_stock"
                            ? "warning"
                            : "destructive"
                      }
                    >
                      {row.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : null}

      {/* TAB 8: ORDERS & FULFILLMENT */}
      {activeTab === "orders" ? (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              [isAr ? "نسبة التسليم في الموعد" : "On-Time SLA", "94.2%"],
              [isAr ? "متوسط مراجعة الصيدلي" : "Avg Rx Review", "14 min"],
              [isAr ? "طلبات التجميع المتعدد" : "Multi-Branch Consolidated", "18%"],
              [isAr ? "طلبات حالية بالنظام" : "Live Tracked Orders", String(orders.length)],
            ].map(([lbl, val]) => (
              <Card key={lbl} className="gap-1 p-4">
                <span className="text-xs text-muted-foreground">{lbl}</span>
                <span className="font-mono text-xl font-bold text-primary">
                  {val}
                </span>
              </Card>
            ))}
          </div>
          <Card className="overflow-hidden p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "الطلب" : "Order"}</TableHead>
                  <TableHead>{isAr ? "العميل" : "Customer"}</TableHead>
                  <TableHead>{isAr ? "الفرع" : "Branch"}</TableHead>
                  <TableHead>{isAr ? "المسؤول" : "Assignee"}</TableHead>
                  <TableHead>{isAr ? "القيمة" : "Total"}</TableHead>
                  <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-mono text-xs font-bold text-primary">
                      #{o.orderNumber}
                    </TableCell>
                    <TableCell className="text-xs">{o.customerName}</TableCell>
                    <TableCell className="text-xs">{o.branchName}</TableCell>
                    <TableCell className="text-xs">{o.assignedTo}</TableCell>
                    <TableCell className="font-mono text-xs font-bold">
                      {o.total.toLocaleString()} EGP
                    </TableCell>
                    <TableCell>
                      <Badge variant="info">{o.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      ) : null}

      {/* TAB 9: PAYMENTS ANALYTICS */}
      {activeTab === "payments" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card className="gap-4 p-5">
            <h2 className="text-sm font-bold text-primary">
              {isAr
                ? "مدفوعات الموقع الإلكتروني (386,420 EGP)"
                : "Website Payments"}
            </h2>
            <div className="flex flex-col gap-3">
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span>{isAr ? "الدفع عند الاستلام (COD)" : "Cash on Delivery"}</span>
                  <span className="font-mono font-bold text-primary">
                    241,800 EGP (62.6%)
                  </span>
                </div>
                <Progress value={62.6} className="h-2.5" />
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span>{isAr ? "بطاقة بنكية (Visa / Mastercard)" : "Visa Card"}</span>
                  <span className="font-mono font-bold text-info">
                    144,620 EGP (37.4%)
                  </span>
                </div>
                <Progress value={37.4} className="h-2.5" />
              </div>
            </div>
          </Card>

          <Card className="gap-4 p-5">
            <h2 className="text-sm font-bold text-primary">
              {isAr
                ? "مدفوعات الفروع POS المعتمدة (898,230 EGP)"
                : "Approved POS Payments"}
            </h2>
            <div className="flex flex-col gap-3">
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span>{isAr ? "نقدي بالكاشير — POS" : "POS Cash"}</span>
                  <span className="font-mono font-bold text-primary">
                    612,430 EGP (68.2%)
                  </span>
                </div>
                <Progress value={68.2} className="h-2.5" />
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span>{isAr ? "ماكينة بطاقة بنكية — POS" : "POS Card Terminal"}</span>
                  <span className="font-mono font-bold text-info">
                    285,800 EGP (31.8%)
                  </span>
                </div>
                <Progress value={31.8} className="h-2.5" />
              </div>
            </div>
          </Card>
        </div>
      ) : null}

      {/* Custom Report Builder Dialog */}
      <Dialog open={customOpen} onOpenChange={setCustomOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {isAr ? "إنشاء تقرير مخصص" : "Create Custom Report"}
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3 py-2">
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "عنوان التقرير" : "Report Title"}</Label>
              <Input
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder={
                  isAr ? "تقرير مبيعات فروع السويس الأسبوعي" : "Weekly Suez Sales"
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "نطاق البيانات" : "Data Scope"}</Label>
              <Select value={customScope} onValueChange={setCustomScope}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sales">
                    {isAr ? "المبيعات (الموقع + POS)" : "Sales (Web + POS)"}
                  </SelectItem>
                  <SelectItem value="inventory">
                    {isAr ? "المخزون والنواقص" : "Inventory & Shortages"}
                  </SelectItem>
                  <SelectItem value="orders">
                    {isAr ? "الطلبات والتجهيز" : "Orders & Fulfillment"}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCustomOpen(false)}>
              {isAr ? "إلغاء" : "Cancel"}
            </Button>
            <Button
              onClick={() => {
                setCustomOpen(false);
                setCustomTitle("");
                toast.success(
                  isAr
                    ? "تم إنشاء وتصدير التقرير المخصص بنجاح"
                    : "Custom report generated"
                );
              }}
            >
              {isAr ? "إنشاء وتصدير" : "Generate"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
