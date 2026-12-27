"use client";

import * as React from "react";
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Building2,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  HardDrive,
  History,
  PauseCircle,
  Plus,
  RefreshCw,
  Search,
  Users,
  Warehouse,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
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
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { AdminTabBar, type AdminTabOption } from "@/features/admin/admin-tab-bar";
import { useAdmin } from "@/features/admin/admin-context";
import type { AdminBranch } from "@/types/admin";
import type { Locale } from "@/types/domain";

const POS_SYSTEM_OPTIONS = [
  "لم يُحدد مزوّد بعد",
  "نظام POS خارجي (قابل للتهيئة)",
  "واجهة API قيد الاختبار",
  "استيراد ملفات فقط (Excel/CSV)",
  "مخزن مركزي (بدون POS)",
] as const;

type BranchesSubTab =
  | "directory"
  | "warehouse"
  | "pos"
  | "performance"
  | "alerts"
  | "audit";

type BranchDetailTab =
  | "overview"
  | "details"
  | "users"
  | "inventory"
  | "orders"
  | "pos"
  | "activity";

interface BranchAlertItem {
  id: string;
  branchName: string;
  branchCode: string;
  title: string;
  detail: string;
  severity: "destructive" | "warning" | "info";
  timeAgo: string;
  resolved: boolean;
}

const INITIAL_BRANCH_ALERTS: BranchAlertItem[] = [
  {
    id: "BA-01",
    branchName: "فرع حي الأربعين",
    branchCode: "BR-SUZ-02",
    title: "تعثر مزامنة نظام نقاط البيع (مهلة اتصال API)",
    detail: "فشلت آخر محاولة مزامنة تلقائية قبل 25 دقيقة — 8 سجلات مبيعات معلقة.",
    severity: "destructive",
    timeAgo: "منذ 25 دقيقة",
    resolved: false,
  },
  {
    id: "BA-02",
    branchName: "فرع مدينة فيصل",
    branchCode: "BR-SUZ-03",
    title: "نقص حاد في مخزون 5 أصناف أساسية",
    detail: "أوجمنتين 1 جم وبخاخ فنتولين أقل من الحد الأدنى التشغيلي.",
    severity: "warning",
    timeAgo: "منذ ساعة",
    resolved: false,
  },
  {
    id: "BA-03",
    branchName: "فرع بورتوفيق",
    branchCode: "BR-SUZ-04",
    title: "فرع غير نشط بدون مدير معيّن وتكامل POS غير مهيأ",
    detail: "الفرع متوقف مؤقتًا عن استقبال طلبات الموقع حتى استكمال التهيئة.",
    severity: "warning",
    timeAgo: "منذ 3 ساعات",
    resolved: false,
  },
  {
    id: "BA-04",
    branchName: "فرع شارع الجيش",
    branchCode: "BR-SUZ-01",
    title: "تحويل مخزون وارد من المخزن المركزي بانتظار تأكيد الاستلام",
    detail: "مرجع التحويل TRF-9042 — 140 وحدة قادمة من مخزن عتاقة.",
    severity: "info",
    timeAgo: "منذ 4 ساعات",
    resolved: false,
  },
];

