"use client";

import * as React from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Banknote,
  CalendarClock,
  ClipboardCheck,
  Clock,
  Globe,
  HardDrive,
  Package,
  RefreshCw,
  RotateCcw,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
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
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { useAdmin } from "@/features/admin/admin-context";
import { canAccessModule, canAccessPath } from "@/lib/admin-access";
import {
  OVERVIEW_DAILY_SALES,
  OVERVIEW_WEEKLY_SALES,
} from "@/data/admin-seed";
import type { Locale } from "@/types/domain";

const SALES_CHART_CONFIG = {
  pos: { label: "مبيعات الفروع (POS)", color: "var(--brand-navy)" },
  web: { label: "مبيعات الموقع الإلكتروني", color: "var(--brand-blue)" },
} satisfies ChartConfig;

const SOURCES_DONUT_CONFIG = {
  pos: { label: "مبيعات الفروع (POS)", color: "var(--brand-navy)" },
  web: { label: "الموقع الإلكتروني", color: "var(--brand-blue)" },
} satisfies ChartConfig;

const EXPIRY_ALERTS = [
  {
    batch: "B-24091",
    date: "2026-12-10",
    name: "قطرة عين سيستان ألترا 10 مل",
    branch: "فرع بورتوفيق",
    qty: 6,
    expired: true,
  },
  {
    batch: "B-25114",
    date: "2027-01-18",
    name: "شراب برونشيكم للأطفال 100 مل",
    branch: "فرع الأربعين الرئيسي",
    qty: 14,
    expired: false,
  },
  {
    batch: "B-25088",
    date: "2027-01-29",
    name: "كريم بيبانثين مرطب 30 جم",
    branch: "فرع فيصل",
    qty: 11,
    expired: false,
  },
];

const LOW_STOCK_ROWS = [
  { name: "بانادول إكسترا 24 قرص", barcode: "6221034001124", branch: "فرع بورتوفيق", stock: "4 / 20", status: "عجز حرج (16-)", critical: true },
  { name: "أوجمنتين 1 جم 14 قرص", barcode: "6223000412098", branch: "فرع فيصل", stock: "7 / 15", status: "منخفض (8-)", critical: false },
  { name: "كونكور 5 مجم 30 قرص", barcode: "6224001892310", branch: "فرع الأربعين الرئيسي", stock: "9 / 25", status: "منخفض (16-)", critical: false },
  { name: "فيتامين د3 5000 وحدة", barcode: "6221099823401", branch: "فرع فيصل", stock: "2 / 10", status: "عجز حرج (8-)", critical: true },
];

