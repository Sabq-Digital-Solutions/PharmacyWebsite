"use client";

import * as React from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Bell,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Database,
  Eye,
  FileSpreadsheet,
  HardDrive,
  History,
  Info,
  LayoutGrid,
  Receipt,
  RefreshCw,
  Search,
  Settings2,
  ShieldCheck,
  Store,
  Upload,
} from "lucide-react";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
import { AdminTabBar, type AdminTabOption } from "@/features/admin/admin-tab-bar";
import { useAdmin } from "@/features/admin/admin-context";
import type { AdminBranch } from "@/types/admin";
import type { Locale } from "@/types/domain";

type PosSubTab =
  | "overview"
  | "branches"
  | "manual_import"
  | "sync_log"
  | "failed"
  | "reconciliation"
  | "sales_explorer"
  | "alerts"
  | "audit";

type PosBranchDetailTab =
  | "overview"
  | "connection"
  | "auto_sync"
  | "import_log"
  | "failed"
  | "reconciliation"
  | "activity";

interface PosReceiptRecord {
  id: string;
  receiptNo: string;
  branchName: string;
  branchCode: string;
  batchCode: string;
  timestamp: string;
  type: "sale" | "return";
  payment: "cash" | "card";
  itemsCount: number;
  amount: number;
}

const POS_RECEIPTS_SEED: PosReceiptRecord[] = [
  {
    id: "RCP-01",
    receiptNo: "POS-G-88412",
    branchName: "فرع شارع الجيش",
    branchCode: "BR-SUZ-01",
    batchCode: "BATCH-2026-0914",
    timestamp: "2026-12-27 14:12",
    type: "sale",
    payment: "cash",
    itemsCount: 4,
    amount: 485,
  },
  {
    id: "RCP-02",
    receiptNo: "POS-G-88411",
    branchName: "فرع شارع الجيش",
    branchCode: "BR-SUZ-01",
    batchCode: "BATCH-2026-0914",
    timestamp: "2026-12-27 14:04",
    type: "sale",
    payment: "card",
    itemsCount: 2,
    amount: 640,
  },
  {
    id: "RCP-03",
    receiptNo: "POS-F-41022",
    branchName: "فرع مدينة فيصل",
    branchCode: "BR-SUZ-03",
    batchCode: "IMP-2026-0913",
    timestamp: "2026-12-27 12:55",
    type: "return",
    payment: "cash",
    itemsCount: 1,
    amount: -125,
  },
  {
    id: "RCP-04",
    receiptNo: "POS-A-30119",
    branchName: "فرع حي الأربعين",
    branchCode: "BR-SUZ-02",
    batchCode: "BATCH-2026-0912",
    timestamp: "2026-12-27 11:36",
    type: "sale",
    payment: "card",
    itemsCount: 5,
    amount: 910,
  },
  {
    id: "RCP-05",
    receiptNo: "POS-F-41019",
    branchName: "فرع مدينة فيصل",
    branchCode: "BR-SUZ-03",
    batchCode: "IMP-2026-0913",
    timestamp: "2026-12-27 11:20",
    type: "sale",
    payment: "cash",
    itemsCount: 3,
    amount: 320,
  },
];

interface PosAlertItem {
  id: string;
  branchName: string;
  title: string;
  detail: string;
  severity: "destructive" | "warning" | "info";
  timeAgo: string;
  acknowledged: boolean;
}

const INITIAL_POS_ALERTS: PosAlertItem[] = [
  {
    id: "PA-01",
    branchName: "فرع حي الأربعين (BR-SUZ-02)",
    title: "انتهاء مهلة الاتصال بواجهة API لنظام POS",
    detail: "فشل استلام الدفعة BATCH-2026-0912 — 8 سجلات بحاجة لإعادة المزامنة.",
    severity: "destructive",
    timeAgo: "منذ 25 دقيقة",
    acknowledged: false,
  },
  {
    id: "PA-02",
    branchName: "فرع مدينة فيصل (BR-SUZ-03)",
    title: "باركود غير مطابق في ملف الاستيراد اليدوي",
    detail: "6 أصناف بالملف IMP-2026-0913 غير مرتبطة بكتالوج المنتجات الرئيسي.",
    severity: "warning",
    timeAgo: "منذ ساعة",
    acknowledged: false,
  },
  {
    id: "PA-03",
    branchName: "فرع بورتوفيق (BR-SUZ-04)",
    title: "لم يتم تهيئة مزوّد نقاط البيع الخارجي بعد",
    detail: "يمكن تفعيل الاستيراد اليدوي المؤقت عبر Excel/CSV حتى ربط API.",
    severity: "info",
    timeAgo: "منذ يوم",
    acknowledged: false,
  },
];