export function AdminBranchesManagementView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const {
    branches,
    users,
    inventory,
    orders,
    transfers,
    auditLog,
    addBranch,
    updateBranch,
    triggerPosSync,
    refreshData,
  } = useAdmin();

  const [activeTab, setActiveTab] = React.useState<BranchesSubTab>("directory");
  const [search, setSearch] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [posFilter, setPosFilter] = React.useState("all");
  const [selectedIds, setSelectedIds] = React.useState<string[]>(["BR-SUZ-01"]);

  // Add / Edit Branch Modals
  const [addOpen, setAddOpen] = React.useState(false);
  const [editingBranch, setEditingBranch] = React.useState<AdminBranch | null>(
    null
  );
  const [bName, setBName] = React.useState("");
  const [bCode, setBCode] = React.useState("BR-SUZ-05");
  const [bAddress, setBAddress] = React.useState("");
  const [bPhone, setBPhone] = React.useState("0623380000");
  const [bManager, setBManager] = React.useState("");
  const [bType, setBType] = React.useState<AdminBranch["type"]>("branch");
  const [bPosSystem, setBPosSystem] = React.useState<string>(POS_SYSTEM_OPTIONS[0]);

  const handleSaveBranch = () => {
    if (!bName.trim() || !bCode.trim() || !bAddress.trim() || !bPhone.trim()) {
      toast.error(
        isAr
          ? "اسم الفرع والكود والعنوان والهاتف مطلوبين"
          : "Name, code, address and phone are required"
      );
      return;
    }
    if (branches.some((b) => b.id !== editingBranch?.id && b.code === bCode.trim())) {
      toast.error(isAr ? "كود الفرع مستخدم بالفعل" : "Branch code already in use");
      return;
    }
    const details = {
      name: bName.trim(),
      code: bCode.trim(),
      type: bType,
      address: bAddress.trim(),
      phone: bPhone.trim(),
      manager: bManager.trim() || "غير معيّن",
      posSystem: bPosSystem,
    };
    if (editingBranch) {
      updateBranch(editingBranch.id, details);
      setEditingBranch(null);
      toast.success(isAr ? "تم تحديث بيانات الفرع بنجاح" : "Branch updated");
    } else {
      addBranch({
        ...details,
        status: "active",
        posStatus: "configuring",
        lastSyncAt: "—",
        webSales: 0,
        posSales: 0,
        posTransactions: 0,
        webOrders: 0,
        growthPct: 0,
        failedRecords: 0,
      });
      toast.success(isAr ? "تمت إضافة الفرع بنجاح" : "Branch created");
    }
    setAddOpen(false);
  };

  // 7-Tab Branch Details Modal (Figma 28:39839..28:41889)
  const [detailBranch, setDetailBranch] = React.useState<AdminBranch | null>(
    null
  );
  const [detailTab, setDetailTab] = React.useState<BranchDetailTab>("overview");

  // Branch Alerts state
  const [branchAlerts, setBranchAlerts] = React.useState<BranchAlertItem[]>(
    INITIAL_BRANCH_ALERTS
  );

  const unresolvedAlerts = branchAlerts.filter((a) => !a.resolved).length;

  const tabs: AdminTabOption<BranchesSubTab>[] = [
    {
      id: "directory",
      label: isAr ? "دليل الفروع" : "Branches Directory",
      icon: Building2,
    },
    {
      id: "warehouse",
      label: isAr ? "المخزن المركزي" : "Central Warehouse",
      icon: Warehouse,
    },
    {
      id: "pos",
      label: isAr ? "تكامل POS للفروع" : "Branch POS Status",
      icon: HardDrive,
    },
    {
      id: "performance",
      label: isAr ? "الأداء والمقارنة" : "Performance & Comparison",
      icon: BarChart3,
    },
    {
      id: "alerts",
      label: isAr ? "تنبيهات الفروع" : "Branch Alerts",
      icon: Bell,
      badge: unresolvedAlerts,
      badgeVariant: "warning",
    },
    {
      id: "audit",
      label: isAr ? "سجل التدقيق" : "Audit Log",
      icon: History,
    },
  ];

  const detailTabs: AdminTabOption<BranchDetailTab>[] = [
    { id: "overview", label: isAr ? "نظرة عامة" : "Overview" },
    { id: "details", label: isAr ? "بيانات الفرع" : "Branch Details" },
    { id: "users", label: isAr ? "المستخدمون والصلاحيات" : "Users & Roles" },
    { id: "inventory", label: isAr ? "ملخص المخزون" : "Inventory" },
    { id: "orders", label: isAr ? "ملخص الطلبات" : "Orders" },
    { id: "pos", label: isAr ? "تكامل POS" : "POS Status" },
    { id: "activity", label: isAr ? "سجل النشاط" : "Activity Log" },
  ];

  const filteredBranches = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return branches.filter((b) => {
      if (typeFilter !== "all" && b.type !== typeFilter) return false;
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (posFilter !== "all" && b.posStatus !== posFilter) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.code.toLowerCase().includes(q) ||
        b.address.toLowerCase().includes(q) ||
        b.manager.toLowerCase().includes(q)
      );
    });
  }, [branches, search, typeFilter, statusFilter, posFilter]);

  const warehouse = branches.find((b) => b.type === "warehouse");
  const retailBranches = branches.filter((b) => b.type === "branch");

  const performanceChartConfig: ChartConfig = {
    webSales: {
      label: isAr ? "مبيعات الموقع" : "Web Sales",
      color: "var(--chart-1)",
    },
    posSales: {
      label: isAr ? "مبيعات POS" : "POS Sales",
      color: "var(--chart-2)",
    },
  };

  const openEditBranch = (branch: AdminBranch) => {
    setEditingBranch(branch);
    setBName(branch.name);
    setBCode(branch.code);
    setBAddress(branch.address);
    setBPhone(branch.phone);
    setBType(branch.type);
    setBPosSystem(branch.posSystem);
    setBManager(branch.manager);
  };

  const toggleSelect = (code: string) => {
    setSelectedIds((prev) =>
      prev.includes(code) ? prev.filter((x) => x !== code) : [...prev, code]
    );
  };

  return (
    <div className="mx-auto flex max-w-350 flex-col gap-5">
      {/* Header matching dash_branches.png */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>{isAr ? "الرئيسية" : "Home"}</span>
            <span>›</span>
            <span className="font-semibold text-primary">
              {isAr ? "إدارة الفروع" : "Branches Management"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl leading-8 font-bold text-primary">
              {isAr ? "إدارة الفروع" : "Branches Management"}
            </h1>
            <Badge variant="info">
              {isAr ? "بيانات توضيحية للعرض" : "Demo Data"}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {isAr
              ? "وحدة الإدارة المركزية للفروع والمخزن المركزي، ومتابعة الجاهزية التشغيلية والربط مع المخزون والطلبات ونقاط البيع الخارجية."
              : "Central management for Suez branches, central warehouse, operational readiness, and POS."}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 bg-card px-4"
            onClick={() => {
              refreshData();
              toast.success(
                isAr ? "تم تحديث بيانات الفروع" : "Branches refreshed"
              );
            }}
          >
            <RefreshCw className="size-4" />
            <span>{isAr ? "تحديث" : "Refresh"}</span>
          </Button>
          <Button
            type="button"
            variant="default"
            size="sm"
            className="h-9 gap-1.5 px-4 font-semibold"
            onClick={() => {
              setBName("");
              setBCode(`BR-SUZ-0${branches.length}`);
              setBAddress("");
              setBPhone("");
              setBType("branch");
              setBPosSystem(POS_SYSTEM_OPTIONS[0]);
              setBManager("");
              setAddOpen(true);
            }}
          >
            <Plus className="size-4" />
            <span>{isAr ? "إضافة فرع جديد" : "Add New Branch"}</span>
          </Button>
        </div>
      </div>

      {/* Figma 6-Tab Underline Bar */}
      <AdminTabBar tabs={tabs} value={activeTab} onChange={setActiveTab} />

      {/* 5 KPI Cards matching dash_branches.png */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[
          {
            label: isAr ? "إجمالي الفروع والمواقع" : "Total Locations",
            val: branches.length,
            sub: isAr ? "4 فروع + 1 مخزن مركزي" : "4 branches + 1 warehouse",
            icon: Building2,
            cls: "text-primary",
          },
          {
            label: isAr ? "الفروع النشطة" : "Active",
            val: branches.filter((b) => b.status === "active").length,
            sub: isAr ? "تعمل وتستقبل الطلبات" : "Accepting orders",
            icon: CheckCircle2,
            cls: "text-success",
          },
          {
            label: isAr ? "الفروع غير النشطة" : "Inactive",
            val: branches.filter((b) => b.status === "inactive").length,
            sub: isAr ? "فرع بورتوفيق (معلق)" : "Port Tawfik (paused)",
            icon: PauseCircle,
            cls: "text-muted-foreground",
          },
          {
            label: isAr ? "المخزن المركزي" : "Central Warehouse",
            val: 1,
            sub: isAr ? "عتاقة — السويس (نشط)" : "Ataqa — Suez (active)",
            icon: Warehouse,
            cls: "text-info",
          },
          {
            label: isAr ? "الفروع التي تحتاج متابعة" : "Needs Attention",
            val: unresolvedAlerts,
            sub: isAr ? "نواقص مخزون / تأخر POS" : "Low stock / POS lag",
            icon: AlertTriangle,
            cls: "text-warning",
          },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <Card
              key={k.label}
              className="gap-1 rounded-xl border border-border bg-card p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-muted-foreground">
                  {k.label}
                </span>
                <Icon className={`size-4 ${k.cls}`} />
              </div>
              <span className={`font-mono text-2xl font-bold ${k.cls}`}>
                {k.val}
              </span>
              <span className="text-[11px] text-subtle-foreground">{k.sub}</span>
            </Card>
          );
        })}
      </div>

      {/* TAB 1: BRANCHES DIRECTORY */}
      {activeTab === "directory" ? (
        <>
          <Card className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-60 flex-1">
                <Search className="pointer-events-none absolute top-1/2 inset-s-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    isAr
                      ? "ابحث باسم الفرع، الكود، العنوان، أو المدير..."
                      : "Search branch, code, address, or manager..."
                  }
                  className="ps-9"
                />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-36 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{isAr ? "النوع: الكل" : "Type: All"}</SelectItem>
                  <SelectItem value="branch">{isAr ? "فرع" : "Branch"}</SelectItem>
                  <SelectItem value="warehouse">
                    {isAr ? "مخزن مركزي" : "Warehouse"}
                  </SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-36 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{isAr ? "الحالة: الكل" : "Status: All"}</SelectItem>
                  <SelectItem value="active">{isAr ? "نشط" : "Active"}</SelectItem>
                  <SelectItem value="inactive">
                    {isAr ? "غير نشط" : "Inactive"}
                  </SelectItem>
                </SelectContent>
              </Select>
              <Select value={posFilter} onValueChange={setPosFilter}>
                <SelectTrigger className="w-40 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{isAr ? "POS: الكل" : "POS: All"}</SelectItem>
                  <SelectItem value="connected">{isAr ? "متصل" : "Connected"}</SelectItem>
                  <SelectItem value="sync_failed">
                    {isAr ? "فشل مزامنة" : "Sync Failed"}
                  </SelectItem>
                  <SelectItem value="manual_only">
                    {isAr ? "استيراد يدوي" : "Manual Only"}
                  </SelectItem>
                  <SelectItem value="unconfigured">
                    {isAr ? "غير مهيأ" : "Unconfigured"}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {selectedIds.length > 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-info-border bg-info-soft px-3.5 py-2 text-xs">
                <span className="font-semibold text-primary">
                  {isAr
                    ? `تم تحديد ${selectedIds.length} فرع (${selectedIds.join("، ")})`
                    : `${selectedIds.length} branch(es) selected`}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    className="gap-1 bg-card"
                    onClick={() =>
                      toast.success(
                        isAr
                          ? "تم تصدير بيانات الفروع المحددة"
                          : "Selected branches exported"
                      )
                    }
                  >
                    <Download className="size-3.5" />
                    <span>{isAr ? "تصدير بيانات المحدد" : "Export Selected"}</span>
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    variant="ghost"
                    onClick={() => setSelectedIds([])}
                  >
                    {isAr ? "إلغاء التحديد" : "Clear"}
                  </Button>
                </div>
              </div>
            ) : null}
          </Card>

          <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10" />
                    <TableHead>{isAr ? "اسم الفرع" : "Branch Name"}</TableHead>
                    <TableHead>{isAr ? "الكود" : "Code"}</TableHead>
                    <TableHead>{isAr ? "النوع" : "Type"}</TableHead>
                    <TableHead>{isAr ? "العنوان" : "Address"}</TableHead>
                    <TableHead>{isAr ? "رقم التواصل" : "Phone"}</TableHead>
                    <TableHead>{isAr ? "المدير المعيّن" : "Manager"}</TableHead>
                    <TableHead>{isAr ? "الحالة التشغيلية" : "Status"}</TableHead>
                    <TableHead>{isAr ? "إجراءات" : "Actions"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBranches.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell>
                        <Checkbox
                          checked={selectedIds.includes(b.code)}
                          onCheckedChange={() => toggleSelect(b.code)}
                          aria-label={b.name}
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          type="button"
                          variant="link"
                          size="xs"
                          className="h-auto p-0 font-bold text-primary"
                          onClick={() => {
                            setDetailBranch(b);
                            setDetailTab("overview");
                          }}
                        >
                          {b.name}
                        </Button>
                      </TableCell>
                      <TableCell className="font-mono text-xs">{b.code}</TableCell>
                      <TableCell>
                        <Badge
                          variant={b.type === "warehouse" ? "info" : "secondary"}
                        >
                          {b.type === "warehouse"
                            ? isAr
                              ? "مخزن مركزي"
                              : "Warehouse"
                            : isAr
                              ? "فرع"
                              : "Branch"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs">{b.address}</TableCell>
                      <TableCell className="font-mono text-xs">{b.phone}</TableCell>
                      <TableCell className="text-xs font-medium">
                        {b.manager}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={
                              b.status === "active" ? "success" : "outline"
                            }
                          >
                            {b.status === "active"
                              ? isAr
                                ? "نشط"
                                : "Active"
                              : isAr
                                ? "غير نشط"
                                : "Inactive"}
                          </Badge>
                          <Switch
                            checked={b.status === "active"}
                            onCheckedChange={(checked) => {
                              updateBranch(b.id, {
                                status: checked ? "active" : "inactive",
                              });
                              toast.success(
                                isAr
                                  ? "تم تحديث الحالة التشغيلية للفرع"
                                  : "Branch status updated"
                              );
                            }}
                          />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            onClick={() => {
                              setDetailBranch(b);
                              setDetailTab("overview");
                            }}
                          >
                            <Eye className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            size="xs"
                            variant="ghost"
                            onClick={() => openEditBranch(b)}
                          >
                            <Edit3 className="size-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </>
      ) : null}

      {/* TAB 2: CENTRAL WAREHOUSE */}
      {activeTab === "warehouse" && warehouse ? (
        <div className="flex flex-col gap-4">
          <Card className="gap-4 rounded-xl border border-border bg-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-primary">
                  {warehouse.name}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {warehouse.code} • {warehouse.address} • {warehouse.manager}
                </p>
              </div>
              <Badge variant="success">
                {isAr ? "تشغيل مركزي 24/7" : "Central Hub Active"}
              </Badge>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div className="rounded-xl border border-border bg-background p-4">
                <span className="text-xs text-muted-foreground">
                  {isAr ? "إجمالي الوحدات المخزنة" : "Stored Units"}
                </span>
                <p className="mt-1 font-mono text-2xl font-bold text-primary">
                  9,420
                </p>
              </div>
              <div className="rounded-xl border border-border bg-background p-4">
                <span className="text-xs text-muted-foreground">
                  {isAr ? "تحويلات صادرة للفروع اليوم" : "Outbound Transfers"}
                </span>
                <p className="mt-1 font-mono text-2xl font-bold text-info">
                  {transfers.length}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-background p-4">
                <span className="text-xs text-muted-foreground">
                  {isAr ? "نطاق التغذية" : "Supply Scope"}
                </span>
                <p className="mt-1 text-sm font-bold text-primary">
                  {isAr ? "جميع فروع السويس (4 فروع)" : "All 4 Suez Branches"}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-background p-4">
                <span className="text-xs text-muted-foreground">
                  {isAr ? "سياسة نقاط البيع" : "POS Policy"}
                </span>
                <p className="mt-1 text-xs font-semibold text-muted-foreground">
                  {isAr
                    ? "مستثنى من POS (تخزين وتوريد داخلي فقط)"
                    : "Excluded from POS"}
                </p>
              </div>
            </div>
          </Card>

          <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
            <div className="border-b border-border px-5 py-3.5">
              <h3 className="text-sm font-bold text-primary">
                {isAr
                  ? "أحدث التحويلات الصادرة من المخزن المركزي"
                  : "Recent Central Warehouse Transfers"}
              </h3>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "المرجع" : "Ref"}</TableHead>
                  <TableHead>{isAr ? "إلى الفرع" : "Destination"}</TableHead>
                  <TableHead>{isAr ? "الأصناف / الوحدات" : "Items / Units"}</TableHead>
                  <TableHead>{isAr ? "بواسطة" : "Requested By"}</TableHead>
                  <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transfers.map((tr) => (
                  <TableRow key={tr.id}>
                    <TableCell className="font-mono text-xs font-bold text-primary">
                      {tr.reference}
                    </TableCell>
                    <TableCell className="text-xs font-medium">
                      {tr.toLocation}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {tr.itemsCount} / {tr.totalUnits}
                    </TableCell>
                    <TableCell className="text-xs">{tr.requestedBy}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          tr.status === "received"
                            ? "success"
                            : tr.status === "in_transit"
                              ? "info"
                              : "warning"
                        }
                      >
                        {tr.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      ) : null}

      {/* TAB 3: BRANCH POS STATUS */}
      {activeTab === "pos" ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "الفرع" : "Branch"}</TableHead>
                  <TableHead>{isAr ? "النظام المتصل" : "POS System"}</TableHead>
                  <TableHead>{isAr ? "آخر مزامنة" : "Last Sync"}</TableHead>
                  <TableHead>{isAr ? "سجلات فاشلة" : "Failed"}</TableHead>
                  <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                  <TableHead>{isAr ? "إجراء" : "Action"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {retailBranches.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="font-bold text-primary">
                      {b.name}
                    </TableCell>
                    <TableCell className="text-xs">{b.posSystem}</TableCell>
                    <TableCell className="font-mono text-xs">
                      {b.lastSyncAt}
                    </TableCell>
                    <TableCell className="font-mono text-xs font-bold text-destructive">
                      {b.failedRecords}
                    </TableCell>
                    <TableCell>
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
                    </TableCell>
                    <TableCell>
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        className="gap-1"
                        onClick={() => {
                          triggerPosSync(b.id);
                          toast.success(
                            isAr
                              ? `تم تشغيل المزامنة لـ ${b.name}`
                              : `POS sync triggered for ${b.name}`
                          );
                        }}
                      >
                        <RefreshCw className="size-3.5" />
                        <span>{isAr ? "مزامنة" : "Sync"}</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      ) : null}

      {/* TAB 4: PERFORMANCE & COMPARISON */}
      {activeTab === "performance" ? (
        <div className="flex flex-col gap-4">
          <Card className="gap-3 rounded-xl border border-border bg-card p-5">
            <h2 className="text-sm font-bold text-primary">
              {isAr
                ? "مقارنة مبيعات الموقع مقابل نقاط البيع (POS) لكل فرع بالسويس"
                : "Website vs POS Sales by Suez Branch"}
            </h2>
            <ChartContainer
              config={performanceChartConfig}
              className="h-64 w-full"
            >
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
                  dataKey="webSales"
                  fill="var(--color-webSales)"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="posSales"
                  fill="var(--color-posSales)"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ChartContainer>
          </Card>

          <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "الفرع" : "Branch"}</TableHead>
                  <TableHead>{isAr ? "مبيعات الموقع" : "Web Sales"}</TableHead>
                  <TableHead>{isAr ? "مبيعات POS" : "POS Sales"}</TableHead>
                  <TableHead>{isAr ? "الإجمالي" : "Total"}</TableHead>
                  <TableHead>{isAr ? "النمو" : "Growth"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {retailBranches.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="font-bold text-primary">
                      {b.name}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {b.webSales.toLocaleString()} EGP
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {b.posSales.toLocaleString()} EGP
                    </TableCell>
                    <TableCell className="font-mono text-xs font-bold text-primary">
                      {(b.webSales + b.posSales).toLocaleString()} EGP
                    </TableCell>
                    <TableCell>
                      <Badge variant="success">+{b.growthPct}%</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      ) : null}

      {/* TAB 5: BRANCH ALERTS & NOTIFICATIONS (Figma 28:43064) */}
      {activeTab === "alerts" ? (
        <div className="flex flex-col gap-3">
          {branchAlerts.map((alert) => (
            <Card
              key={alert.id}
              className={`flex flex-col justify-between gap-3 rounded-xl border p-4 sm:flex-row sm:items-center ${
                alert.resolved
                  ? "border-border bg-secondary/40 opacity-70"
                  : alert.severity === "destructive"
                    ? "border-destructive-border bg-destructive-soft/50"
                    : alert.severity === "warning"
                      ? "border-warning-border bg-warning-soft/50"
                      : "border-info-border bg-info-soft/50"
              }`}
            >
              <div className="flex items-start gap-3">
                <Bell className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="font-mono text-[10px]">
                      {alert.branchCode}
                    </Badge>
                    <span className="text-xs font-bold text-primary">
                      {alert.branchName}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      • {alert.timeAgo}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-primary">
                    {alert.title}
                  </p>
                  <p className="text-xs text-muted-foreground">{alert.detail}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {alert.resolved ? (
                  <Badge variant="success">
                    {isAr ? "تمت المعالجة" : "Resolved"}
                  </Badge>
                ) : (
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    className="gap-1 bg-card"
                    onClick={() => {
                      setBranchAlerts((prev) =>
                        prev.map((a) =>
                          a.id === alert.id ? { ...a, resolved: true } : a
                        )
                      );
                      toast.success(
                        isAr ? "تم تأكيد معالجة التنبيه" : "Alert acknowledged"
                      );
                    }}
                  >
                    <CheckCircle2 className="size-3.5 text-success" />
                    <span>{isAr ? "تأكيد المعالجة" : "Acknowledge"}</span>
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : null}

      {/* TAB 6: BRANCH AUDIT LOG (Figma 28:43317) */}
      {activeTab === "audit" ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <div className="border-b border-border px-5 py-3.5">
            <h2 className="text-sm font-bold text-primary">
              {isAr
                ? "سجل تدقيق عمليات الفروع والمخزن المركزي"
                : "Branch & Warehouse Audit Log"}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "الوقت" : "Timestamp"}</TableHead>
                  <TableHead>{isAr ? "المنفّذ" : "Actor"}</TableHead>
                  <TableHead>{isAr ? "الفرع / الموقع" : "Branch"}</TableHead>
                  <TableHead>{isAr ? "الإجراء" : "Action"}</TableHead>
                  <TableHead>{isAr ? "العنصر" : "Target"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {auditLog.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {log.timestamp}
                    </TableCell>
                    <TableCell className="text-xs font-bold text-primary">
                      {log.actor}
                    </TableCell>
                    <TableCell className="text-xs">{log.branch}</TableCell>
                    <TableCell className="text-xs">{log.action}</TableCell>
                    <TableCell className="font-mono text-xs text-info">
                      {log.target}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      ) : null}

      {/* 7-TAB BRANCH DETAILS MODAL (Figma 28:39839..28:41889) */}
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
                <div className="flex flex-wrap items-center justify-between gap-2 pe-6">
                  <div>
                    <DialogTitle className="text-lg font-bold text-primary">
                      {detailBranch.name}
                    </DialogTitle>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {detailBranch.code} • {detailBranch.address}
                    </p>
                  </div>
                  <Badge
                    variant={
                      detailBranch.status === "active" ? "success" : "outline"
                    }
                  >
                    {detailBranch.status === "active"
                      ? isAr
                        ? "نشط"
                        : "Active"
                      : isAr
                        ? "غير نشط"
                        : "Inactive"}
                  </Badge>
                </div>
              </DialogHeader>

              <AdminTabBar
                tabs={detailTabs}
                value={detailTab}
                onChange={setDetailTab}
              />

              <div className="max-h-96 overflow-y-auto py-2">
                {detailTab === "overview" ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <Card className="gap-1 p-3">
                      <span className="text-[11px] text-muted-foreground">
                        {isAr ? "مبيعات الموقع" : "Web Sales"}
                      </span>
                      <span className="font-mono text-lg font-bold text-primary">
                        {detailBranch.webSales.toLocaleString()} EGP
                      </span>
                    </Card>
                    <Card className="gap-1 p-3">
                      <span className="text-[11px] text-muted-foreground">
                        {isAr ? "مبيعات POS" : "POS Sales"}
                      </span>
                      <span className="font-mono text-lg font-bold text-info">
                        {detailBranch.posSales.toLocaleString()} EGP
                      </span>
                    </Card>
                    <Card className="gap-1 p-3">
                      <span className="text-[11px] text-muted-foreground">
                        {isAr ? "طلبات الموقع" : "Web Orders"}
                      </span>
                      <span className="font-mono text-lg font-bold text-primary">
                        {detailBranch.webOrders}
                      </span>
                    </Card>
                    <Card className="gap-1 p-3">
                      <span className="text-[11px] text-muted-foreground">
                        {isAr ? "المدير المعيّن" : "Manager"}
                      </span>
                      <span className="text-xs font-bold text-primary">
                        {detailBranch.manager}
                      </span>
                    </Card>
                  </div>
                ) : null}

                {detailTab === "details" ? (
                  <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                    <div className="rounded-lg border border-border p-3">
                      <span className="text-muted-foreground">
                        {isAr ? "العنوان" : "Address"}
                      </span>
                      <p className="mt-1 font-bold text-primary">
                        {detailBranch.address}
                      </p>
                    </div>
                    <div className="rounded-lg border border-border p-3">
                      <span className="text-muted-foreground">
                        {isAr ? "رقم الهاتف" : "Phone"}
                      </span>
                      <p className="mt-1 font-mono font-bold text-primary">
                        {detailBranch.phone}
                      </p>
                    </div>
                    <div className="rounded-lg border border-border p-3">
                      <span className="text-muted-foreground">
                        {isAr ? "كود الموقع" : "Code"}
                      </span>
                      <p className="mt-1 font-mono font-bold text-primary">
                        {detailBranch.code}
                      </p>
                    </div>
                    <div className="rounded-lg border border-border p-3">
                      <span className="text-muted-foreground">
                        {isAr ? "النوع" : "Type"}
                      </span>
                      <p className="mt-1 font-bold text-primary">
                        {detailBranch.type === "warehouse"
                          ? isAr
                            ? "مخزن مركزي"
                            : "Central Warehouse"
                          : isAr
                            ? "فرع بيع وتجهيز"
                            : "Retail Branch"}
                      </p>
                    </div>
                  </div>
                ) : null}

                {detailTab === "users" ? (
                  <div className="flex flex-col gap-2">
                    {users.slice(0, 4).map((u) => (
                      <Card
                        key={u.id}
                        className="flex flex-row items-center justify-between p-3 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <Users className="size-4 text-info" />
                          <div>
                            <p className="font-bold text-primary">{u.name}</p>
                            <p className="text-[11px] text-muted-foreground">
                              {u.email}
                            </p>
                          </div>
                        </div>
                        <Badge variant="secondary">{u.role}</Badge>
                      </Card>
                    ))}
                  </div>
                ) : null}

                {detailTab === "inventory" ? (
                  <div className="flex flex-col gap-2">
                    {inventory
                      .filter((r) => r.locationName === detailBranch.name)
                      .slice(0, 5)
                      .map((r) => (
                        <Card
                          key={r.id}
                          className="flex flex-row items-center justify-between p-3 text-xs"
                        >
                          <div>
                            <p className="font-bold text-primary">
                              {r.productName}
                            </p>
                            <p className="font-mono text-[11px] text-muted-foreground">
                              {r.barcode}
                            </p>
                          </div>
                          <Badge
                            variant={
                              r.status === "in_stock"
                                ? "success"
                                : r.status === "low_stock"
                                  ? "warning"
                                  : "destructive"
                            }
                          >
                            {r.availableQty} {isAr ? "متاح" : "avail"}
                          </Badge>
                        </Card>
                      ))}
                  </div>
                ) : null}

                {detailTab === "orders" ? (
                  <div className="flex flex-col gap-2">
                    {orders
                      .filter((o) => o.branchName === detailBranch.name)
                      .slice(0, 5)
                      .map((o) => (
                        <Card
                          key={o.id}
                          className="flex flex-row items-center justify-between p-3 text-xs"
                        >
                          <div>
                            <p className="font-mono font-bold text-primary">
                              #{o.orderNumber} — {o.customerName}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              {o.createdAt}
                            </p>
                          </div>
                          <span className="font-mono font-bold text-primary">
                            {o.total.toLocaleString()} EGP
                          </span>
                        </Card>
                      ))}
                  </div>
                ) : null}

                {detailTab === "pos" ? (
                  <div className="flex flex-col gap-3 text-xs">
                    <div className="rounded-lg border border-border p-3.5">
                      <p className="font-bold text-primary">
                        {detailBranch.posSystem}
                      </p>
                      <p className="mt-1 text-muted-foreground">
                        {isAr ? "آخر مزامنة:" : "Last sync:"}{" "}
                        <span className="font-mono">
                          {detailBranch.lastSyncAt}
                        </span>
                      </p>
                      <p className="mt-1 text-destructive">
                        {isAr ? "سجلات فاشلة:" : "Failed records:"}{" "}
                        {detailBranch.failedRecords}
                      </p>
                    </div>
                  </div>
                ) : null}

                {detailTab === "activity" ? (
                  <div className="flex flex-col gap-2 text-xs">
                    {auditLog.slice(0, 4).map((l) => (
                      <div
                        key={l.id}
                        className="flex justify-between rounded-lg border border-border px-3 py-2"
                      >
                        <span className="font-medium text-primary">
                          {l.action} ({l.actor})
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
                  onClick={() => {
                    const target = detailBranch;
                    setDetailBranch(null);
                    openEditBranch(target);
                  }}
                >
                  {isAr ? "تعديل بيانات الفرع" : "Edit Branch"}
                </Button>
                <Button onClick={() => setDetailBranch(null)}>
                  {isAr ? "إغلاق" : "Close"}
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Add / Edit Branch Dialog (Figma 28:39223 & 28:39531) */}
      <Dialog
        open={addOpen || Boolean(editingBranch)}
        onOpenChange={(open) => {
          if (!open) {
            setAddOpen(false);
            setEditingBranch(null);
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingBranch
                ? isAr
                  ? `تعديل بيانات ${editingBranch.name}`
                  : `Edit ${editingBranch.name}`
                : isAr
                  ? "إضافة فرع جديد (السويس)"
                  : "Add New Suez Branch"}
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3 py-2">
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "اسم الفرع" : "Branch Name"}</Label>
              <Input
                value={bName}
                onChange={(e) => setBName(e.target.value)}
                placeholder="فرع حي السلام"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>{isAr ? "كود الفرع" : "Code"}</Label>
                <Input
                  dir="ltr"
                  value={bCode}
                  onChange={(e) => setBCode(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>{isAr ? "رقم الهاتف" : "Phone"}</Label>
                <Input
                  dir="ltr"
                  value={bPhone}
                  onChange={(e) => setBPhone(e.target.value)}
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "العنوان التفصيلي" : "Address"}</Label>
              <Input
                value={bAddress}
                onChange={(e) => setBAddress(e.target.value)}
                placeholder="حي السلام 1، السويس"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "مدير الفرع" : "Branch Manager"}</Label>
              <Input
                value={bManager}
                onChange={(e) => setBManager(e.target.value)}
                placeholder="د. يوسف محمد"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "نوع الموقع" : "Location Type"}</Label>
              <Select value={bType} onValueChange={(v) => setBType(v as AdminBranch["type"])}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="branch">{isAr ? "فرع بيع" : "Retail Branch"}</SelectItem>
                  <SelectItem value="warehouse">{isAr ? "مخزن" : "Warehouse"}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "نظام نقاط البيع (POS)" : "POS System"}</Label>
              <Select value={bPosSystem} onValueChange={setBPosSystem}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from(new Set([...POS_SYSTEM_OPTIONS, bPosSystem])).map((name) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setAddOpen(false);
                setEditingBranch(null);
              }}
            >
              {isAr ? "إلغاء" : "Cancel"}
            </Button>
            <Button onClick={handleSaveBranch}>
              {isAr ? "حفظ التغييرات" : "Save Branch"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
