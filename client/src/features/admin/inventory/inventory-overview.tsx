"use client";

import * as React from "react";
import {
  AlertTriangle,
  Bell,
  CalendarClock,
  CalendarX,
  ClipboardCheck,
  Download,
  History,
  Info,
  Lock,
  Package,
  SlidersHorizontal,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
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
import { useAdmin } from "@/features/admin/admin-context";
import { Link } from "@/i18n/navigation";

export type OverviewTarget = "transfers" | "adjustments" | "counts" | "batches" | "ledger";

const CENTRAL_ID = "wh-suz-00";

/** Demo balances per location; the KPI cards are sums of these. */
const LOCATION_STOCK = [
  { id: CENTRAL_ID, available: 74200, reserved: 0, inTransit: 0, low: 0, reorder: 0 },
  { id: "br-suz-01", available: 16840, reserved: 640, inTransit: 720, low: 16, reorder: 8 },
  { id: "br-suz-02", available: 12410, reserved: 520, inTransit: 660, low: 28, reorder: 15 },
  { id: "br-suz-03", available: 15180, reserved: 390, inTransit: 560, low: 30, reorder: 14 },
  { id: "br-suz-04", available: 9820, reserved: 290, inTransit: 370, low: 12, reorder: 5 },
];

const TREND = {
  week: [
    { ar: "السبت", en: "Sat", incoming: 410, outgoing: 320 },
    { ar: "الأحد", en: "Sun", incoming: 620, outgoing: 390 },
    { ar: "الإثنين", en: "Mon", incoming: 540, outgoing: 360 },
    { ar: "الثلاثاء", en: "Tue", incoming: 700, outgoing: 480 },
    { ar: "الأربعاء", en: "Wed", incoming: 490, outgoing: 350 },
    { ar: "الخميس", en: "Thu", incoming: 580, outgoing: 430 },
    { ar: "الجمعة", en: "Fri", incoming: 370, outgoing: 230 },
  ],
  month: [
    { ar: "الأسبوع 1", en: "Week 1", incoming: 3120, outgoing: 2410 },
    { ar: "الأسبوع 2", en: "Week 2", incoming: 3540, outgoing: 2680 },
    { ar: "الأسبوع 3", en: "Week 3", incoming: 2980, outgoing: 2550 },
    { ar: "الأسبوع 4", en: "Week 4", incoming: 3710, outgoing: 2560 },
  ],
};

type Priority = "urgent" | "medium" | "review" | "follow" | "approve";

const ALERTS: {
  id: string;
  locationId: string;
  type: [string, string];
  details: [string, string];
  priority: Priority;
  action: [string, string];
  target: OverviewTarget | "new_transfer";
}[] = [
  { id: "al-1", locationId: "br-suz-02", type: ["نفاد المخزون المتاح", "Out of stock"], details: ["بخاخ فينتولين 100 مكجم، الرصيد المتاح 0", "Ventolin 100mcg, 0 available"], priority: "urgent", action: ["إنشاء تحويل من المركزي", "Transfer from central"], target: "new_transfer" },
  { id: "al-2", locationId: "br-suz-04", type: ["تشغيلة منتهية الصلاحية", "Expired batch"], details: ["قطرة عين ترطيب، تشغيلة BCH-2024-11 (14 عبوة)", "Eye drops, batch BCH-2024-11 (14 packs)"], priority: "urgent", action: ["عرض التشغيلة", "View batch"], target: "batches" },
  { id: "al-3", locationId: CENTRAL_ID, type: ["قريب انتهاء الصلاحية", "Expiring soon"], details: ["فيتامين د3 5000 وحدة، تشغيلة VD3-892 (متبقي 24 يومًا)", "Vitamin D3 5000, batch VD3-892 (24 days left)"], priority: "medium", action: ["مراقبة الصلاحية", "Monitor expiry"], target: "batches" },
  { id: "al-4", locationId: "br-suz-03", type: ["تحويل بانتظار الموافقة", "Transfer awaiting approval"], details: ["تحويل TRF-2026-0418 (12 صنفًا / 340 وحدة)", "TRF-2026-0418 (12 items / 340 units)"], priority: "review", action: ["مراجعة واعتماد", "Review and approve"], target: "transfers" },
  { id: "al-5", locationId: "br-suz-01", type: ["تأخر / استلام جزئي", "Partial receipt"], details: ["تحويل TRF-2026-0409، متبقي 18 وحدة لم تُستلم", "TRF-2026-0409, 18 units not received"], priority: "follow", action: ["مراجعة الفروقات", "Review differences"], target: "transfers" },
  { id: "al-6", locationId: "br-suz-01", type: ["فروقات جرد بانتظار المراجعة", "Count differences"], details: ["جرد CNT-2026-019، 6 أصناف بها فائض أو عجز", "CNT-2026-019, 6 items over or short"], priority: "review", action: ["مراجعة الجرد", "Review count"], target: "counts" },
  { id: "al-7", locationId: CENTRAL_ID, type: ["تسوية بانتظار الموافقة", "Adjustment awaiting approval"], details: ["تسوية ADJ-2026-087 (تالف مخزني: 12 وحدة)", "ADJ-2026-087 (damaged: 12 units)"], priority: "approve", action: ["عرض التسوية", "View adjustment"], target: "adjustments" },
];

const PRIORITY: Record<Priority, { ar: string; en: string; variant: "destructive" | "warning" | "info" }> = {
  urgent: { ar: "عاجل", en: "Urgent", variant: "destructive" },
  medium: { ar: "متوسط", en: "Medium", variant: "warning" },
  review: { ar: "مراجعة", en: "Review", variant: "warning" },
  follow: { ar: "متابعة", en: "Follow up", variant: "warning" },
  approve: { ar: "اعتماد", en: "Approve", variant: "info" },
};

function Kpi({ icon: Icon, tone, label, value, unit, hint }: {
  icon: LucideIcon;
  tone: string;
  label: string;
  value: number;
  unit: string;
  hint: string;
}) {
  return (
    <Card className="gap-2 rounded-xl border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${tone}`}>
          <Icon className="size-4" />
        </span>
      </div>
      <p className="text-xl font-bold text-primary tabular-nums">
        {value.toLocaleString("en-US")} <span className="text-xs font-medium">{unit}</span>
      </p>
      <p className="text-[11px] text-muted-foreground">{hint}</p>
    </Card>
  );
}

function Panel({ title, note, children }: { title: string; note?: React.ReactNode; children: React.ReactNode }) {
  return (
    <Card className="gap-3 rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-primary">{title}</h2>
        {typeof note === "string" ? <span className="text-[11px] text-muted-foreground">{note}</span> : note}
      </div>
      {children}
    </Card>
  );
}

function BarRow({ label, value, max, className }: { label: string; value: number; max: number; className?: string }) {
  return (
    <li className="flex flex-col gap-1.5 text-xs">
      <div className="flex justify-between gap-2">
        <span className="font-medium">{label}</span>
        <span className="font-bold tabular-nums">{value.toLocaleString("en-US")}</span>
      </div>
      <Progress value={max ? (value / max) * 100 : 0} className={`h-1.5 ${className ?? ""}`} />
    </li>
  );
}

export function InventoryOverview({ isAr, onOpenTab }: { isAr: boolean; onOpenTab: (tab: OverviewTarget) => void }) {
  const { branches } = useAdmin();
  const [location, setLocation] = React.useState("all");
  const [period, setPeriod] = React.useState<keyof typeof TREND>("week");
  const [asTable, setAsTable] = React.useState(false);

  const locationName = (id: string) =>
    id === CENTRAL_ID
      ? isAr
        ? "المخزن المركزي (السويس)"
        : "Central warehouse (Suez)"
      : (branches.find((branch) => branch.id === id)?.name ?? id);

  const scoped = LOCATION_STOCK.filter((row) => location === "all" || row.id === location);
  const sum = (key: "available" | "reserved" | "inTransit" | "low" | "reorder") =>
    scoped.reduce((total, row) => total + row[key], 0);
  const available = sum("available");
  const reserved = sum("reserved");
  const central = scoped.find((row) => row.id === CENTRAL_ID)?.available ?? 0;
  const maxAvailable = Math.max(...scoped.map((row) => row.available));
  const shortages = scoped.filter((row) => row.id !== CENTRAL_ID).toSorted((a, b) => b.low - a.low);
  const alerts = ALERTS.filter((alert) => location === "all" || alert.locationId === location);
  const reservedShare = available + reserved ? (reserved / (available + reserved)) * 100 : 0;

  const trend = TREND[period].map((point) => ({ ...point, label: isAr ? point.ar : point.en }));
  const trendConfig = {
    incoming: { label: isAr ? "وارد / استلام تحويل" : "Received", color: "var(--brand-blue)" },
    outgoing: { label: isAr ? "منصرف / حجز طلبات" : "Issued / reserved", color: "color-mix(in oklab, var(--brand-orange) 96%, black)" },
  } satisfies ChartConfig;

  const exportReport = () => {
    const rows = [
      [isAr ? "الموقع" : "Location", isAr ? "متاح" : "Available", isAr ? "محجوز" : "Reserved", isAr ? "قيد النقل" : "In transit", isAr ? "دون الحد" : "Low stock"],
      ...scoped.map((row) => [locationName(row.id), row.available, row.reserved, row.inTransit, row.low]),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    // The BOM makes Excel read the Arabic text as UTF-8.
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "inventory-overview.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex-row flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-muted-foreground">{isAr ? "تصفية العرض:" : "Show:"}</span>
          <Select value={location} onValueChange={setLocation}>
            <SelectTrigger className="w-64" aria-label={isAr ? "الموقع" : "Location"}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{isAr ? "كل المواقع (المركزي + الفروع)" : "All locations"}</SelectItem>
              {LOCATION_STOCK.map((row) => (
                <SelectItem key={row.id} value={row.id}>{locationName(row.id)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => onOpenTab("ledger")}>
            <History />
            {isAr ? "عرض سجل الحركات" : "Movement ledger"}
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={exportReport}>
            <Download />
            {isAr ? "تصدير التقرير" : "Export report"}
          </Button>
        </div>
      </Card>

      <Alert className="border-info-border bg-info-soft">
        <Info />
        <AlertDescription className="text-xs text-primary">
          {isAr
            ? "يتم عرض أرصدة المخزن المركزي (السويس) بشكل منفصل عن أرصدة الفروع. الكميات المحجوزة تشمل فقط طلبات العملاء قيد التجهيز، ولا تشمل الكميات قيد النقل."
            : "Central warehouse balances are shown apart from branch balances. Reserved stock covers customer orders being prepared only, not stock in transit."}
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi icon={Package} tone="bg-secondary text-primary" label={isAr ? "إجمالي المنتجات المسجلة بالمخزون" : "Products in stock"} value={3420} unit={isAr ? "صنف" : "items"} hint={isAr ? "عدد الأصناف النشطة في الدليل" : "Active catalog items"} />
        <Kpi icon={ClipboardCheck} tone="bg-success-soft text-success" label={isAr ? "إجمالي الكميات المتاحة" : "Available units"} value={available} unit={isAr ? "وحدة" : "units"} hint={isAr ? `مركزي: ${central.toLocaleString("en-US")} • فروع: ${(available - central).toLocaleString("en-US")}` : `Central ${central.toLocaleString("en-US")} • Branches ${(available - central).toLocaleString("en-US")}`} />
        <Kpi icon={Lock} tone="bg-info-soft text-info" label={isAr ? "إجمالي الكميات المحجوزة" : "Reserved units"} value={reserved} unit={isAr ? "وحدة" : "units"} hint={isAr ? "مخصصة لطلبات لم يتم تسليمها بعد" : "Held for undelivered orders"} />
        <Kpi icon={AlertTriangle} tone="bg-warning-soft text-warning" label={isAr ? "المنتجات منخفضة المخزون" : "Low stock"} value={sum("low")} unit={isAr ? "صنف/موقع" : "item-sites"} hint={isAr ? "أقل من الحد الأدنى المعتمد للفرع" : "Below the branch minimum"} />
        <Kpi icon={Bell} tone="bg-warning-soft text-warning" label={isAr ? "وصلت إلى حد إعادة التنبيه" : "At reorder point"} value={sum("reorder")} unit={isAr ? "صنف/موقع" : "item-sites"} hint={isAr ? "تستدعي تحويل مخزون من المركزي" : "Needs a transfer from central"} />
        <Kpi icon={CalendarClock} tone="bg-warning-soft text-warning" label={isAr ? "قريبة انتهاء الصلاحية" : "Expiring soon"} value={34} unit={isAr ? "تشغيلة" : "batches"} hint={isAr ? "خلال 90 يومًا، كل المواقع" : "Within 90 days, all sites"} />
        <Kpi icon={CalendarX} tone="bg-destructive-soft text-destructive" label={isAr ? "منتجات منتهية الصلاحية" : "Expired"} value={9} unit={isAr ? "تشغيلة" : "batches"} hint={isAr ? "محجوبة تلقائيًا عن الصرف والبيع" : "Blocked from sale"} />
        <Kpi icon={Truck} tone="bg-info-soft text-info" label={isAr ? "التحويلات قيد التنفيذ" : "Transfers in progress"} value={14} unit={isAr ? "عملية" : "transfers"} hint={isAr ? "5 قيد النقل • 6 بانتظار الموافقة • 3 جزئي" : "5 in transit • 6 pending • 3 partial"} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title={isAr ? "توزيع المخزون حسب الموقع" : "Stock by location"} note={isAr ? "بالوحدة" : "units"}>
          <ul className="flex flex-col gap-3">
            {scoped.map((row) => (
              <BarRow key={row.id} label={locationName(row.id)} value={row.available} max={maxAvailable} />
            ))}
          </ul>
        </Panel>
        <Panel title={isAr ? "المخزون المتاح مقابل المحجوز" : "Available vs reserved"}>
          {[
            { label: isAr ? "متاح للتخصيص والبيع" : "Available to sell", value: available, note: `${(100 - reservedShare).toFixed(1)}%`, variant: "success" as const },
            { label: isAr ? "محجوز لطلبات قيد التجهيز" : "Reserved for orders", value: reserved, note: `${reservedShare.toFixed(1)}%`, variant: "info" as const },
            { label: isAr ? "قيد النقل (غير متاح للاستلام)" : "In transit", value: sum("inTransit"), note: isAr ? "منفصل" : "Separate", variant: "warning" as const },
          ].map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background p-3">
              <div>
                <p className="text-xs text-muted-foreground">{row.label}</p>
                <p className="text-base font-bold text-primary tabular-nums">
                  {row.value.toLocaleString("en-US")} {isAr ? "وحدة" : "units"}
                </p>
              </div>
              <Badge variant={row.variant}>{row.note}</Badge>
            </div>
          ))}
        </Panel>
        <Panel title={isAr ? "النواقص حسب الفرع" : "Shortages by branch"} note={isAr ? "أصناف دون الحد" : "items below minimum"}>
          {shortages.length ? (
            <ul className="flex flex-col gap-3">
              {shortages.map((row) => (
                <BarRow key={row.id} label={locationName(row.id)} value={row.low} max={shortages[0].low} className="*:data-[slot=progress-indicator]:bg-warning" />
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted-foreground">
              {isAr ? "المخزن المركزي ليس له حد أدنى للفروع." : "The central warehouse has no branch minimum."}
            </p>
          )}
        </Panel>

        <Panel title={isAr ? "توزيع مخاطر الصلاحية" : "Expiry risk"} note={isAr ? "تشغيلات، كل المواقع" : "batches, all sites"}>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: isAr ? "منتهية الصلاحية" : "Expired", value: "9", tone: "bg-destructive-soft text-destructive-soft-foreground" },
              { label: isAr ? "خلال 30 يومًا" : "Within 30 days", value: "11", tone: "bg-warning-soft text-warning-soft-foreground" },
              { label: isAr ? "31 - 90 يومًا" : "31 - 90 days", value: "23", tone: "bg-info-soft text-primary" },
              { label: isAr ? "صالحة (أكثر من 90 يومًا)" : "Over 90 days", value: "1,412", tone: "bg-success-soft text-success-soft-foreground" },
            ].map((tile) => (
              <div key={tile.label} className={`rounded-lg p-3 ${tile.tone}`}>
                <p className="text-[11px] font-medium">{tile.label}</p>
                <p className="text-xl font-bold tabular-nums">{tile.value}</p>
              </div>
            ))}
          </div>
        </Panel>
        <Panel
          title={isAr ? "اتجاه حركات المخزون" : "Stock movement trend"}
          note={
            <Select value={period} onValueChange={(value) => setPeriod(value as keyof typeof TREND)}>
              <SelectTrigger size="sm" className="w-32 shrink-0" aria-label={isAr ? "الفترة" : "Period"}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="week">{isAr ? "آخر 7 أيام" : "Last 7 days"}</SelectItem>
                <SelectItem value="month">{isAr ? "آخر 30 يوم" : "Last 30 days"}</SelectItem>
              </SelectContent>
            </Select>
          }
        >
          {asTable ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "الفترة" : "Period"}</TableHead>
                  <TableHead>{trendConfig.incoming.label}</TableHead>
                  <TableHead>{trendConfig.outgoing.label}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trend.map((point) => (
                  <TableRow key={point.label}>
                    <TableCell>{point.label}</TableCell>
                    <TableCell className="tabular-nums">{point.incoming}</TableCell>
                    <TableCell className="tabular-nums">{point.outgoing}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <ChartContainer config={trendConfig} dir="ltr" className="h-48 w-full">
              <BarChart data={trend} barGap={2}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="label" reversed={isAr} tickLine={false} axisLine={false} interval={0} />
                <YAxis orientation={isAr ? "right" : "left"} width={36} tickLine={false} axisLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="incoming" fill="var(--color-incoming)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="outgoing" fill="var(--color-outgoing)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          )}
          <Button type="button" variant="link" size="xs" className="self-start" onClick={() => setAsTable((value) => !value)}>
            {asTable ? (isAr ? "عرض كرسم بياني" : "Show chart") : isAr ? "عرض كجدول" : "Show table"}
          </Button>
        </Panel>
        <Panel title={isAr ? "توزيع حالات المخزون" : "Stock status"} note={isAr ? "الأصناف × المواقع" : "items × sites"}>
          <ul className="flex flex-col divide-y divide-border">
            {[
              { label: isAr ? "متوفر" : "In stock", value: "14,820", variant: "success" as const },
              { label: isAr ? "منخفض المخزون" : "Low stock", value: "86", variant: "warning" as const },
              { label: isAr ? "نفد المخزون" : "Out of stock", value: "29", variant: "destructive" as const },
              { label: isAr ? "قيد التحويل / يحتاج مراجعة" : "In transfer / to review", value: "38", variant: "info" as const },
            ].map((row) => (
              <li key={row.label} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                <span className="font-medium">{row.label}</span>
                <Badge variant={row.variant}>{row.value}</Badge>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Card className="gap-0 overflow-hidden rounded-xl border border-border bg-card p-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-4">
          <h2 className="flex items-center gap-2 text-base font-bold text-primary">
            <SlidersHorizontal className="size-4" />
            {isAr ? "التنبيهات التشغيلية للمخزون" : "Operational stock alerts"}
          </h2>
          <span className="text-xs text-muted-foreground">
            {isAr ? "مرتبطة بسجلات الفروع والتحويلات والجرد" : "Linked to branch, transfer and count records"}
          </span>
        </div>
        {alerts.length ? (
          <Table className="[&_td]:whitespace-normal">
            <TableHeader>
              <TableRow>
                <TableHead>{isAr ? "نوع التنبيه" : "Alert"}</TableHead>
                <TableHead>{isAr ? "التفاصيل" : "Details"}</TableHead>
                <TableHead>{isAr ? "الموقع / الفرع" : "Location"}</TableHead>
                <TableHead>{isAr ? "الأولوية" : "Priority"}</TableHead>
                <TableHead>{isAr ? "الإجراء المرتبط" : "Action"}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {alerts.map((alert) => {
                const priority = PRIORITY[alert.priority];
                const action = alert.action[isAr ? 0 : 1];
                const target = alert.target;
                return (
                  <TableRow key={alert.id}>
                    <TableCell><Badge variant={priority.variant}>{alert.type[isAr ? 0 : 1]}</Badge></TableCell>
                    <TableCell className="text-xs">{alert.details[isAr ? 0 : 1]}</TableCell>
                    <TableCell className="text-xs">{locationName(alert.locationId)}</TableCell>
                    <TableCell><Badge variant={priority.variant}>{isAr ? priority.ar : priority.en}</Badge></TableCell>
                    <TableCell>
                      {target === "new_transfer" ? (
                        <Button asChild variant="link" size="xs">
                          <Link href="/admin/inventory/transfers/new">{action}</Link>
                        </Button>
                      ) : (
                        <Button type="button" variant="link" size="xs" onClick={() => onOpenTab(target)}>
                          {action}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        ) : (
          <p className="p-4 text-xs text-muted-foreground">
            {isAr ? "لا توجد تنبيهات لهذا الموقع." : "No alerts for this location."}
          </p>
        )}
      </Card>
    </div>
  );
}