export function AdminPosIntegrationView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const {
    branches,
    posBatches,
    posFailedRecords,
    auditLog,
    triggerPosSync,
    resolvePosFailedRecord,
  } = useAdmin();

  const [activeTab, setActiveTab] = React.useState<PosSubTab>("overview");

  // 3-step Manual Import Wizard state (Figma 28:46483..28:46992)
  const [importStep, setImportStep] = React.useState<1 | 2 | 3>(1);
  const [importBranchId, setImportBranchId] = React.useState("br-suz-03");
  const [importFileName, setImportFileName] = React.useState("");

  // Sync Log & Sales Explorer filters
  const [syncFilter, setSyncFilter] = React.useState("all");
  const [salesSearch, setSalesSearch] = React.useState("");
  const [salesTypeFilter, setSalesTypeFilter] = React.useState("all");

  // Reconciliation sign-off state
  const [signedBranches, setSignedBranches] = React.useState<string[]>([
    "BR-SUZ-01",
  ]);

  // POS Alerts state
  const [posAlerts, setPosAlerts] =
    React.useState<PosAlertItem[]>(INITIAL_POS_ALERTS);

  // 7-Tab POS Branch Details Modal (Figma 28:44808..28:46285)
  const [detailBranch, setDetailBranch] = React.useState<AdminBranch | null>(
    null
  );
  const [branchTab, setBranchTab] =
    React.useState<PosBranchDetailTab>("overview");
  const [autoSyncEnabled, setAutoSyncEnabled] = React.useState(true);

  const unresolvedCount = posFailedRecords.filter((r) => !r.resolved).length;
  const displayFailedBadge = unresolvedCount + 11;
  const retailBranches = branches.filter((b) => b.type === "branch");

  const tabs: AdminTabOption<PosSubTab>[] = [
    { id: "overview", label: isAr ? "نظرة عامة" : "Overview", icon: LayoutGrid },
    {
      id: "branches",
      label: isAr ? "تكامل الفروع" : "Branch Integrations",
      icon: Store,
    },
    {
      id: "manual_import",
      label: isAr ? "الاستيراد اليدوي Excel/CSV" : "Manual Excel/CSV",
      icon: FileSpreadsheet,
    },
    {
      id: "sync_log",
      label: isAr ? "سجل المزامنة والاستيراد" : "Sync & Import Log",
      icon: History,
    },
    {
      id: "failed",
      label: isAr ? "السجلات الفاشلة" : "Failed Records",
      icon: AlertCircle,
      badge: displayFailedBadge,
      badgeVariant: "destructive",
    },
    {
      id: "reconciliation",
      label: isAr ? "مطابقة البيانات" : "Reconciliation",
      icon: ClipboardCheck,
    },
    {
      id: "sales_explorer",
      label: isAr ? "مستكشف المبيعات" : "Sales Explorer",
      icon: Receipt,
    },
    {
      id: "alerts",
      label: isAr ? "تنبيهات التكامل" : "Integration Alerts",
      icon: Bell,
      badge: posAlerts.filter((a) => !a.acknowledged).length,
      badgeVariant: "warning",
    },
    {
      id: "audit",
      label: isAr ? "سجل التدقيق" : "Audit Log",
      icon: ShieldCheck,
    },
  ];

  const branchDetailTabs: AdminTabOption<PosBranchDetailTab>[] = [
    { id: "overview", label: isAr ? "نظرة عامة" : "Overview" },
    { id: "connection", label: isAr ? "إعدادات الاتصال" : "Connection" },
    { id: "auto_sync", label: isAr ? "المزامنة التلقائية" : "Auto Sync" },
    { id: "import_log", label: isAr ? "سجل الاستيراد" : "Import Log" },
    { id: "failed", label: isAr ? "السجلات الفاشلة" : "Failed" },
    { id: "reconciliation", label: isAr ? "مطابقة البيانات" : "Reconciliation" },
    { id: "activity", label: isAr ? "سجل النشاط" : "Activity" },
  ];

  const filteredBatches = React.useMemo(() => {
    if (syncFilter === "all") return posBatches;
    return posBatches.filter((b) => b.status === syncFilter);
  }, [posBatches, syncFilter]);

  const filteredReceipts = React.useMemo(() => {
    const q = salesSearch.trim().toLowerCase();
    return POS_RECEIPTS_SEED.filter((r) => {
      if (salesTypeFilter !== "all" && r.type !== salesTypeFilter) return false;
      if (!q) return true;
      return (
        r.receiptNo.toLowerCase().includes(q) ||
        r.branchName.toLowerCase().includes(q) ||
        r.batchCode.toLowerCase().includes(q)
      );
    });
  }, [salesSearch, salesTypeFilter]);

  return (
    <div className="mx-auto flex max-w-350 flex-col gap-5">
      {/* Header matching dash_pos.png 1:1 (stacked: breadcrumb, title+badge, subtitle, then action buttons row) */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>{isAr ? "الرئيسية" : "Home"}</span>
            <span>›</span>
            <span className="font-semibold text-primary">
              {isAr ? "تكامل أنظمة نقاط البيع" : "POS Integration"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl leading-8 font-bold text-primary">
              {isAr ? "تكامل أنظمة نقاط البيع" : "POS Systems Integration"}
            </h1>
            <Badge variant="info">
              {isAr
                ? "إدارة التكامل الخارجي فقط • بيانات توضيحية"
                : "External POS Sync Only • Demo"}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {isAr
              ? "إدارة ومراقبة استيراد ومزامنة ومطابقة بيانات المبيعات والمرتجعات من أنظمة نقاط البيع (POS) الخارجية في فروع الصيدليات دون تداخل مع مبيعات الموقع الإلكتروني."
              : "Manage, sync, and reconcile external branch POS sales & returns completely separate from website orders."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="default"
            size="sm"
            className="h-9 gap-1.5 px-4 font-semibold"
            onClick={() => {
              setImportStep(1);
              setActiveTab("manual_import");
            }}
          >
            <Upload className="size-4" />
            <span>
              {isAr ? "استيراد ملف مبيعات يدوي" : "Manual Sales Import"}
            </span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 bg-card px-4"
            onClick={() => {
              triggerPosSync("br-suz-01");
              toast.success(
                isAr
                  ? "تمت المزامنة اليدوية واستيراد 142 سجل بنجاح"
                  : "Manual sync completed (142 records)"
              );
            }}
          >
            <RefreshCw className="size-4" />
            <span>{isAr ? "تشغيل مزامنة يدوية" : "Run Manual Sync"}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 bg-card px-4"
            onClick={() => setActiveTab("branches")}
          >
            <Settings2 className="size-4" />
            <span>{isAr ? "إعداد تكامل الفروع" : "Configure Branches"}</span>
          </Button>
        </div>
      </div>

      {/* Figma 9-Tab Underline Bar */}
      <AdminTabBar tabs={tabs} value={activeTab} onChange={setActiveTab} />

      {/* Scope Boundary Banner matching dash_pos.png */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-info-border bg-info-soft px-4 py-3 text-xs">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 size-4 shrink-0 text-info" />
          <p className="leading-5 text-primary">
            <strong>{isAr ? "حدود وحدة التكامل:" : "Integration Scope:"}</strong>{" "}
            {isAr
              ? "هذه الوحدة مخصصة لإدارة استيراد ومطابقة بيانات أنظمة نقاط البيع الخارجية فقط، ولا تُنشئ فواتير كاشير داخلية ولا تحسب هامش الربح أو تكلفة البضاعة المباعة. مزوّد POS وآلية الربط البرمجي قيد التحديد المرن لكل فرع."
              : "Strictly imports and reconciles external POS receipts — does not issue cashier invoices or compute COGS/profit."}
          </p>
        </div>
        <Badge variant="outline" className="shrink-0 bg-card text-primary">
          {isAr ? "فصل تام عن مبيعات الموقع" : "Isolated from Web Orders"}
        </Badge>
      </div>

      {/* TAB 1: POS OVERVIEW (1:1 with dash_pos.png) */}
      {activeTab === "overview" ? (
        <>
          {/* 6 KPI Cards matching exact Figma card layout */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                label: isAr ? "إجمالي الفروع المشمولة" : "Covered Branches",
                val: "4",
                valCls: "text-primary",
                sub: isAr ? "فروع السويس (عدا المخزن)" : "Suez retail branches",
                tag: isAr ? "نطاق POS" : "POS Scope",
                tagCls: "text-primary bg-secondary",
                icon: Store,
                iconCls: "bg-secondary text-primary",
              },
              {
                label: isAr ? "فروع متصلة / مهيأة" : "Connected Branches",
                val: "1",
                valCls: "text-success",
                sub: isAr ? "1 متصل • 1 قيد التهيئة" : "1 connected • 1 setup",
                tag: isAr ? "جاهز" : "Ready",
                tagCls: "text-success bg-success-soft",
                icon: CheckCircle2,
                iconCls: "bg-success-soft text-success",
              },
              {
                label: isAr ? "استيراد يدوي / غير مهيأ" : "Manual / Unconfigured",
                val: "2",
                valCls: "text-info",
                sub: isAr
                  ? "1 يدوي فقط • 1 غير مهيأ"
                  : "1 manual • 1 unconfigured",
                tag: isAr ? "ملفات CSV/Excel" : "CSV/Excel",
                tagCls: "text-info bg-info-soft",
                icon: Upload,
                iconCls: "bg-info-soft text-info",
              },
              {
                label: isAr ? "فروع بمزامنة فاشلة" : "Sync Failures",
                val: "1",
                valCls: "text-destructive",
                sub: isAr
                  ? "فرع حي الأربعين (مهلة API)"
                  : "Al-Arbaeen API timeout",
                tag: isAr ? "يتطلب تدخل" : "Action Needed",
                tagCls: "text-destructive bg-destructive-soft",
                icon: RefreshCw,
                iconCls: "bg-destructive-soft text-destructive",
              },
              {
                label: isAr ? "إجمالي السجلات المستوردة" : "Imported Records",
                val: "1,428",
                valCls: "text-primary",
                sub: isAr
                  ? "آخر 30 يومًا (مبيعات ومرتجعات)"
                  : "Last 30 days (sales & returns)",
                tag: isAr ? "خارجي POS" : "External POS",
                tagCls: "text-primary bg-secondary",
                icon: Database,
                iconCls: "bg-secondary text-primary",
              },
              {
                label: isAr
                  ? "سجلات فاشلة بانتظار المراجعة"
                  : "Failed Records",
                val: String(displayFailedBadge),
                valCls: "text-warning-soft-foreground",
                sub: isAr
                  ? "باركود غير مطابق / تكرار"
                  : "Barcode mismatch / duplicates",
                tag: isAr ? "قيد المراجعة" : "In Review",
                tagCls: "text-warning-soft-foreground bg-warning-soft",
                icon: AlertTriangle,
                iconCls: "bg-warning-soft text-warning",
              },
            ].map((k) => {
              const Icon = k.icon;
              return (
                <Card
                  key={k.label}
                  className="justify-between gap-3 rounded-xl border border-border bg-card p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-muted-foreground">
                        {k.label}
                      </span>
                      <span className={`font-mono text-2xl font-bold ${k.valCls}`}>
                        {k.val}
                      </span>
                    </div>
                    <span
                      className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${k.iconCls}`}
                    >
                      <Icon className="size-4.5" />
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-2.5">
                    <span className="text-[11px] text-muted-foreground">
                      {k.sub}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${k.tagCls}`}
                    >
                      {k.tag}
                    </span>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Distribution + Channel Separation matching dash_pos.png */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Card className="gap-4 rounded-xl border border-border bg-card p-5 lg:col-span-7">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-primary">
                    {isAr
                      ? "توزيع حالة التكامل عبر الفروع"
                      : "Branch Integration Status Breakdown"}
                  </h2>
                  <p className="text-[11px] text-muted-foreground">
                    {isAr
                      ? "تتبع حالة الربط المرن أو الاستيراد اليدوي لملفات Excel/CSV لكل فرع"
                      : "Track API sync or manual Excel/CSV import status per branch"}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="link"
                  size="xs"
                  className="text-info"
                  onClick={() => setActiveTab("branches")}
                >
                  {isAr ? "عرض دليل الفروع" : "View Branches"}
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                {[
                  [isAr ? "متصل" : "Connected", "1", "bg-success"],
                  [isAr ? "قيد التهيئة" : "Configuring", "1", "bg-info"],
                  [isAr ? "استيراد يدوي فقط" : "Manual Only", "1", "bg-primary"],
                  [isAr ? "فشل المزامنة" : "Failed", "1", "bg-destructive"],
                  [isAr ? "غير مهيأ" : "Unconfigured", "0", "bg-muted-foreground"],
                  [isAr ? "غير متاح مؤقتًا" : "Unavailable", "0", "bg-warning"],
                ].map(([lbl, cnt, dot]) => (
                  <div
                    key={lbl}
                    className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2.5"
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <span className={`size-2 rounded-full ${dot}`} />
                      {lbl}
                    </span>
                    <span className="font-mono font-bold text-primary">{cnt}</span>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-background px-3.5 py-2.5 text-[11px] text-muted-foreground">
                <span>
                  {isAr
                    ? "ملاحظة: المخزن المركزي (WH-SUZ-00) لا يحتوي على نقاط بيع للجمهور ولا يدخل ضمن مزامنة POS."
                    : "Note: Central Warehouse (WH-SUZ-00) has no retail POS terminals."}
                </span>
                <Badge variant="outline" className="font-mono text-[10px]">
                  {isAr ? "آخر فحص: 14:20" : "Last check: 14:20"}
                </Badge>
              </div>
            </Card>

            <Card className="justify-between gap-4 rounded-xl border border-border bg-card p-5 lg:col-span-5">
              <div>
                <h2 className="text-sm font-bold text-primary">
                  {isAr
                    ? "ملخص بيانات قنوات البيع (توضيحي)"
                    : "Sales Channels Separation"}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {isAr
                    ? "فصل كامل بين مبيعات الموقع الإلكتروني ومبيعات POS المستوردة"
                    : "Complete separation between Web orders and imported POS sales"}
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between rounded-xl border border-border bg-background p-3.5">
                  <div>
                    <p className="text-xs font-bold text-primary">
                      {isAr
                        ? "مبيعات POS المستوردة (اليوم)"
                        : "Imported POS Sales (Today)"}
                    </p>
                    <span className="text-[11px] text-muted-foreground">
                      {isAr
                        ? "342 عملية بيع • 11 مرتجع POS"
                        : "342 sales • 11 POS returns"}
                    </span>
                  </div>
                  <span className="font-mono text-base font-bold text-primary">
                    84,210 EGP
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-info-border bg-info-soft p-3.5">
                  <div>
                    <p className="text-xs font-bold text-primary">
                      {isAr
                        ? "مبيعات الموقع الإلكتروني (اليوم)"
                        : "Website Sales (Today)"}
                    </p>
                    <span className="text-[11px] text-muted-foreground">
                      {isAr
                        ? "64 طلب إلكتروني مكتمل (وحدة الطلبات)"
                        : "64 completed web orders"}
                    </span>
                  </div>
                  <span className="font-mono text-base font-bold text-info">
                    19,450 EGP
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-border/70 pt-2 text-[11px]">
                <span className="text-muted-foreground">
                  {isAr
                    ? "تم استبعاد حسابات الأرباح وتكلفة البضاعة"
                    : "Profit & COGS excluded"}
                </span>
                <Button
                  type="button"
                  variant="link"
                  size="xs"
                  className="h-auto p-0 text-info"
                  onClick={() => setActiveTab("reconciliation")}
                >
                  {isAr ? "الانتقال لمطابقة البيانات" : "Go to Reconciliation"}
                </Button>
              </div>
            </Card>
          </div>

          {/* Latest Sync Batches Table matching dash_pos.png */}
          <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-primary">
                  {isAr
                    ? "أحدث عمليات المزامنة والاستيراد"
                    : "Recent Sync & Import Batches"}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {isAr
                    ? "سجل مختصر لآخر الدفعات المستلمة تلقائيًا أو عبر الرفع اليدوي لملفات Excel/CSV"
                    : "Summary of recent auto-sync and manual Excel/CSV batches"}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="xs"
                className="gap-1.5"
                onClick={() => setActiveTab("sync_log")}
              >
                <span>{isAr ? "عرض السجل الكامل" : "View Full Log"}</span>
                <ArrowLeft className="size-3.5" />
              </Button>
            </div>
            <div className="overflow-x-auto">
              <Table className="[&_td]:px-2.5 [&_th]:px-2.5">
                <TableHeader>
                  <TableRow>
                    <TableHead>{isAr ? "رقم الدفعة" : "Batch #"}</TableHead>
                    <TableHead>{isAr ? "الفرع" : "Branch"}</TableHead>
                    <TableHead>{isAr ? "طريقة النقل" : "Method"}</TableHead>
                    <TableHead>{isAr ? "نظام POS" : "POS System"}</TableHead>
                    <TableHead>{isAr ? "الوقت" : "Timestamp"}</TableHead>
                    <TableHead>{isAr ? "المستلمة" : "Rcvd"}</TableHead>
                    <TableHead>{isAr ? "ناجح / فاشل" : "OK / Fail"}</TableHead>
                    <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                    <TableHead>{isAr ? "إجراء" : "Action"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {posBatches.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="font-mono text-[11px] font-bold text-info">
                        {b.batchCode}
                      </TableCell>
                      <TableCell className="whitespace-normal">
                        <p className="text-xs font-bold">{b.branchName}</p>
                        <p className="font-mono text-[10px] text-muted-foreground">
                          ({b.branchCode})
                        </p>
                      </TableCell>
                      <TableCell>
                        <Badge variant="info">
                          {b.method === "auto_sync"
                            ? isAr
                              ? "مزامنة تلقائية"
                              : "Auto Sync"
                            : b.method === "manual_excel"
                              ? isAr
                                ? "استيراد يدوي"
                                : "Manual Excel"
                              : isAr
                                ? "غير مهيأ"
                                : "Unconfigured"}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-32 text-xs whitespace-normal">
                        {b.posSystem}
                      </TableCell>
                      <TableCell className="font-mono text-[11px] whitespace-nowrap">
                        {b.timestamp}
                      </TableCell>
                      <TableCell className="font-mono text-xs font-semibold">
                        {b.receivedCount}
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        <span className="font-bold text-success">
                          {b.successCount}
                        </span>{" "}
                        /{" "}
                        <span className="font-bold text-destructive">
                          {b.failedCount}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            b.status === "completed"
                              ? "success"
                              : b.status === "partial"
                                ? "warning"
                                : b.status === "failed"
                                  ? "destructive"
                                  : "outline"
                          }
                        >
                          {b.status === "completed"
                            ? isAr
                              ? "مكتمل بنجاح"
                              : "Completed"
                            : b.status === "partial"
                              ? isAr
                                ? "ناجح جزئيًا"
                                : "Partial"
                              : b.status === "failed"
                                ? isAr
                                  ? "فشل المزامنة"
                                  : "Failed"
                                : isAr
                                  ? "بانتظار التهيئة"
                                  : "Pending Setup"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          type="button"
                          variant="link"
                          size="xs"
                          className="h-auto p-0 text-xs font-semibold text-info"
                          onClick={() => {
                            if (b.status === "failed" || b.status === "partial") {
                              setActiveTab("failed");
                            } else if (b.status === "pending_setup") {
                              setActiveTab("branches");
                            } else {
                              setActiveTab("sales_explorer");
                            }
                          }}
                        >
                          {b.status === "completed"
                            ? isAr
                              ? "عرض التفاصيل"
                              : "Details"
                            : b.status === "partial"
                              ? isAr
                                ? "مراجعة الأخطاء"
                                : "Review Errors"
                              : b.status === "failed"
                                ? isAr
                                  ? "معالجة الفشل"
                                  : "Fix Failure"
                                : isAr
                                  ? "إعداد الاتصال"
                                  : "Setup"}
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

      {/* TAB 2: BRANCH POS DIRECTORY + 7-TAB DETAILS MODAL */}
      {activeTab === "branches" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {retailBranches.map((b) => (
            <Card
              key={b.id}
              className="gap-3 rounded-xl border border-border bg-card p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-primary">
                    <Building2 className="size-4.5" />
                  </span>
                  <div>
                    <p className="text-base font-bold text-primary">{b.name}</p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {b.code} • {b.posSystem}
                    </p>
                  </div>
                </div>
                <Badge
                  variant={
                    b.posStatus === "connected"
                      ? "success"
                      : b.posStatus === "sync_failed"
                        ? "destructive"
                        : "warning"
                  }
                >
                  {b.posStatus}
                </Badge>
              </div>
              <div className="grid grid-cols-3 gap-2 rounded-lg border border-border bg-background p-3 text-center text-xs">
                <div>
                  <span className="text-[10px] text-muted-foreground">
                    {isAr ? "مبيعات POS" : "POS Sales"}
                  </span>
                  <p className="font-mono font-bold text-primary">
                    {b.posSales.toLocaleString()}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground">
                    {isAr ? "المعاملات" : "Txns"}
                  </span>
                  <p className="font-mono font-bold text-primary">
                    {b.posTransactions}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground">
                    {isAr ? "فاشلة" : "Failed"}
                  </span>
                  <p className="font-mono font-bold text-destructive">
                    {b.failedRecords}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                <span className="text-muted-foreground">
                  {isAr ? "آخر مزامنة:" : "Last sync:"} {b.lastSyncAt}
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    className="gap-1"
                    onClick={() => {
                      setDetailBranch(b);
                      setBranchTab("overview");
                    }}
                  >
                    <Eye className="size-3.5" />
                    <span>{isAr ? "تفاصيل التكامل" : "Details"}</span>
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    variant="default"
                    className="gap-1"
                    onClick={() => {
                      triggerPosSync(b.id);
                      toast.success(
                        isAr ? `تم تشغيل مزامنة ${b.name}` : `Synced ${b.name}`
                      );
                    }}
                  >
                    <RefreshCw className="size-3.5" />
                    <span>{isAr ? "مزامنة الآن" : "Sync Now"}</span>
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : null}

      {/* TAB 3: MANUAL EXCEL/CSV 3-STEP WIZARD (Figma 28:46483..28:46992) */}
      {activeTab === "manual_import" ? (
        <Card className="gap-5 rounded-xl border border-border bg-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <h2 className="text-base font-bold text-primary">
                {isAr
                  ? "معالج الاستيراد اليدوي لملفات مبيعات POS (Excel / CSV)"
                  : "Manual POS Sales Import Wizard (Excel / CSV)"}
              </h2>
              <p className="text-xs text-muted-foreground">
                {isAr
                  ? "3 خطوات: اختيار الفرع والملف ← مطابقة الأعمدة ← التحقق ومنع التكرار"
                  : "3 steps: Upload File → Field Mapping → Validation & Deduplication"}
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              {[
                { n: 1 as const, ar: "1. رفع الملف", en: "1. Upload" },
                { n: 2 as const, ar: "2. مطابقة الأعمدة", en: "2. Map Fields" },
                { n: 3 as const, ar: "3. التحقق والتأكيد", en: "3. Validate" },
              ].map((s) => (
                <Badge
                  key={s.n}
                  variant={importStep === s.n ? "default" : "secondary"}
                >
                  {isAr ? s.ar : s.en}
                </Badge>
              ))}
            </div>
          </div>

          {importStep === 1 ? (
            <div className="mx-auto flex w-full max-w-lg flex-col gap-4 py-2">
              <div className="flex flex-col gap-1.5">
                <Label>{isAr ? "الفرع المستهدف" : "Target Branch"}</Label>
                <Select value={importBranchId} onValueChange={setImportBranchId}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {retailBranches.map((b) => (
                      <SelectItem key={b.id} value={b.id}>
                        {b.name} ({b.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col items-center gap-3 rounded-xl border-2 border-dashed border-border bg-background p-6 text-center">
                <FileSpreadsheet className="size-8 text-info" />
                <p className="text-xs font-semibold text-primary">
                  {isAr
                    ? "اسم الملف المختار للاستيراد (.csv / .xlsx)"
                    : "Selected import file (.csv / .xlsx)"}
                </p>
                <Input
                  type="file"
                  accept=".csv,.xlsx"
                  onChange={(e) => setImportFileName(e.target.files?.[0]?.name ?? "")}
                  className="max-w-sm text-xs"
                />
              </div>
              <div className="flex justify-end">
                <Button type="button" disabled={!importFileName} onClick={() => setImportStep(2)}>
                  {isAr ? "التالي: مطابقة الأعمدة" : "Next: Field Mapping"}
                </Button>
              </div>
            </div>
          ) : null}

          {importStep === 2 ? (
            <div className="flex flex-col gap-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{isAr ? "عمود النظام" : "System Field"}</TableHead>
                    <TableHead>{isAr ? "عمود ملف POS" : "CSV Column"}</TableHead>
                    <TableHead>{isAr ? "عينة قيمة" : "Sample"}</TableHead>
                    <TableHead>{isAr ? "الحالة" : "Match"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    ["رقم فاتورة POS", "receipt_no", "POS-F-41088"],
                    ["الباركود (EAN-13)", "item_barcode", "6221004501201"],
                    ["الكمية", "qty", "2"],
                    ["الإجمالي (ج.م)", "net_amount", "245.00"],
                    ["نوع الحركة (بيع/مرتجع)", "tx_type", "SALE"],
                  ].map(([sys, col, sample]) => (
                    <TableRow key={sys}>
                      <TableCell className="text-xs font-bold text-primary">
                        {sys}
                      </TableCell>
                      <TableCell className="font-mono text-xs">{col}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {sample}
                      </TableCell>
                      <TableCell>
                        <Badge variant="success">
                          {isAr ? "مطابق تلقائيًا" : "Auto-Mapped"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setImportStep(1)}
                >
                  {isAr ? "السابق" : "Back"}
                </Button>
                <Button type="button" onClick={() => setImportStep(3)}>
                  {isAr ? "التالي: التحقق ومنع التكرار" : "Next: Validate"}
                </Button>
              </div>
            </div>
          ) : null}

          {importStep === 3 ? (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Card className="gap-1 border-success/30 bg-success-soft p-4">
                  <span className="text-xs">{isAr ? "سجلات صالحة" : "Valid Rows"}</span>
                  <span className="font-mono text-2xl font-bold text-success">
                    118
                  </span>
                </Card>
                <Card className="gap-1 border-warning/30 bg-warning-soft p-4">
                  <span className="text-xs">
                    {isAr ? "تكرارات تم تجاهلها" : "Skipped Duplicates"}
                  </span>
                  <span className="font-mono text-2xl font-bold text-warning">
                    4
                  </span>
                </Card>
                <Card className="gap-1 border-destructive/30 bg-destructive-soft p-4">
                  <span className="text-xs">
                    {isAr ? "باركود غير مطابق" : "Unmapped Barcodes"}
                  </span>
                  <span className="font-mono text-2xl font-bold text-destructive">
                    2
                  </span>
                </Card>
              </div>
              <div className="flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setImportStep(2)}
                >
                  {isAr ? "السابق" : "Back"}
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    triggerPosSync(importBranchId);
                    setImportStep(1);
                    setActiveTab("sync_log");
                    toast.success(
                      isAr
                        ? "تم اعتماد واستيراد 118 سجل مبيعات POS بنجاح"
                        : "118 POS records imported successfully"
                    );
                  }}
                >
                  <Upload className="size-4" />
                  <span>{isAr ? "تأكيد الاستيراد النهائي" : "Confirm Import"}</span>
                </Button>
              </div>
            </div>
          ) : null}
        </Card>
      ) : null}

      {/* TAB 4: SYNC & IMPORT LOG (Figma 28:47188) */}
      {activeTab === "sync_log" ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: "all", ar: "الكل", en: "All" },
                  { id: "completed", ar: "مكتمل", en: "Completed" },
                  { id: "partial", ar: "جزئي", en: "Partial" },
                  { id: "failed", ar: "فشل", en: "Failed" },
                ] as const
              ).map((f) => (
                <Button
                  key={f.id}
                  type="button"
                  size="xs"
                  variant={syncFilter === f.id ? "default" : "outline"}
                  onClick={() => setSyncFilter(f.id)}
                >
                  {isAr ? f.ar : f.en}
                </Button>
              ))}
            </div>
            <Button
              type="button"
              size="xs"
              variant="outline"
              className="gap-1"
              onClick={() => {
                triggerPosSync("br-suz-01");
                toast.success(
                  isAr ? "تمت إضافة دفعة مزامنة جديدة" : "New sync batch logged"
                );
              }}
            >
              <RefreshCw className="size-3.5" />
              <span>{isAr ? "مزامنة فورية" : "Trigger Sync"}</span>
            </Button>
          </div>

          <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{isAr ? "الدفعة" : "Batch"}</TableHead>
                    <TableHead>{isAr ? "الفرع" : "Branch"}</TableHead>
                    <TableHead>{isAr ? "الطريقة" : "Method"}</TableHead>
                    <TableHead>{isAr ? "المزوّد" : "System"}</TableHead>
                    <TableHead>{isAr ? "التاريخ والوقت" : "Timestamp"}</TableHead>
                    <TableHead>{isAr ? "المستلم / الناجح / الفاشل" : "Rcv / OK / Fail"}</TableHead>
                    <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBatches.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="font-mono text-xs font-bold text-primary">
                        {b.batchCode}
                      </TableCell>
                      <TableCell className="text-xs font-semibold">
                        {b.branchName} ({b.branchCode})
                      </TableCell>
                      <TableCell>
                        <Badge variant="info">{b.method}</Badge>
                      </TableCell>
                      <TableCell className="text-xs">{b.posSystem}</TableCell>
                      <TableCell className="font-mono text-xs">
                        {b.timestamp}
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {b.receivedCount} /{" "}
                        <span className="text-success">{b.successCount}</span> /{" "}
                        <span className="text-destructive">{b.failedCount}</span>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            b.status === "completed"
                              ? "success"
                              : b.status === "partial"
                                ? "warning"
                                : b.status === "failed"
                                  ? "destructive"
                                  : "outline"
                          }
                        >
                          {b.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      ) : null}

      {/* TAB 5: FAILED RECORDS */}
      {activeTab === "failed" ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="flex items-center gap-2 text-base font-bold text-primary">
              <AlertTriangle className="size-4.5 text-destructive" />
              <span>
                {isAr
                  ? "السجلات الفاشلة ومعالجة الأخطاء"
                  : "Failed POS Records & Error Resolution"}
              </span>
            </h2>
            <Badge variant="destructive">
              {displayFailedBadge} {isAr ? "بانتظار المراجعة" : "pending"}
            </Badge>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "الدفعة / الفاتورة" : "Batch / Receipt"}</TableHead>
                  <TableHead>{isAr ? "الفرع" : "Branch"}</TableHead>
                  <TableHead>{isAr ? "الصنف والباركود" : "Item & Barcode"}</TableHead>
                  <TableHead>{isAr ? "القيمة" : "Amount"}</TableHead>
                  <TableHead>{isAr ? "سبب الفشل" : "Reason"}</TableHead>
                  <TableHead>{isAr ? "الإجراء" : "Action"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {posFailedRecords.map((rec) => (
                  <TableRow key={rec.id}>
                    <TableCell>
                      <p className="font-mono text-xs font-bold text-primary">
                        {rec.receiptNo}
                      </p>
                      <p className="font-mono text-[10px] text-muted-foreground">
                        {rec.batchCode}
                      </p>
                    </TableCell>
                    <TableCell className="text-xs">{rec.branchName}</TableCell>
                    <TableCell>
                      <p className="text-xs font-semibold">
                        {rec.productLabel}
                      </p>
                      <p className="font-mono text-[10px] text-muted-foreground">
                        {rec.barcode}
                      </p>
                    </TableCell>
                    <TableCell className="font-mono text-xs font-bold">
                      {rec.amount} EGP
                    </TableCell>
                    <TableCell className="text-xs text-destructive">
                      {rec.reason}
                    </TableCell>
                    <TableCell>
                      {rec.resolved ? (
                        <Badge variant="success" className="gap-1">
                          <CheckCircle2 className="size-3" />
                          <span>{isAr ? "تمت المعالجة" : "Resolved"}</span>
                        </Badge>
                      ) : (
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          onClick={() => {
                            resolvePosFailedRecord(rec.id);
                            toast.success(
                              isAr
                                ? "تمت مطابقة السجل وإعادة إدراجه"
                                : "Record resolved"
                            );
                          }}
                        >
                          {isAr ? "معالجة ومطابقة" : "Resolve"}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      ) : null}

      {/* TAB 6: DATA RECONCILIATION (Figma 28:47645) */}
      {activeTab === "reconciliation" ? (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Card className="gap-1 border-success/30 bg-success-soft p-4">
              <span className="text-xs">
                {isAr ? "سجلات متطابقة 100%" : "Matched Records"}
              </span>
              <span className="font-mono text-2xl font-bold text-success">
                1,414
              </span>
            </Card>
            <Card className="gap-1 border-warning/30 bg-warning-soft p-4">
              <span className="text-xs">
                {isAr ? "فروقات باركود / مستبعدة" : "Discrepancies"}
              </span>
              <span className="font-mono text-2xl font-bold text-warning">
                14
              </span>
            </Card>
            <Card className="gap-1 border-border bg-card p-4">
              <span className="text-xs text-muted-foreground">
                {isAr ? "نسبة دقة المطابقة" : "Sync Accuracy"}
              </span>
              <span className="font-mono text-2xl font-bold text-primary">
                99.02%
              </span>
            </Card>
          </div>

          <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
            <div className="flex items-center gap-2 border-b border-border px-5 py-4">
              <HardDrive className="size-4.5 text-info" />
              <h2 className="text-sm font-bold text-primary">
                {isAr
                  ? "مطابقة المبيعات اليومية واعتماد الإغلاق لكل فرع"
                  : "Daily Sales Reconciliation & Branch Sign-Off"}
              </h2>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "الفرع" : "Branch"}</TableHead>
                  <TableHead>{isAr ? "إجمالي POS المرسل" : "POS Reported"}</TableHead>
                  <TableHead>{isAr ? "المستورد المعتمد" : "Valid Imported"}</TableHead>
                  <TableHead>{isAr ? "الفرق / الفاشل" : "Variance"}</TableHead>
                  <TableHead>{isAr ? "حالة الاعتماد" : "Sign-Off"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {retailBranches.map((b) => {
                  const isSigned = signedBranches.includes(b.code);
                  return (
                    <TableRow key={b.id}>
                      <TableCell className="text-xs font-bold text-primary">
                        {b.name} ({b.code})
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {(b.posSales + b.failedRecords * 180).toLocaleString()} EGP
                      </TableCell>
                      <TableCell className="font-mono text-xs font-bold text-success">
                        {b.posSales.toLocaleString()} EGP
                      </TableCell>
                      <TableCell className="font-mono text-xs text-destructive">
                        {b.failedRecords > 0
                          ? `${b.failedRecords} ${isAr ? "سجل" : "rec"}`
                          : "0"}
                      </TableCell>
                      <TableCell>
                        {isSigned ? (
                          <Badge variant="success">
                            {isAr ? "معتمد ومطابق" : "Signed Off"}
                          </Badge>
                        ) : (
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            onClick={() => {
                              setSignedBranches((prev) => [...prev, b.code]);
                              toast.success(
                                isAr
                                  ? `تم اعتماد مطابقة ${b.name}`
                                  : `Reconciliation signed off for ${b.name}`
                              );
                            }}
                          >
                            {isAr ? "اعتماد المطابقة" : "Sign Off"}
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </div>
      ) : null}

      {/* TAB 7: POS SALES EXPLORER (Figma 28:47877) */}
      {activeTab === "sales_explorer" ? (
        <div className="flex flex-col gap-4">
          <Card className="flex-row flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4">
            <div className="relative min-w-60 flex-1">
              <Search className="pointer-events-none absolute top-1/2 inset-s-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={salesSearch}
                onChange={(e) => setSalesSearch(e.target.value)}
                placeholder={
                  isAr
                    ? "ابحث برقم فاتورة POS، الفرع، أو رقم الدفعة..."
                    : "Search POS receipt #, branch, or batch..."
                }
                className="ps-9"
              />
            </div>
            <Select value={salesTypeFilter} onValueChange={setSalesTypeFilter}>
              <SelectTrigger className="w-40 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  {isAr ? "مبيعات ومرتجعات" : "Sales & Returns"}
                </SelectItem>
                <SelectItem value="sale">{isAr ? "مبيعات فقط" : "Sales"}</SelectItem>
                <SelectItem value="return">
                  {isAr ? "مرتجعات فقط" : "Returns"}
                </SelectItem>
              </SelectContent>
            </Select>
          </Card>

          <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{isAr ? "فاتورة POS" : "Receipt #"}</TableHead>
                    <TableHead>{isAr ? "الفرع" : "Branch"}</TableHead>
                    <TableHead>{isAr ? "الدفعة" : "Batch"}</TableHead>
                    <TableHead>{isAr ? "الوقت" : "Time"}</TableHead>
                    <TableHead>{isAr ? "النوع" : "Type"}</TableHead>
                    <TableHead>{isAr ? "الدفع" : "Payment"}</TableHead>
                    <TableHead>{isAr ? "الأصناف" : "Items"}</TableHead>
                    <TableHead>{isAr ? "القيمة" : "Amount"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredReceipts.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-mono text-xs font-bold text-primary">
                        {r.receiptNo}
                      </TableCell>
                      <TableCell className="text-xs font-semibold">
                        {r.branchName}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-info">
                        {r.batchCode}
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {r.timestamp}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={r.type === "sale" ? "success" : "destructive"}
                        >
                          {r.type === "sale"
                            ? isAr
                              ? "بيع POS"
                              : "Sale"
                            : isAr
                              ? "مرتجع POS"
                              : "Return"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs">
                        {r.payment === "cash"
                          ? isAr
                            ? "نقدي"
                            : "Cash"
                          : isAr
                            ? "بطاقة بنكية"
                            : "Card"}
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {r.itemsCount}
                      </TableCell>
                      <TableCell className="font-mono text-xs font-bold text-primary">
                        {r.amount.toLocaleString()} EGP
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      ) : null}

      {/* TAB 8: POS INTEGRATION ALERTS (Figma 28:48085) */}
      {activeTab === "alerts" ? (
        <div className="flex flex-col gap-3">
          {posAlerts.map((a) => (
            <Card
              key={a.id}
              className={`flex flex-col justify-between gap-3 rounded-xl border p-4 sm:flex-row sm:items-center ${
                a.acknowledged
                  ? "border-border bg-secondary/40 opacity-70"
                  : a.severity === "destructive"
                    ? "border-destructive-border bg-destructive-soft/50"
                    : a.severity === "warning"
                      ? "border-warning-border bg-warning-soft/50"
                      : "border-info-border bg-info-soft/50"
              }`}
            >
              <div className="flex items-start gap-3">
                <Bell className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <p className="text-xs font-semibold text-muted-foreground">
                    {a.branchName} • {a.timeAgo}
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-primary">
                    {a.title}
                  </p>
                  <p className="text-xs text-muted-foreground">{a.detail}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {a.acknowledged ? (
                  <Badge variant="success">
                    {isAr ? "تمت المتابعة" : "Acknowledged"}
                  </Badge>
                ) : (
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    className="bg-card"
                    onClick={() => {
                      setPosAlerts((prev) =>
                        prev.map((x) =>
                          x.id === a.id ? { ...x, acknowledged: true } : x
                        )
                      );
                      toast.success(
                        isAr ? "تم تأكيد استلام التنبيه" : "Alert acknowledged"
                      );
                    }}
                  >
                    {isAr ? "تأكيد المتابعة" : "Acknowledge"}
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : null}

      {/* TAB 9: POS AUDIT LOG (Figma 28:48274) */}
      {activeTab === "audit" ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <div className="border-b border-border px-5 py-3.5">
            <h2 className="text-sm font-bold text-primary">
              {isAr
                ? "سجل تدقيق عمليات التكامل مع نقاط البيع"
                : "POS Integration Audit Log"}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "الوقت" : "Timestamp"}</TableHead>
                  <TableHead>{isAr ? "المستخدم" : "Actor"}</TableHead>
                  <TableHead>{isAr ? "الفرع" : "Branch"}</TableHead>
                  <TableHead>{isAr ? "العملية" : "Action"}</TableHead>
                  <TableHead>{isAr ? "المرجع" : "Target"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {auditLog.map((l) => (
                  <TableRow key={l.id}>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {l.timestamp}
                    </TableCell>
                    <TableCell className="text-xs font-bold text-primary">
                      {l.actor}
                    </TableCell>
                    <TableCell className="text-xs">{l.branch}</TableCell>
                    <TableCell className="text-xs">{l.action}</TableCell>
                    <TableCell className="font-mono text-xs text-info">
                      {l.target}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      ) : null}

      {/* 7-TAB POS BRANCH DETAILS MODAL (Figma 28:44808..28:46285) */}
      <Dialog
        open={Boolean(detailBranch)}
        onOpenChange={(open) => {
          if (!open) setDetailBranch(null);
        }}
      >
        <DialogContent className="max-w-3xl">
          {detailBranch ? (
            <>
              <DialogHeader>
                <DialogTitle className="text-lg font-bold text-primary">
                  {detailBranch.name} ({detailBranch.code}) —{" "}
                  {isAr ? "إعدادات تكامل POS" : "POS Integration"}
                </DialogTitle>
              </DialogHeader>
              <AdminTabBar
                tabs={branchDetailTabs}
                value={branchTab}
                onChange={setBranchTab}
              />
              <div className="max-h-96 overflow-y-auto py-2 text-xs">
                {branchTab === "overview" ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <Card className="gap-1 p-3">
                      <span className="text-muted-foreground">
                        {isAr ? "النظام" : "Provider"}
                      </span>
                      <span className="font-bold text-primary">
                        {detailBranch.posSystem}
                      </span>
                    </Card>
                    <Card className="gap-1 p-3">
                      <span className="text-muted-foreground">
                        {isAr ? "الحالة" : "Status"}
                      </span>
                      <Badge variant="info">{detailBranch.posStatus}</Badge>
                    </Card>
                    <Card className="gap-1 p-3">
                      <span className="text-muted-foreground">
                        {isAr ? "مبيعات POS" : "POS Sales"}
                      </span>
                      <span className="font-mono font-bold text-primary">
                        {detailBranch.posSales.toLocaleString()} EGP
                      </span>
                    </Card>
                    <Card className="gap-1 p-3">
                      <span className="text-muted-foreground">
                        {isAr ? "سجلات فاشلة" : "Failed"}
                      </span>
                      <span className="font-mono font-bold text-destructive">
                        {detailBranch.failedRecords}
                      </span>
                    </Card>
                  </div>
                ) : null}

                {branchTab === "connection" ? (
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1.5">
                      <Label>{isAr ? "مزوّد POS الخارجي" : "POS Provider"}</Label>
                      <Input defaultValue={detailBranch.posSystem} />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label>
                        {isAr ? "رابط Webhook / API" : "Webhook / API Endpoint"}
                      </Label>
                      <Input
                        dir="ltr"
                        defaultValue={`https://pos-sync.alomran-pharmacy.eg/v1/${detailBranch.code.toLowerCase()}`}
                      />
                    </div>
                  </div>
                ) : null}

                {branchTab === "auto_sync" ? (
                  <div className="flex items-center justify-between rounded-xl border border-border p-4">
                    <div>
                      <p className="font-bold text-primary">
                        {isAr
                          ? "تفعيل المزامنة التلقائية كل 15 دقيقة"
                          : "Enable Auto-Sync every 15 min"}
                      </p>
                      <p className="text-muted-foreground">
                        {isAr
                          ? "استيراد المبيعات والمرتجعات تلقائيًا مع منع تكرار أرقام الفواتير"
                          : "Automatically pull sales & returns with receipt deduplication"}
                      </p>
                    </div>
                    <Switch
                      checked={autoSyncEnabled}
                      onCheckedChange={setAutoSyncEnabled}
                    />
                  </div>
                ) : null}

                {branchTab === "import_log" ? (
                  <div className="flex flex-col gap-2">
                    {posBatches
                      .filter((b) => b.branchCode === detailBranch.code)
                      .map((b) => (
                        <div
                          key={b.id}
                          className="flex justify-between rounded-lg border border-border px-3 py-2"
                        >
                          <span className="font-mono font-bold text-primary">
                            {b.batchCode}
                          </span>
                          <span className="text-muted-foreground">
                            {b.timestamp} ({b.successCount}/{b.receivedCount})
                          </span>
                        </div>
                      ))}
                  </div>
                ) : null}

                {branchTab === "failed" ? (
                  <p className="py-4 text-center text-muted-foreground">
                    {detailBranch.failedRecords > 0
                      ? isAr
                        ? `يوجد ${detailBranch.failedRecords} سجل بحاجة لمراجعة الباركود في تبويب السجلات الفاشلة.`
                        : `${detailBranch.failedRecords} failed records pending review.`
                      : isAr
                        ? "لا توجد سجلات فاشلة لهذا الفرع."
                        : "No failed records for this branch."}
                  </p>
                ) : null}

                {branchTab === "reconciliation" ? (
                  <p className="rounded-lg border border-border p-3 text-muted-foreground">
                    {isAr
                      ? "آخر مطابقة مكتملة بنسبة 99.4% — فصل كامل عن طلبات الموقع."
                      : "Last reconciliation 99.4% matched — isolated from website orders."}
                  </p>
                ) : null}

                {branchTab === "activity" ? (
                  <div className="flex flex-col gap-2">
                    {auditLog.slice(0, 3).map((l) => (
                      <div
                        key={l.id}
                        className="flex justify-between rounded-lg border border-border px-3 py-2"
                      >
                        <span className="font-medium text-primary">
                          {l.action}
                        </span>
                        <span className="font-mono text-muted-foreground">
                          {l.timestamp}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setDetailBranch(null)}
                >
                  {isAr ? "إغلاق" : "Close"}
                </Button>
                <Button
                  onClick={() => {
                    setDetailBranch(null);
                    toast.success(
                      isAr
                        ? "تم حفظ إعدادات تكامل الفرع"
                        : "Branch POS config saved"
                    );
                  }}
                >
                  {isAr ? "حفظ الإعدادات" : "Save Settings"}
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
