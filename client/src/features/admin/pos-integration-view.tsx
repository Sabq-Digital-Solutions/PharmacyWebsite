"use client";

import * as React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileSpreadsheet,
  HardDrive,
  Info,
  RefreshCw,
  Settings2,
  Upload,
} from "lucide-react";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAdmin } from "@/features/admin/admin-context";
import type { Locale } from "@/types/domain";

type PosSubTab = "overview" | "branches" | "manual_import" | "failed" | "reconciliation";

export function AdminPosIntegrationView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const {
    branches,
    posBatches,
    posFailedRecords,
    triggerPosSync,
    resolvePosFailedRecord,
  } = useAdmin();

  const [activeTab, setActiveTab] = React.useState<PosSubTab>("overview");
  const [importFileName, setImportFileName] = React.useState("faisal_pos_sales_2026_12_27.csv");

  const unresolvedCount = posFailedRecords.filter((r) => !r.resolved).length;
  const retailBranches = branches.filter((b) => b.type === "branch");

  return (
    <div className="mx-auto flex max-w-350 flex-col gap-5">
      {/* Header matching dash_pos.png */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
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
              {isAr ? "إدارة التكامل الخارجي فقط • بيانات توضيحية" : "External POS Sync Only"}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {isAr
              ? "إدارة ومراقبة استيراد ومزامنة ومطابقة بيانات المبيعات والمرتجعات من أنظمة نقاط البيع (POS) الخارجية في فروع الصيدليات دون تداخل مع مبيعات الموقع الإلكتروني."
              : "Manage, sync, and reconcile external branch POS sales & returns completely separate from website orders."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => setActiveTab("branches")}
          >
            <Settings2 className="size-4" />
            <span>{isAr ? "إعداد تكامل الفروع" : "Configure Branches"}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => {
              triggerPosSync("br-suz-01");
              toast.success(isAr ? "تمت المزامنة اليدوية واستيراد 142 سجل بنجاح" : "Manual sync completed");
            }}
          >
            <RefreshCw className="size-4" />
            <span>{isAr ? "تشغيل مزامنة يدوية" : "Run Manual Sync"}</span>
          </Button>
          <Button
            type="button"
            variant="default"
            size="sm"
            className="gap-1.5 font-semibold"
            onClick={() => setActiveTab("manual_import")}
          >
            <Upload className="size-4" />
            <span>{isAr ? "استيراد ملف مبيعات يدوي" : "Manual Sales Import"}</span>
          </Button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        {(
          [
            { id: "overview", ar: "نظرة عامة", en: "Overview" },
            { id: "branches", ar: "تكامل الفروع", en: "Branch Integrations" },
            { id: "manual_import", ar: "الاستيراد اليدوي Excel/CSV", en: "Manual Excel/CSV" },
            { id: "failed", ar: "السجلات الفاشلة", en: "Failed Records", badge: unresolvedCount },
            { id: "reconciliation", ar: "مطابقة البيانات", en: "Reconciliation" },
          ] as const
        ).map((tab) => (
          <Button
            key={tab.id}
            type="button"
            size="sm"
            variant={activeTab === tab.id ? "default" : "outline"}
            onClick={() => setActiveTab(tab.id)}
            className="gap-1.5"
          >
            <span>{isAr ? tab.ar : tab.en}</span>
            {"badge" in tab && tab.badge > 0 ? (
              <Badge variant="destructive" className="h-4.5 px-1.5 font-mono text-[10px]">
                {tab.badge}
              </Badge>
            ) : null}
          </Button>
        ))}
      </div>

      {/* Scope Boundary Banner matching dash_pos.png */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-info-border bg-info-soft px-4 py-3 text-xs">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 size-4 shrink-0 text-info" />
          <p className="leading-5 text-primary">
            <strong>{isAr ? "حدود وحدة التكامل:" : "Integration Scope:"}</strong>{" "}
            {isAr
              ? "هذه الوحدة مخصصة لإدارة استيراد ومطابقة بيانات أنظمة نقاط البيع الخارجية فقط، ولا تُنشئ فواتير كاشير داخلية ولا تحسب هامش الربح أو تكلفة البضاعة المباعة."
              : "Strictly imports and reconciles external POS receipts — does not issue cashier invoices or compute COGS/profit."}
          </p>
        </div>
        <Badge variant="outline" className="shrink-0 bg-card text-primary">
          {isAr ? "فصل تام عن مبيعات الموقع" : "Isolated from Web Orders"}
        </Badge>
      </div>

      {/* TAB 1: POS OVERVIEW */}
      {activeTab === "overview" ? (
        <>
          {/* 6 KPI Cards */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {[
              { label: isAr ? "إجمالي الفروع المشمولة" : "Covered Branches", val: "4", sub: isAr ? "فروع السويس (عدا المخزن)" : "Suez retail branches", tag: isAr ? "نطاق POS" : "POS Scope", variant: "secondary" as const },
              { label: isAr ? "فروع متصلة / مهيأة" : "Connected Branches", val: "1", sub: isAr ? "1 متصل • 1 قيد التهيئة" : "1 connected • 1 setup", tag: isAr ? "جاهز" : "Ready", variant: "success" as const },
              { label: isAr ? "استيراد يدوي / غير مهيأ" : "Manual / Unconfigured", val: "2", sub: isAr ? "1 يدوي فقط • 1 غير مهيأ" : "1 manual • 1 pending", tag: "CSV/Excel", variant: "info" as const },
              { label: isAr ? "فروع بمزامنة فاشلة" : "Sync Failures", val: "1", sub: isAr ? "فرع حي الأربعين (مهلة API)" : "El-Arbaeen API timeout", tag: isAr ? "يتطلب تدخل" : "Action Needed", variant: "destructive" as const },
              { label: isAr ? "إجمالي السجلات المستوردة" : "Imported Records", val: "1,428", sub: isAr ? "آخر 30 يومًا (مبيعات ومرتجعات)" : "Last 30 days", tag: isAr ? "خارجي POS" : "External POS", variant: "secondary" as const },
              { label: isAr ? "سجلات فاشلة بانتظار المراجعة" : "Failed Records", val: String(unresolvedCount + 11), sub: isAr ? "باركود غير مطابق / تكرار" : "Barcode mismatch / dupes", tag: isAr ? "قيد المراجعة" : "In Review", variant: "warning" as const },
            ].map((k) => (
              <Card key={k.label} className="gap-2 rounded-xl border border-border bg-card p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">{k.label}</span>
                  <Badge variant={k.variant}>{k.tag}</Badge>
                </div>
                <p className="font-mono text-2xl font-bold text-primary">{k.val}</p>
                <span className="text-[11px] text-muted-foreground">{k.sub}</span>
              </Card>
            ))}
          </div>

          {/* Distribution + Channel Separation */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Card className="gap-4 rounded-xl border border-border bg-card p-5 lg:col-span-7">
              <h2 className="text-sm font-bold text-primary">
                {isAr ? "توزيع حالة التكامل عبر الفروع" : "Branch Integration Status Breakdown"}
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 text-xs">
                {[
                  [isAr ? "متصل" : "Connected", "1", "bg-success"],
                  [isAr ? "قيد التهيئة" : "Configuring", "1", "bg-info"],
                  [isAr ? "استيراد يدوي فقط" : "Manual Only", "1", "bg-primary"],
                  [isAr ? "فشل المزامنة" : "Failed", "1", "bg-destructive"],
                  [isAr ? "غير مهيأ" : "Unconfigured", "0", "bg-muted-foreground"],
                  [isAr ? "غير متاح مؤقتًا" : "Unavailable", "0", "bg-warning"],
                ].map(([lbl, cnt, dot]) => (
                  <div key={lbl} className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2.5">
                    <span className="flex items-center gap-2 font-medium">
                      <span className={`size-2 rounded-full ${dot}`} />
                      {lbl}
                    </span>
                    <span className="font-mono font-bold text-primary">{cnt}</span>
                  </div>
                ))}
              </div>
              <p className="rounded-lg border border-border bg-background px-3.5 py-2.5 text-[11px] text-muted-foreground">
                {isAr
                  ? "ملاحظة: المخزن المركزي (WH-SUZ-00) لا يحتوي على نقاط بيع للجمهور ولا يدخل ضمن مزامنة POS."
                  : "Note: Central Warehouse (WH-SUZ-00) has no retail POS terminals and is excluded from POS sync."}
              </p>
            </Card>

            <Card className="justify-between gap-4 rounded-xl border border-border bg-card p-5 lg:col-span-5">
              <div>
                <h2 className="text-sm font-bold text-primary">
                  {isAr ? "ملخص بيانات قنوات البيع (توضيحي)" : "Sales Channels Separation"}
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
                      {isAr ? "مبيعات POS المستوردة (اليوم)" : "Imported POS Sales (Today)"}
                    </p>
                    <span className="text-[11px] text-muted-foreground">
                      {isAr ? "342 عملية بيع • 11 مرتجع POS" : "342 sales • 11 returns"}
                    </span>
                  </div>
                  <span className="font-mono text-base font-bold text-primary">84,210 EGP</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-info-border bg-info-soft p-3.5">
                  <div>
                    <p className="text-xs font-bold text-primary">
                      {isAr ? "مبيعات الموقع الإلكتروني (اليوم)" : "Website Sales (Today)"}
                    </p>
                    <span className="text-[11px] text-muted-foreground">
                      {isAr ? "64 طلب إلكتروني مكتمل" : "64 completed web orders"}
                    </span>
                  </div>
                  <span className="font-mono text-base font-bold text-info">19,450 EGP</span>
                </div>
              </div>
            </Card>
          </div>

          {/* Latest Sync Batches Table */}
          <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-base font-bold text-primary">
                {isAr ? "أحدث عمليات المزامنة والاستيراد" : "Recent Sync & Import Batches"}
              </h2>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{isAr ? "رقم الدفعة" : "Batch #"}</TableHead>
                    <TableHead>{isAr ? "الفرع" : "Branch"}</TableHead>
                    <TableHead>{isAr ? "طريقة النقل" : "Method"}</TableHead>
                    <TableHead>{isAr ? "نظام POS الخارجي" : "POS System"}</TableHead>
                    <TableHead>{isAr ? "الوقت" : "Timestamp"}</TableHead>
                    <TableHead>{isAr ? "الناجحة / الفاشلة" : "OK / Failed"}</TableHead>
                    <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {posBatches.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="font-mono text-xs font-bold text-primary">
                        {b.batchCode}
                      </TableCell>
                      <TableCell>
                        <p className="text-xs font-bold">{b.branchName}</p>
                        <p className="font-mono text-[10px] text-muted-foreground">{b.branchCode}</p>
                      </TableCell>
                      <TableCell>
                        <Badge variant="info">
                          {b.method === "auto_sync"
                            ? isAr
                              ? "مزامنة تلقائية"
                              : "Auto Sync"
                            : b.method === "manual_excel"
                              ? isAr
                                ? "استيراد يدوي Excel"
                                : "Manual Excel"
                              : isAr
                                ? "غير مهيأ"
                                : "Unconfigured"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs">{b.posSystem}</TableCell>
                      <TableCell className="font-mono text-xs">{b.timestamp}</TableCell>
                      <TableCell className="font-mono text-xs">
                        <span className="font-bold text-success">{b.successCount}</span> /{" "}
                        <span className="font-bold text-destructive">{b.failedCount}</span>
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
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </>
      ) : null}

      {/* TAB 2: BRANCH POS DIRECTORY */}
      {activeTab === "branches" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {retailBranches.map((b) => (
            <Card key={b.id} className="gap-3 rounded-xl border border-border bg-card p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-base font-bold text-primary">{b.name}</p>
                  <p className="font-mono text-xs text-muted-foreground">{b.code} • {b.posSystem}</p>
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
              <div className="flex items-center justify-between border-t border-border pt-3 text-xs">
                <span className="text-muted-foreground">
                  {isAr ? "آخر مزامنة:" : "Last sync:"} {b.lastSyncAt}
                </span>
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  className="gap-1"
                  onClick={() => {
                    triggerPosSync(b.id);
                    toast.success(isAr ? `تم تشغيل مزامنة ${b.name}` : `Synced ${b.name}`);
                  }}
                >
                  <RefreshCw className="size-3.5" />
                  <span>{isAr ? "مزامنة الآن" : "Sync Now"}</span>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : null}

      {/* TAB 3: MANUAL EXCEL IMPORT */}
      {activeTab === "manual_import" ? (
        <Card className="items-center gap-4 rounded-xl border border-border bg-card p-8 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-info-soft text-info">
            <FileSpreadsheet className="size-7" />
          </span>
          <h2 className="text-lg font-bold text-primary">
            {isAr ? "استيراد ملف مبيعات POS يدوي (Excel / CSV)" : "Manual POS Sales Import"}
          </h2>
          <p className="max-w-lg text-xs leading-5 text-muted-foreground">
            {isAr
              ? "للفروع غير المتصلة بواجهة API مباشرة — ارفع تقرير المبيعات اليومي وسيتم التحقق من الباركود ومنع التكرار تلقائيًا."
              : "For branches without live API sync — upload daily CSV/Excel receipts for automated deduplication."}
          </p>
          <Input
            value={importFileName}
            onChange={(e) => setImportFileName(e.target.value)}
            className="max-w-sm text-center font-mono text-xs"
          />
          <Button
            type="button"
            onClick={() => {
              triggerPosSync("br-suz-03");
              setActiveTab("overview");
              toast.success(isAr ? "تم استيراد ومطابقة ملف مبيعات POS بنجاح" : "POS file imported");
            }}
          >
            <Upload className="size-4" />
            <span>{isAr ? "بدء الاستيراد والتحقق" : "Start Import & Validate"}</span>
          </Button>
        </Card>
      ) : null}

      {/* TAB 4: FAILED RECORDS */}
      {activeTab === "failed" ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="flex items-center gap-2 text-base font-bold text-primary">
              <AlertTriangle className="size-4.5 text-destructive" />
              <span>{isAr ? "السجلات الفاشلة ومعالجة الأخطاء" : "Failed POS Records"}</span>
            </h2>
          </div>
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
                    <p className="font-mono text-xs font-bold text-primary">{rec.receiptNo}</p>
                    <p className="font-mono text-[10px] text-muted-foreground">{rec.batchCode}</p>
                  </TableCell>
                  <TableCell className="text-xs">{rec.branchName}</TableCell>
                  <TableCell>
                    <p className="text-xs font-semibold">{rec.productLabel}</p>
                    <p className="font-mono text-[10px] text-muted-foreground">{rec.barcode}</p>
                  </TableCell>
                  <TableCell className="font-mono text-xs font-bold">{rec.amount} EGP</TableCell>
                  <TableCell className="text-xs text-destructive">{rec.reason}</TableCell>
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
                          toast.success(isAr ? "تمت مطابقة السجل وإعادة إدراجه" : "Record resolved");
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
        </Card>
      ) : null}

      {/* TAB 5: RECONCILIATION */}
      {activeTab === "reconciliation" ? (
        <Card className="gap-4 rounded-xl border border-border bg-card p-6">
          <div className="flex items-center gap-2">
            <HardDrive className="size-5 text-info" />
            <h2 className="text-base font-bold text-primary">
              {isAr ? "مطابقة بيانات المبيعات اليومية" : "Daily Sales Reconciliation"}
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-success/30 bg-success-soft p-4">
              <span className="text-xs">{isAr ? "سجلات متطابقة 100%" : "Matched Records"}</span>
              <p className="mt-1 font-mono text-2xl font-bold text-success">1,414</p>
            </div>
            <div className="rounded-xl border border-warning/30 bg-warning-soft p-4">
              <span className="text-xs">{isAr ? "فروقات باركود / خصم" : "Discrepancies"}</span>
              <p className="mt-1 font-mono text-2xl font-bold text-warning">14</p>
            </div>
            <div className="rounded-xl border border-border bg-background p-4">
              <span className="text-xs text-muted-foreground">{isAr ? "نسبة دقة المزامنة" : "Sync Accuracy"}</span>
              <p className="mt-1 font-mono text-2xl font-bold text-primary">99.02%</p>
            </div>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