export function AdminOverviewView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const {
    staff,
    branches,
    selectedBranchId,
    setSelectedBranchId,
    lastRefreshedAt,
    refreshData,
    auditLog,
  } = useAdmin();

  const [dateRange, setDateRange] = React.useState("30d");
  const [salesSource, setSalesSource] = React.useState("all");
  const [chartGranularity, setChartGranularity] = React.useState<"daily" | "weekly" | "monthly">("weekly");

  const activeBranches = branches.filter((b) => b.type === "branch");
  const visibleBranches =
    selectedBranchId === "all"
      ? activeBranches.slice(0, 3)
      : activeBranches.filter((b) => b.id === selectedBranchId);

  const rangeMultiplier = dateRange === "7d" ? 0.28 : dateRange === "90d" ? 2.6 : 1;
  const webSales =
    salesSource === "pos"
      ? 0
      : Math.round(
          visibleBranches.reduce((s, b) => s + b.webSales, 0) * rangeMultiplier
        );
  const posSales =
    salesSource === "web"
      ? 0
      : Math.round(
          visibleBranches.reduce((s, b) => s + b.posSales, 0) * rangeMultiplier
        );
  const totalSales = webSales + posSales;
  const visibleAlerts = [
    { tag: isAr ? "مراجعة صيدلي" : "Pharmacist", title: isAr ? "7 وصفات طبية بانتظار اعتماد الصيدلي قبل التجهيز" : "7 prescriptions awaiting pharmacist approval", sub: isAr ? "فرع الأربعين الرئيسي • منذ 12 دقيقة" : "El-Arbaeen • 12m ago", cta: isAr ? "مراجعة" : "Review", href: "/admin/orders", variant: "warning" as const },
    { tag: isAr ? "تأمين" : "Insurance", title: isAr ? "5 طلبات تأمين طبي بانتظار التحقق والموافقة" : "5 insurance claims awaiting verification", sub: isAr ? "فرع فيصل • منذ 25 دقيقة" : "Faisal • 25m ago", cta: isAr ? "فحص" : "Inspect", href: "/admin/customers", variant: "info" as const },
    { tag: isAr ? "عاجل • POS" : "Urgent • POS", title: isAr ? "3 سجلات مبيعات فشلت أثناء مزامنة نقاط البيع" : "3 failed POS sales records need resolution", sub: isAr ? "فرع بورتوفيق • منذ 3 ساعات" : "Port Tawfik • 3h ago", cta: isAr ? "معالجة" : "Resolve", href: "/admin/pos", variant: "destructive" as const },
    { tag: isAr ? "مخزون حرج" : "Critical Stock", title: isAr ? "نفاد وشيك لصنف بانادول إكسترا (4 عبوات متبقية)" : "Panadol Extra critically low (4 left)", sub: isAr ? "فرع بورتوفيق • منذ 4 ساعات" : "Port Tawfik • 4h ago", cta: isAr ? "تحويل مخزون" : "Transfer", href: "/admin/inventory", variant: "destructive" as const },
  ].filter((alert) => canAccessPath(staff.role, alert.href));
  const webShare = totalSales > 0 ? ((webSales / totalSales) * 100).toFixed(1) : "0.0";
  const posShare = totalSales > 0 ? ((posSales / totalSales) * 100).toFixed(1) : "0.0";
  const webOrdersCount = Math.round(384 * rangeMultiplier * (visibleBranches.length / 3));
  const aov = webOrdersCount > 0 ? (webSales / webOrdersCount).toFixed(2) : "0.00";

  const chartData =
    chartGranularity === "daily" ? OVERVIEW_DAILY_SALES : OVERVIEW_WEEKLY_SALES;

  const donutData = [
    { key: "pos", name: isAr ? "مبيعات الفروع (POS)" : "Branch POS", value: posSales || 1, color: "var(--brand-navy)" },
    { key: "web", name: isAr ? "الموقع الإلكتروني" : "Website", value: webSales || 1, color: "var(--brand-blue)" },
  ];

  const handleResetFilters = () => {
    setDateRange("30d");
    setSalesSource("all");
    setSelectedBranchId("all");
  };

  return (
    <div className="mx-auto flex max-w-350 flex-col gap-5">
      {/* Page Header matching Figma 28:466 */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>{isAr ? "الرئيسية" : "Home"}</span>
            <span>›</span>
            <span className="font-semibold text-primary">
              {isAr ? "نظرة عامة" : "Overview"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl leading-8 font-bold text-primary">
              {isAr ? "نظرة عامة" : "Dashboard Overview"}
            </h1>
            <Badge variant="info">
              {isAr ? "بيانات استرشادية توضيحية" : "Demo Operational Data"}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {isAr
              ? "ملخص الأداء التشغيلي والمبيعات والطلبات وحالة المخزون ومزامنة نقاط البيع عبر فروع صيدليات آل عمران."
              : "Operational summary of sales, orders, inventory health, and POS sync across Al-Omran Suez branches."}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 font-mono text-xs text-muted-foreground">
            <Clock className="size-3.5 text-info" />
            <span>
              {isAr ? "آخر تحديث:" : "Updated:"} {lastRefreshedAt}
            </span>
          </span>
          <Button
            type="button"
            variant="default"
            size="sm"
            className="h-9 gap-1.5 px-4 font-semibold"
            onClick={() => {
              refreshData();
              toast.success(isAr ? "تم تحديث مؤشرات لوحة التحكم" : "Dashboard refreshed");
            }}
          >
            <RefreshCw className="size-3.5" />
            <span>{isAr ? "تحديث البيانات" : "Refresh"}</span>
          </Button>
        </div>
      </div>

      {/* Filter Bar Card */}
      <Card className="gap-3 rounded-xl border border-border bg-card p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-muted-foreground">
              {isAr ? "نطاق التاريخ" : "Date Range"}
            </span>
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">{isAr ? "آخر 7 أيام" : "Last 7 Days"}</SelectItem>
                <SelectItem value="30d">{isAr ? "آخر 30 يومًا" : "Last 30 Days"}</SelectItem>
                <SelectItem value="90d">{isAr ? "آخر 90 يومًا" : "Last 90 Days"}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-muted-foreground">
              {isAr ? "الفرع (وفق الصلاحيات)" : "Branch (RBAC Scope)"}
            </span>
            <Select value={selectedBranchId} onValueChange={setSelectedBranchId}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  {isAr ? "جميع الفروع المتاحة (السويس)" : "All Authorized Branches"}
                </SelectItem>
                {activeBranches.map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    {b.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-muted-foreground">
              {isAr ? "مصدر المبيعات" : "Sales Channel"}
            </span>
            <Select value={salesSource} onValueChange={setSalesSource}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{isAr ? "جميع المصادر" : "All Sources"}</SelectItem>
                <SelectItem value="web">{isAr ? "الموقع الإلكتروني" : "Website"}</SelectItem>
                <SelectItem value="pos">{isAr ? "فروع POS" : "Branch POS"}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
          <Badge variant="secondary" className="font-normal text-primary">
            {isAr
              ? `نطاق العرض الحالي: ${dateRange === "30d" ? "آخر 30 يومًا" : dateRange === "7d" ? "آخر 7 أيام" : "آخر 90 يومًا"} • ${selectedBranchId === "all" ? "جميع الفروع المتاحة" : visibleBranches[0]?.name ?? ""} • ${salesSource === "all" ? "جميع المصادر" : salesSource === "web" ? "الموقع الإلكتروني" : "فروع POS"}`
              : `Active scope: ${dateRange} • ${selectedBranchId}`}
          </Badge>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={handleResetFilters}
            className="gap-1 text-info hover:text-primary"
          >
            <RotateCcw className="size-3.5" />
            <span>{isAr ? "إعادة ضبط الفلاتر" : "Reset Filters"}</span>
          </Button>
        </div>
      </Card>

      {/* KPI Section (Exact 3 + 2 Figma Layout) */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-primary">
            {isAr ? "مؤشرات الأداء الرئيسية" : "Key Performance Indicators"}
          </h2>
          <span className="text-xs text-muted-foreground">
            {isAr ? "مقارنة بالفترة السابقة (30 يومًا)" : "vs previous period"}
          </span>
        </div>

        {/* Row 1: 3 Revenue KPIs */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card className="gap-3 rounded-xl border border-border bg-card p-5">
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium text-muted-foreground">
                  {isAr ? "KPI 01 • إجمالي المبيعات" : "KPI 01 • Total Sales"}
                </span>
                <p className="font-mono text-2xl font-bold text-primary tabular-nums">
                  {totalSales.toLocaleString()}{" "}
                  <span className="font-sans text-xs font-semibold">
                    {isAr ? "ج.م" : "EGP"}
                  </span>
                </p>
              </div>
              <span className="flex size-10 items-center justify-center rounded-lg bg-secondary text-primary">
                <Banknote className="size-5" />
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <Badge variant="success">+12.4%</Badge>
              <span className="text-muted-foreground">
                {isAr ? "عن الفترة السابقة" : "vs prev period"}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-2.5 text-[11px] text-muted-foreground">
              <span>
                {isAr ? "الموقع:" : "Web:"} {webSales.toLocaleString()}
              </span>
              <span>
                {isAr ? "فروع POS:" : "POS:"} {posSales.toLocaleString()}
              </span>
            </div>
          </Card>

          <Card className="gap-3 rounded-xl border border-border bg-card p-5">
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium text-muted-foreground">
                  {isAr ? "KPI 02 • مبيعات الموقع الإلكتروني" : "KPI 02 • Website Sales"}
                </span>
                <p className="font-mono text-2xl font-bold text-primary tabular-nums">
                  {webSales.toLocaleString()}{" "}
                  <span className="font-sans text-xs font-semibold">
                    {isAr ? "ج.م" : "EGP"}
                  </span>
                </p>
              </div>
              <span className="flex size-10 items-center justify-center rounded-lg bg-info-soft text-info">
                <Globe className="size-5" />
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <Badge variant="success">+18.2%</Badge>
              <span className="text-muted-foreground">
                {isAr ? "مقارنة بالفترة السابقة" : "vs prev period"}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-2.5 text-[11px] text-muted-foreground">
              <span>{isAr ? "الحصة من إجمالي المبيعات" : "Share of total sales"}</span>
              <span className="font-mono font-bold text-primary">{webShare}%</span>
            </div>
          </Card>

          <Card className="gap-3 rounded-xl border border-border bg-card p-5">
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium text-muted-foreground">
                  {isAr ? "KPI 03 • مبيعات الفروع (POS)" : "KPI 03 • Branch POS Sales"}
                </span>
                <p className="font-mono text-2xl font-bold text-primary tabular-nums">
                  {posSales.toLocaleString()}{" "}
                  <span className="font-sans text-xs font-semibold">
                    {isAr ? "ج.م" : "EGP"}
                  </span>
                </p>
              </div>
              <span className="flex size-10 items-center justify-center rounded-lg bg-secondary text-primary">
                <HardDrive className="size-5" />
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <Badge variant="success">+9.8%</Badge>
              <span className="text-muted-foreground">
                {isAr ? "مبيعات خارجية مستوردة" : "Imported external POS"}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-2.5 text-[11px] text-muted-foreground">
              <span>{isAr ? "الحصة من إجمالي المبيعات" : "Share of total sales"}</span>
              <span className="font-mono font-bold text-primary">{posShare}%</span>
            </div>
          </Card>
        </div>

        {/* Row 2: 2 Order KPIs */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card className="gap-2.5 rounded-xl border border-border bg-card p-5">
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium text-muted-foreground">
                  {isAr
                    ? "KPI 04 • إجمالي الطلبات (طلبات الموقع الإلكتروني)"
                    : "KPI 04 • Total Website Orders"}
                </span>
                <p className="font-mono text-2xl font-bold text-primary tabular-nums">
                  {webOrdersCount}{" "}
                  <span className="font-sans text-xs font-semibold text-muted-foreground">
                    {isAr ? "طلب إلكتروني مؤهل" : "qualified web orders"}
                  </span>
                </p>
              </div>
              <span className="flex size-10 items-center justify-center rounded-lg bg-secondary text-primary">
                <ShoppingBag className="size-5" />
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <Badge variant="success">+14.6%</Badge>
              <span className="text-muted-foreground">
                {isAr ? "زيادة عن الفترة السابقة (335 طلبًا)" : "up from 335 orders"}
              </span>
            </div>
          </Card>

          <Card className="gap-2.5 rounded-xl border border-border bg-card p-5">
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium text-muted-foreground">
                  {isAr ? "KPI 05 • متوسط قيمة الطلب (AOV)" : "KPI 05 • Average Order Value"}
                </span>
                <div className="flex items-center gap-2.5">
                  <p className="font-mono text-2xl font-bold text-primary tabular-nums">
                    {aov}{" "}
                    <span className="font-sans text-xs font-semibold">
                      {isAr ? "ج.م" : "EGP"}
                    </span>
                  </p>
                  <Badge variant="success">+3.1%</Badge>
                </div>
              </div>
              <span className="flex size-10 items-center justify-center rounded-lg bg-secondary text-info">
                <TrendingUp className="size-5" />
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              {isAr
                ? "يُحسب من طلبات الموقع المؤهلة فقط — لا يشمل معاملات POS"
                : "Calculated strictly from website orders — excludes POS receipts"}
            </p>
          </Card>
        </div>
      </section>

      {/* Charts Row: Sales Trend BarChart + Sales Sources Donut */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="gap-4 rounded-xl border border-border bg-card p-5 lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-primary">
                {isAr ? "تحليل اتجاه المبيعات" : "Sales Trend Analysis"}
              </h2>
              <p className="text-xs text-muted-foreground">
                {isAr
                  ? "مقارنة مبيعات الموقع الإلكتروني مقابل مبيعات الفروع الخارجية (POS)"
                  : "Website sales vs imported external branch POS sales"}
              </p>
            </div>
            <div className="flex items-center rounded-lg border border-border bg-background p-0.5">
              {(
                [
                  { id: "daily", ar: "يومي", en: "Daily" },
                  { id: "weekly", ar: "أسبوعي", en: "Weekly" },
                  { id: "monthly", ar: "شهري", en: "Monthly" },
                ] as const
              ).map((tab) => (
                <Button
                  key={tab.id}
                  type="button"
                  size="xs"
                  variant={chartGranularity === tab.id ? "default" : "ghost"}
                  onClick={() => setChartGranularity(tab.id)}
                >
                  {isAr ? tab.ar : tab.en}
                </Button>
              ))}
            </div>
          </div>

          <ChartContainer config={SALES_CHART_CONFIG} className="h-64 w-full">
            <BarChart data={chartData} barGap={6}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} width={48} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="pos" fill="var(--brand-navy)" radius={[6, 6, 0, 0]} maxBarSize={32} />
              <Bar dataKey="web" fill="var(--brand-blue)" radius={[6, 6, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ChartContainer>
        </Card>

        <Card className="justify-between gap-4 rounded-xl border border-border bg-card p-5 lg:col-span-4">
          <div>
            <h2 className="text-base font-bold text-primary">
              {isAr ? "توزيع مصادر المبيعات" : "Sales Channel Mix"}
            </h2>
            <p className="text-xs text-muted-foreground">
              {isAr
                ? "نسبة مساهمة كل قناة في إجمالي الإيرادات"
                : "Revenue contribution by channel"}
            </p>
          </div>

          <div className="relative mx-auto flex size-48 items-center justify-center">
            <ChartContainer config={SOURCES_DONUT_CONFIG} className="size-48">
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent />} />
                <Pie
                  data={donutData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={56}
                  outerRadius={80}
                  strokeWidth={2}
                >
                  {donutData.map((entry) => (
                    <Cell key={entry.key} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[11px] text-muted-foreground">
                {isAr ? "الإجمالي" : "Total"}
              </span>
              <span className="font-mono text-lg font-bold text-primary">
                {(totalSales / 1000).toFixed(1)}k
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2 text-xs">
            <div className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2">
              <span className="flex items-center gap-2 font-medium">
                <span className="size-2.5 rounded-full bg-brand-navy" />
                {isAr ? "مبيعات الفروع (POS)" : "Branch POS"}
              </span>
              <span className="font-mono font-bold text-primary">{posShare}%</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2">
              <span className="flex items-center gap-2 font-medium">
                <span className="size-2.5 rounded-full bg-brand-blue" />
                {isAr ? "الموقع الإلكتروني" : "Website"}
              </span>
              <span className="font-mono font-bold text-primary">{webShare}%</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Authorized Branches Comparison Table */}
      <Card className="gap-4 rounded-xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-primary">
              {isAr
                ? "مقارنة أداء الفروع المصرح بها (السويس)"
                : "Authorized Branch Performance (Suez)"}
            </h2>
            <p className="text-xs text-muted-foreground">
              {isAr
                ? "إجمالي المبيعات، معاملات نقاط البيع المستوردة، ومعدل النمو مقارنة بالفترة السابقة"
                : "Total sales, imported POS transactions, and growth rate"}
            </p>
          </div>
          {canAccessModule(staff.role, "reports") ? (
            <Button asChild variant="link" size="xs" className="gap-1 px-0 text-info">
              <Link href="/admin/reports">
                <span>{isAr ? "عرض التقارير التفصيلية" : "Detailed Reports"}</span>
                <ArrowLeft className="size-3.5 ltr:rotate-180" />
              </Link>
            </Button>
          ) : null}
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{isAr ? "الفرع" : "Branch"}</TableHead>
                <TableHead>{isAr ? "إجمالي المبيعات" : "Total Sales"}</TableHead>
                <TableHead>{isAr ? "مبيعات الموقع" : "Web Sales"}</TableHead>
                <TableHead>{isAr ? "مبيعات POS" : "POS Sales"}</TableHead>
                <TableHead>{isAr ? "معاملات POS" : "POS Txns"}</TableHead>
                <TableHead>{isAr ? "المقارنة بالفترة السابقة" : "Growth"}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleBranches.map((branch) => (
                <TableRow key={branch.id}>
                  <TableCell className="font-bold text-primary">{branch.name}</TableCell>
                  <TableCell className="font-mono font-bold">
                    {(branch.webSales + branch.posSales).toLocaleString()} {isAr ? "ج.م" : "EGP"}
                  </TableCell>
                  <TableCell className="font-mono">
                    {branch.webSales.toLocaleString()} {isAr ? "ج.م" : "EGP"}
                  </TableCell>
                  <TableCell className="font-mono">
                    {branch.posSales.toLocaleString()} {isAr ? "ج.م" : "EGP"}
                  </TableCell>
                  <TableCell className="font-mono">
                    {branch.posTransactions.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Badge variant="success">+{branch.growthPct}%</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Online Orders Overview */}
      <Card className="gap-4 rounded-xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-primary">
              {isAr ? "نظرة عامة على الطلبات الإلكترونية" : "Online Orders Overview"}
            </h2>
            <p className="text-xs text-muted-foreground">
              {isAr
                ? "توزيع الطلبات حسب الحالة التشغيلية الحالية والمراجعات المطلوبة"
                : "Distribution of web orders by current operational status"}
            </p>
          </div>
          {canAccessModule(staff.role, "orders") ? (
            <Button asChild variant="outline" size="xs" className="gap-1">
              <Link href="/admin/orders">
                <span>{isAr ? "إدارة الطلبات" : "Manage Orders"}</span>
                <ArrowLeft className="size-3.5 ltr:rotate-180" />
              </Link>
            </Button>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {[
            { label: isAr ? "الطلبات الجديدة" : "New Orders", val: 12, tag: isAr ? "جديد" : "New", variant: "info" as const },
            { label: isAr ? "الطلبات قيد المعالجة" : "In Processing", val: 24, tag: isAr ? "قيد التجهيز" : "Preparing", variant: "secondary" as const },
            { label: isAr ? "الطلبات المكتملة" : "Completed", val: 328, tag: isAr ? "مكتمل" : "Done", variant: "success" as const },
            { label: isAr ? "تنتظر مراجعة الصيدلي" : "Awaiting Pharmacist", val: 7, tag: isAr ? "مراجعة طبية" : "Rx Review", variant: "warning" as const },
            { label: isAr ? "طلبات التأمين قيد المراجعة" : "Insurance Review", val: 5, tag: isAr ? "تأمين" : "Insurance", variant: "warning" as const },
            { label: isAr ? "طلبات تحتاج إلى متابعة" : "Needs Follow-up", val: 4, tag: isAr ? "يتطلب إجراء" : "Action Needed", variant: "destructive" as const },
          ].map((tile) => (
            <div
              key={tile.label}
              className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background p-4"
            >
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">{tile.label}</span>
                <span className="font-mono text-2xl font-bold text-primary">
                  {tile.val}
                </span>
              </div>
              <Badge variant={tile.variant}>{tile.tag}</Badge>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-info-border bg-info-soft px-4 py-3 text-xs">
          <div className="flex items-start gap-2.5">
            <Package className="mt-0.5 size-4 shrink-0 text-info" />
            <div>
              <p className="font-bold text-primary">
                {isAr
                  ? "4 طلبات بانتظار تجميع المخزون من الفروع"
                  : "4 orders awaiting multi-branch stock consolidation"}
              </p>
              <p className="text-muted-foreground">
                {isAr
                  ? "تُشحن طلبات العميل في شحنة موحدة واحدة فور اكتمال تجميع الأصناف من الفروع المعنية."
                  : "Customer orders ship in a single unified parcel once items arrive from branches."}
              </p>
            </div>
          </div>
          {canAccessModule(staff.role, "orders") ? (
            <Button asChild variant="link" size="xs" className="gap-1 px-0 font-bold text-primary">
              <Link href="/admin/orders">
                <span>{isAr ? "متابعة طلبات التجميع" : "Track Consolidation"}</span>
                <ArrowLeft className="size-3.5 ltr:rotate-180" />
              </Link>
            </Button>
          ) : null}
        </div>
      </Card>

      {/* Inventory Health Strip */}
      <Card className="gap-4 rounded-xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-primary">
              {isAr ? "نظرة عامة على المخزون" : "Inventory Health Overview"}
            </h2>
            <p className="text-xs text-muted-foreground">
              {isAr
                ? "ملخص الأرصدة، تنبيهات الحد الأدنى لكل منتج في كل فرع، وحالة الصلاحية"
                : "Summary of stock levels, minimum thresholds, and expiry tracking"}
            </p>
          </div>
          {canAccessModule(staff.role, "inventory") ? (
            <Button asChild variant="outline" size="xs" className="gap-1">
              <Link href="/admin/inventory">
                <span>{isAr ? "فتح إدارة المخزون" : "Open Inventory"}</span>
                <ArrowLeft className="size-3.5 ltr:rotate-180" />
              </Link>
            </Button>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: isAr ? "المخزون المتاح" : "Available", val: "14,820", cls: "border-border bg-background text-primary" },
            { label: isAr ? "المخزون المحجوز" : "Reserved", val: "312", cls: "border-border bg-background text-info" },
            { label: isAr ? "قيد التحويل" : "In Transfer", val: "85", cls: "border-info-border bg-info-soft text-primary" },
            { label: isAr ? "أقل من الحد الأدنى" : "Below Min", val: "14", cls: "border-warning/30 bg-warning-soft text-warning-soft-foreground" },
            { label: isAr ? "يقترب من الانتهاء" : "Expiring Soon", val: "9", cls: "border-warning/30 bg-warning-soft text-warning-soft-foreground" },
            { label: isAr ? "منتهي الصلاحية" : "Expired", val: "3", cls: "border-destructive/30 bg-destructive-soft text-destructive-soft-foreground" },
          ].map((box) => (
            <div key={box.label} className={`flex flex-col gap-1 rounded-xl border p-3.5 ${box.cls}`}>
              <span className="text-[11px] font-medium opacity-85">{box.label}</span>
              <span className="font-mono text-xl font-bold tabular-nums">{box.val}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Low Stock + Expiry Alerts Split */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="gap-4 rounded-xl border border-border bg-card p-5 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-bold text-primary">
              <AlertTriangle className="size-4.5 text-warning" />
              <span>{isAr ? "تنبيهات انخفاض المخزون" : "Low Stock Alerts"}</span>
            </h2>
            <Badge variant="warning">
              {isAr ? "14 صنفًا دون الحد الأدنى" : "14 below minimum"}
            </Badge>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "المنتج والباركود" : "Product & Barcode"}</TableHead>
                  <TableHead>{isAr ? "الفرع" : "Branch"}</TableHead>
                  <TableHead>{isAr ? "المتاح / الحد الأدنى" : "Avail / Min"}</TableHead>
                  <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {LOW_STOCK_ROWS.map((row) => (
                  <TableRow key={row.barcode}>
                    <TableCell>
                      <p className="text-xs font-bold text-primary">{row.name}</p>
                      <p className="font-mono text-[11px] text-muted-foreground">{row.barcode}</p>
                    </TableCell>
                    <TableCell className="text-xs">{row.branch}</TableCell>
                    <TableCell className="font-mono text-xs font-bold">{row.stock}</TableCell>
                    <TableCell>
                      <Badge variant={row.critical ? "destructive" : "warning"}>
                        {row.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>

        <Card className="gap-4 rounded-xl border border-border bg-card p-5 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-bold text-primary">
              <CalendarClock className="size-4.5 text-destructive" />
              <span>{isAr ? "تنبيهات الصلاحية والتشغيلات" : "Expiry & Batch Alerts"}</span>
            </h2>
            {canAccessModule(staff.role, "inventory") ? (
              <Link href="/admin/inventory" className="text-xs font-semibold text-info hover:underline">
                {isAr ? "عرض الكل" : "View All"}
              </Link>
            ) : null}
          </div>

          <div className="flex flex-col gap-3">
            {EXPIRY_ALERTS.map((item) => (
              <div
                key={item.batch}
                className="flex flex-col gap-1.5 rounded-xl border border-border bg-background p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant={item.expired ? "destructive" : "warning"}>
                      {item.expired
                        ? isAr
                          ? "منتهي الصلاحية"
                          : "Expired"
                        : isAr
                          ? "يقترب من الانتهاء"
                          : "Expiring Soon"}
                    </Badge>
                    <span className="font-mono text-xs font-semibold text-muted-foreground">
                      {item.batch}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-semibold text-primary">
                    {item.date}
                  </span>
                </div>
                <p className="text-xs font-bold text-foreground">{item.name}</p>
                <p className="text-[11px] text-muted-foreground">
                  {item.branch} • {isAr ? "الكمية:" : "Qty:"} {item.qty}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* POS Sync Health Table */}
      <Card className="gap-4 rounded-xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-primary">
              {isAr
                ? "حالة الفروع ومزامنة نقاط البيع (POS)"
                : "Branch POS Sync Status"}
            </h2>
            <p className="text-xs text-muted-foreground">
              {isAr
                ? "متابعة حالة استيراد بيانات المبيعات والمخزون من أنظمة الفروع الخارجية"
                : "Monitoring imported sales & inventory batches from external branch POS systems"}
            </p>
          </div>
          {canAccessModule(staff.role, "pos") ? (
            <Button asChild variant="outline" size="xs" className="gap-1">
              <Link href="/admin/pos">
                <span>{isAr ? "إدارة التكامل مع POS" : "Manage POS"}</span>
                <ArrowLeft className="size-3.5 ltr:rotate-180" />
              </Link>
            </Button>
          ) : null}
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{isAr ? "الفرع" : "Branch"}</TableHead>
                <TableHead>{isAr ? "حالة المزامنة" : "Sync State"}</TableHead>
                <TableHead>{isAr ? "آخر مزامنة ناجحة" : "Last Sync"}</TableHead>
                <TableHead>{isAr ? "المعاملات المستوردة" : "Imported Txns"}</TableHead>
                <TableHead>{isAr ? "سجلات فاشلة" : "Failed"}</TableHead>
                <TableHead>{isAr ? "حداثة البيانات" : "Freshness"}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleBranches.map((b) => (
                <TableRow key={b.id}>
                  <TableCell className="font-bold text-primary">{b.name}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        b.posStatus === "connected"
                          ? "success"
                          : b.posStatus === "sync_failed"
                            ? "warning"
                            : "info"
                      }
                    >
                      {b.posStatus === "connected"
                        ? isAr
                          ? "متصل / تمت المزامنة"
                          : "Connected"
                        : b.posStatus === "sync_failed"
                          ? isAr
                            ? "يحتاج إلى مراجعة"
                            : "Needs Review"
                          : isAr
                            ? "جاري التحديث"
                            : "Updating"}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{b.lastSyncAt}</TableCell>
                  <TableCell className="font-mono font-semibold">
                    {b.posTransactions}
                  </TableCell>
                  <TableCell className="font-mono font-bold text-destructive">
                    {b.failedRecords}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        b.failedRecords === 0 ? "success" : "warning"
                      }
                    >
                      {b.failedRecords === 0
                        ? isAr
                          ? "محدّث"
                          : "Fresh"
                        : isAr
                          ? "متأخر"
                          : "Delayed"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Bottom Split: Actionable Alerts + Recent Activity */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="gap-4 rounded-xl border border-border bg-card p-5 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-primary">
              {isAr ? "التنبيهات والإجراءات المطلوبة" : "Alerts & Required Actions"}
            </h2>
            <Badge variant="accent">
              {isAr
                ? `${visibleAlerts.length} إجراءات عاجلة`
                : `${visibleAlerts.length} urgent actions`}
            </Badge>
          </div>

          <div className="flex flex-col gap-3">
            {visibleAlerts.map((alert) => (
              <div
                key={alert.title}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-3.5"
              >
                <div className="flex min-w-0 flex-1 items-start gap-2.5">
                  <Badge variant={alert.variant} className="mt-0.5 shrink-0">
                    {alert.tag}
                  </Badge>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-primary">{alert.title}</p>
                    <p className="text-[11px] text-muted-foreground">{alert.sub}</p>
                  </div>
                </div>
                <Button asChild variant="outline" size="xs" className="shrink-0">
                  <Link href={alert.href}>{alert.cta}</Link>
                </Button>
              </div>
            ))}
          </div>
        </Card>

        <Card className="gap-4 rounded-xl border border-border bg-card p-5 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-bold text-primary">
              <ClipboardCheck className="size-4.5 text-info" />
              <span>{isAr ? "النشاط الأخير" : "Recent Activity"}</span>
            </h2>
            <span className="text-xs text-muted-foreground">
              {isAr ? "أحدث العمليات" : "Latest logs"}
            </span>
          </div>

          <div className="flex flex-col divide-y divide-border">
            {auditLog.slice(0, 5).map((entry) => (
              <div
                key={entry.id}
                className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 flex-col gap-0.5">
                  <p className="text-xs font-bold text-primary">{entry.action}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {entry.actor} • {entry.branch} • {entry.timestamp}
                  </p>
                </div>
                <Badge
                  variant={
                    entry.severity === "success"
                      ? "success"
                      : entry.severity === "warning"
                        ? "warning"
                        : entry.severity === "destructive"
                          ? "destructive"
                          : "secondary"
                  }
                  className="shrink-0"
                >
                  {entry.module}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
