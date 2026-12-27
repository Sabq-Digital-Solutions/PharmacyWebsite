"use client";

import * as React from "react";
import {
  AlertTriangle,
  BarChart3,
  Download,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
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
import { REPORTS_30D_TREND } from "@/data/admin-seed";
import { useAdmin } from "@/features/admin/admin-context";
import type { Locale } from "@/types/domain";

type ReportsTab = "overview" | "sales";

const LINE_CONFIG = {
  pos: { label: "مبيعات POS المعتمدة", color: "var(--brand-navy)" },
  web: { label: "مبيعات الموقع الإلكتروني", color: "var(--brand-orange)" },
} satisfies ChartConfig;

export function AdminReportsAnalyticsView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const { refreshData } = useAdmin();

  const [activeTab, setActiveTab] = React.useState<ReportsTab>("overview");
  const [granularity, setGranularity] = React.useState<"daily" | "weekly" | "monthly" | "quarterly">("daily");

  return (
    <div className="mx-auto flex max-w-350 flex-col gap-5">
      {/* Header matching dash_reports.png & dash_sales_report.png */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>{isAr ? "الرئيسية" : "Home"}</span>
            <span>›</span>
            <span className="font-semibold text-primary">
              {activeTab === "overview"
                ? isAr
                  ? "التقارير والتحليلات"
                  : "Reports & Analytics"
                : isAr
                  ? "تقارير أداء المبيعات"
                  : "Sales Performance"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl leading-8 font-bold text-primary">
              {activeTab === "overview"
                ? isAr
                  ? "التقارير والتحليلات"
                  : "Reports & Analytics"
                : isAr
                  ? "تقارير أداء المبيعات"
                  : "Sales Performance Reports"}
            </h1>
            <Badge variant="info">
              {isAr ? "بيانات توضيحية • بدون أرباح أو تكلفة" : "Read-Only • Excludes COGS/Profit"}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {isAr
              ? "مركز التقارير والتحليلات لمتابعة أداء صيدليات آل عمران ومقارنة المبيعات والفروع والمنتجات والمخزون والعمليات التشغيلية."
              : "Analytics center comparing website & POS sales, Suez branch performance, products, and operations."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => {
              refreshData();
              toast.success(isAr ? "تم تحديث بيانات التقارير" : "Reports refreshed");
            }}
          >
            <RefreshCw className="size-4" />
            <span>{isAr ? "تحديث البيانات" : "Refresh"}</span>
          </Button>
          <Button
            type="button"
            variant="default"
            size="sm"
            className="gap-1.5 font-semibold"
            onClick={() => toast.success(isAr ? "تم تصدير التقرير بصيغة Excel" : "Report exported to Excel")}
          >
            <Download className="size-4" />
            <span>{isAr ? "تصدير التقرير" : "Export Report"}</span>
          </Button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        <Button
          type="button"
          size="sm"
          variant={activeTab === "overview" ? "default" : "outline"}
          className="gap-1.5"
          onClick={() => setActiveTab("overview")}
        >
          <BarChart3 className="size-3.5" />
          <span>{isAr ? "نظرة عامة" : "Overview"}</span>
        </Button>
        <Button
          type="button"
          size="sm"
          variant={activeTab === "sales" ? "default" : "outline"}
          className="gap-1.5"
          onClick={() => setActiveTab("sales")}
        >
          <SlidersHorizontal className="size-3.5" />
          <span>{isAr ? "أداء المبيعات" : "Sales Performance"}</span>
        </Button>
      </div>

      {/* Financial Data Quality Banner matching 28:48628 */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning/30 bg-warning-soft px-4 py-3 text-xs text-warning-soft-foreground">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
          <p className="leading-5">
            <strong>{isAr ? "تنبيه جودة البيانات والضوابط المالية:" : "Data Quality Notice:"}</strong>{" "}
            {isAr
              ? "يتم استبعاد السجلات المرفوضة والتكرارات غير المحلولة من مبيعات POS. فرع حي الأربعين (BR-SUZ-02) متأخر في المزامنة بـ 14 سجلاً بانتظار المراجعة. لا تتضمن التقارير أي حسابات أرباح أو تكلفة بضاعة (COGS)."
              : "Rejected/duplicate POS records are excluded. BR-SUZ-02 has 14 pending records. Reports exclude profit/COGS."}
          </p>
        </div>
        <Badge variant="outline" className="shrink-0 bg-card text-primary">
          {isAr ? "فصل طلبات الموقع عن POS" : "Web & POS Separated"}
        </Badge>
      </div>

      {/* TAB 1: REPORTS OVERVIEW (28:48628) */}
      {activeTab === "overview" ? (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              { label: isAr ? "إجمالي المبيعات (المجمع الصالح)" : "Combined Valid Sales", val: "1,284,650 EGP", sub: isAr ? "+8.4% عن السابق • سجلات متوافقة فقط" : "+8.4% valid records" },
              { label: isAr ? "مبيعات الموقع الإلكتروني" : "Website Sales", val: "386,420 EGP", sub: isAr ? "+12.1% عن السابق • إدارة الطلبات" : "+12.1% web orders" },
              { label: isAr ? "مبيعات الفروع (POS المعتمدة)" : "Approved POS Sales", val: "898,230 EGP", sub: isAr ? "+6.8% عن السابق • تكامل POS" : "+6.8% POS sync" },
              { label: isAr ? "عدد طلبات الموقع الإلكتروني" : "Web Orders Count", val: "1,142", sub: isAr ? "طلبات الموقع فقط • منفصل عن POS" : "Web only" },
              { label: isAr ? "عدد معاملات POS الفيزيائية" : "POS Physical Txns", val: "4,890", sub: isAr ? "سجلات مقبولة فقط • 14 بانتظار المراجعة" : "14 pending review" },
              { label: isAr ? "متوسط قيمة طلب الموقع" : "Web AOV", val: "338.37 EGP", sub: isAr ? "+3.2% • طلبات الموقع فقط" : "+3.2% web only" },
              { label: isAr ? "إجمالي الخصومات المسجلة" : "Total Discounts", val: "42,180 EGP", sub: isAr ? "كوبونات الموقع + خصم POS" : "Coupons + POS" },
              { label: isAr ? "حالة تحديث البيانات" : "Data Freshness", val: isAr ? "مكتملة جزئيًا" : "Partial", sub: isAr ? "آخر تحديث 14:20 • فرع واحد متأخر" : "1 branch delayed" },
            ].map((k) => (
              <Card key={k.label} className="gap-1 rounded-xl border border-border bg-card p-4">
                <span className="text-[11px] font-medium text-muted-foreground">{k.label}</span>
                <span className="font-mono text-xl font-bold text-primary">{k.val}</span>
                <span className="text-[11px] text-subtle-foreground">{k.sub}</span>
              </Card>
            ))}
          </div>

          {/* Line Chart + Channel Mix */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Card className="gap-4 rounded-xl border border-border bg-card p-5 lg:col-span-8">
              <div>
                <h2 className="text-base font-bold text-primary">
                  {isAr ? "اتجاهات المبيعات اليومية (آخر 30 يومًا)" : "Daily Sales Trends (30 Days)"}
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
                  <Line type="monotone" dataKey="pos" stroke="var(--brand-navy)" strokeWidth={2.5} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="web" stroke="var(--brand-orange)" strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ChartContainer>
            </Card>

            <Card className="justify-between gap-4 rounded-xl border border-border bg-card p-5 lg:col-span-4">
              <div>
                <h2 className="text-base font-bold text-primary">
                  {isAr ? "توزيع مصادر المبيعات" : "Sales Sources Split"}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {isAr ? "نسبة المساهمة من إجمالي المبيعات الصالحة" : "Share of valid combined revenue"}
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
              <h2 className="text-base font-bold text-primary">
                {isAr ? "ملخص أداء الفروع" : "Branch Performance Summary"}
              </h2>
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
                      { name: "فرع شارع الجيش (BR-SUZ-01)", pos: "342,800 EGP", txns: "1,840", web: "486", state: isAr ? "محدثة" : "Fresh", variant: "success" as const },
                      { name: "فرع مدينة فيصل (BR-SUZ-03)", pos: "264,150 EGP", txns: "1,490", web: "324", state: isAr ? "استيراد يدوي محدث" : "Manual Sync", variant: "info" as const },
                      { name: "فرع حي الأربعين (BR-SUZ-02)", pos: "189,400 EGP", txns: "980", web: "212", state: isAr ? "متأخرة (14 قيد المراجعة)" : "Delayed (14)", variant: "warning" as const },
                      { name: "فرع بورتوفيق (BR-SUZ-04)", pos: "101,880 EGP", txns: "580", web: "120", state: isAr ? "غير مهيأ آليًا" : "Unconfigured", variant: "outline" as const },
                    ].map((r) => (
                      <TableRow key={r.name}>
                        <TableCell className="text-xs font-bold text-primary">{r.name}</TableCell>
                        <TableCell className="font-mono text-xs font-semibold">{r.pos}</TableCell>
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
              <h2 className="text-base font-bold text-primary">
                {isAr ? "أعلى المنتجات مبيعًا (بالوحدات)" : "Top Selling Products"}
              </h2>
              {[
                { name: "بانادول إكسترا 24 قرص", sub: "أدوية مسكنة • 62210045012", units: "642 وحدة", rev: "41,730 EGP" },
                { name: "لاروش بوزيه غسول إيفاكلار 400 مل", sub: "العناية بالبشرة • 33378724119", units: "218 وحدة", rev: "139,520 EGP" },
                { name: "فيتامين د3 5000 وحدة دولية", sub: "فيتامينات ومكملات • 62230018944", units: "194 وحدة", rev: "46,560 EGP" },
              ].map((p) => (
                <div key={p.name} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background p-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-primary">{p.name}</p>
                    <p className="truncate text-[10px] text-muted-foreground">{p.sub}</p>
                  </div>
                  <div className="shrink-0 text-end">
                    <p className="text-xs font-bold text-primary">{p.units}</p>
                    <p className="font-mono text-[10px] text-muted-foreground">{p.rev}</p>
                  </div>
                </div>
              ))}
            </Card>
          </div>
        </>
      ) : null}

      {/* TAB 2: SALES PERFORMANCE (28:49373) */}
      {activeTab === "sales" ? (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              { label: isAr ? "إجمالي مبيعات الموقع" : "Website Sales", val: "386,420 EGP", sub: "+12.1% عن الفترة السابقة" },
              { label: isAr ? "إجمالي مبيعات الفروع POS" : "Branch POS Sales", val: "898,230 EGP", sub: "+6.8% عن الفترة السابقة" },
              { label: isAr ? "الإجمالي المجمع (عند التوافق)" : "Combined Valid", val: "1,284,650 EGP", sub: "باستثناء 14 سجل POS قيد المراجعة" },
              { label: isAr ? "متوسط قيمة طلب الموقع فقط" : "Website AOV", val: "338.37 EGP", sub: "1,142 طلب موقع • 4,890 معاملة POS" },
            ].map((k) => (
              <Card key={k.label} className="gap-1 rounded-xl border border-border bg-card p-4">
                <span className="text-xs text-muted-foreground">{k.label}</span>
                <span className="font-mono text-xl font-bold text-primary">{k.val}</span>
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
                    {isAr ? "آخر 30 يومًا (28 نوفمبر – 27 ديسمبر 2026)" : "Last 30 days"}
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
                  <Line type="monotone" dataKey="pos" stroke="var(--brand-navy)" strokeWidth={2.5} />
                  <Line type="monotone" dataKey="web" stroke="var(--brand-orange)" strokeWidth={2.5} />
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
                    <p className="font-bold text-primary">{isAr ? "الموقع الإلكتروني" : "Website"}</p>
                    <span className="font-mono text-[11px] text-muted-foreground">+41,720 EGP</span>
                  </div>
                  <Badge variant="success">+12.1%</Badge>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-border bg-background p-3.5">
                  <div>
                    <p className="font-bold text-primary">{isAr ? "فروع POS المعتمدة" : "Approved POS"}</p>
                    <span className="font-mono text-[11px] text-muted-foreground">+57,190 EGP</span>
                  </div>
                  <Badge variant="success">+6.8%</Badge>
                </div>
                <div className="rounded-xl border border-warning/30 bg-warning-soft p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-warning-soft-foreground">
                      {isAr ? "نفس الفترة العام الماضي" : "Same Period Last Year"}
                    </span>
                    <Badge variant="warning">{isAr ? "بيانات غير كافية" : "Insufficient"}</Badge>
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {isAr ? "لا تتوفر بيانات تاريخية كاملة للعام الماضي" : "Full historical baseline unavailable"}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-base font-bold text-primary">
                {isAr ? "تفاصيل المبيعات حسب المصدر والتاريخ" : "Sales Breakdown by Source & Date"}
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
                    { date: "2026-12-27", src: isAr ? "الموقع الإلكتروني" : "Website", br: isAr ? "متعدد الفروع" : "Multi-Branch", ref: "ORD-DAY-1227", cnt: "64 طلب", tot: "19,450 EGP", disc: "620 EGP", st: isAr ? "معتمد" : "Approved", v: "success" as const },
                    { date: "2026-12-27", src: isAr ? "فرع POS فعلي" : "POS Branch", br: "فرع شارع الجيش", ref: "BATCH-2026-0914", cnt: "186 معاملة", tot: "48,120 EGP", disc: "1,140 EGP", st: isAr ? "مطابق" : "Matched", v: "success" as const },
                    { date: "2026-12-27", src: isAr ? "فرع POS فعلي" : "POS Branch", br: "فرع مدينة فيصل", ref: "IMP-2026-0913", cnt: "118 معاملة", tot: "36,090 EGP", disc: "890 EGP", st: isAr ? "6 مستبعدة" : "6 Excluded", v: "warning" as const },
                  ].map((row) => (
                    <TableRow key={row.ref}>
                      <TableCell className="font-mono text-xs">{row.date}</TableCell>
                      <TableCell><Badge variant="info">{row.src}</Badge></TableCell>
                      <TableCell className="text-xs font-semibold">{row.br}</TableCell>
                      <TableCell className="font-mono text-xs font-bold text-primary">{row.ref}</TableCell>
                      <TableCell className="text-xs">{row.cnt}</TableCell>
                      <TableCell className="font-mono text-xs font-bold text-primary">{row.tot}</TableCell>
                      <TableCell className="font-mono text-xs">{row.disc}</TableCell>
                      <TableCell><Badge variant={row.v}>{row.st}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </>
      ) : null}
    </div>
  );
}
