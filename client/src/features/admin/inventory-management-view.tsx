"use client";

import * as React from "react";
import {
  ArrowLeftRight,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Download,
  History,
  LayoutGrid,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Truck,
  Warehouse,
} from "lucide-react";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AdminTabBar, type AdminTabOption } from "@/features/admin/admin-tab-bar";
import { useAdmin } from "@/features/admin/admin-context";
import type {
  AdminInventoryRecord,
  AdminStockStatus,
  AdminTransferStatus,
} from "@/types/admin";
import type { Locale } from "@/types/domain";

type InventorySubTab =
  | "overview"
  | "stock"
  | "transfers"
  | "adjustments"
  | "counts"
  | "batches"
  | "ledger"
  | "reports";

interface StockCountSession {
  id: string;
  code: string;
  location: string;
  scope: string;
  countedItems: number;
  totalItems: number;
  varianceUnits: number;
  assignee: string;
  status: "in_progress" | "pending_review" | "approved";
  date: string;
}

const INITIAL_COUNTS: StockCountSession[] = [
  {
    id: "cnt-1",
    code: "CNT-2026-084",
    location: "فرع حي الأربعين",
    scope: "الأدوية الوصفية (Rx)",
    countedItems: 148,
    totalItems: 160,
    varianceUnits: -3,
    assignee: "أ. كريم حسن",
    status: "in_progress",
    date: "2026-12-27",
  },
  {
    id: "cnt-2",
    code: "CNT-2026-083",
    location: "فرع شارع الجيش",
    scope: "العناية بالبشرة والفيتامينات",
    countedItems: 220,
    totalItems: 220,
    varianceUnits: -1,
    assignee: "د. سارة المنشاوي",
    status: "pending_review",
    date: "2026-12-26",
  },
  {
    id: "cnt-3",
    code: "CNT-2026-081",
    location: "المخزن المركزي — السويس",
    scope: "جرد شهري شامل",
    countedItems: 1482,
    totalItems: 1482,
    varianceUnits: 0,
    assignee: "د. كريم عبد الله",
    status: "approved",
    date: "2026-12-20",
  },
];

const MOVEMENT_LEDGER = [
  { id: "mv-1", time: "2026-12-27 14:10", product: "بنادول إكسترا 500 مجم", location: "فرع شارع الجيش", type: "صرف طلب إلكتروني", ref: "#ORD-9415", delta: -2, balance: 48, actor: "النظام الآلي" },
  { id: "mv-2", time: "2026-12-27 13:05", product: "بخاخ فينتولين 100 مكجم", location: "المخزن المركزي", type: "تحويل صادر", ref: "TRF-2026-0412", delta: -20, balance: 240, actor: "أ. كريم حسن" },
  { id: "mv-3", time: "2026-12-27 11:40", product: "فيتامين د3 5000 وحدة", location: "فرع مدينة فيصل", type: "مبيعات POS مستوردة", ref: "IMP-2026-0913", delta: -6, balance: 92, actor: "تكامل POS" },
  { id: "mv-4", time: "2026-12-27 09:15", product: "غسول إيفاكلار 400 مل", location: "فرع بورتوفيق", type: "تسوية جرد", ref: "ADJ-2026-019", delta: +4, balance: 14, actor: "د. محمود عمران" },
];

export function AdminInventoryManagementView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const {
    inventory,
    transfers,
    branches,
    users,
    adjustStock,
    createTransfer,
    updateTransferStatus,
  } = useAdmin();

  const [activeTab, setActiveTab] = React.useState<InventorySubTab>("stock");
  const [search, setSearch] = React.useState("");
  const [locFilter, setLocFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [lowOnly, setLowOnly] = React.useState(false);

  const [counts, setCounts] = React.useState<StockCountSession[]>(INITIAL_COUNTS);
  const [detailsRec, setDetailsRec] = React.useState<AdminInventoryRecord | null>(null);

  // Adjustment modal
  const [adjTarget, setAdjTarget] = React.useState<AdminInventoryRecord | null>(null);
  const [adjDelta, setAdjDelta] = React.useState("10");
  const [adjReason, setAdjReason] = React.useState("جرد دوري وتسوية رصيد");

  // Transfer modal
  const [trOpen, setTrOpen] = React.useState(false);
  const [trFrom, setTrFrom] = React.useState("المخزن المركزي — السويس");
  const [trTo, setTrTo] = React.useState("فرع حي الأربعين");
  const [trUnits, setTrUnits] = React.useState("50");
  const [trNotes, setTrNotes] = React.useState("");
  const [trRecordId, setTrRecordId] = React.useState("");

  // New Stock Count modal
  const [countOpen, setCountOpen] = React.useState(false);
  const [countLoc, setCountLoc] = React.useState("فرع مدينة فيصل");
  const [countScope, setCountScope] = React.useState("جميع الأصناف النشطة");
  const [countAssignee, setCountAssignee] = React.useState("د. محمود عمران");

  const sourceId = branches.find((b) => b.name === trFrom)?.id;
  const sourceRecords = inventory.filter((r) => r.locationId === sourceId);
  const transferRecord = sourceRecords.find((r) => r.id === trRecordId);

  const handleCreateTransfer = () => {
    const units = Number(trUnits);
    if (trFrom === trTo) {
      toast.error(isAr ? "موقع الإرسال والاستلام لازم يكونوا مختلفين" : "Source and destination must differ");
      return;
    }
    if (!transferRecord) {
      toast.error(isAr ? "اختار الصنف المطلوب تحويله" : "Select the product to transfer");
      return;
    }
    if (!Number.isInteger(units) || units <= 0 || units > transferRecord.availableQty) {
      toast.error(
        isAr
          ? `الكمية لازم تكون من 1 إلى ${transferRecord.availableQty}`
          : `Units must be between 1 and ${transferRecord.availableQty}`
      );
      return;
    }
    createTransfer({
      fromLocation: trFrom,
      toLocation: trTo,
      productName: transferRecord.productName,
      itemsCount: 1,
      totalUnits: units,
      requestedBy: "د. محمود عمران",
      notes: trNotes,
    });
    setTrOpen(false);
    setTrRecordId("");
    setTrNotes("");
    setActiveTab("transfers");
    toast.success(isAr ? "تم إنشاء طلب التحويل" : "Transfer created");
  };

  const handleApplyAdjustment = () => {
    if (!adjTarget) return;
    const delta = Number(adjDelta);
    if (!Number.isInteger(delta) || delta === 0 || adjTarget.physicalQty + delta < 0) {
      toast.error(isAr ? "أدخل فرق صحيح لا يجعل الرصيد بالسالب" : "Enter a non-zero delta that keeps stock at or above zero");
      return;
    }
    if (!adjReason.trim()) {
      toast.error(isAr ? "سبب التسوية مطلوب" : "Adjustment reason is required");
      return;
    }
    adjustStock(adjTarget.id, delta, adjReason.trim());
    toast.success(isAr ? "تمت تسوية الرصيد وتسجيلها بالتدقيق" : "Balance adjusted");
    setAdjTarget(null);
  };

  const tabs: AdminTabOption<InventorySubTab>[] = [
    { id: "overview", label: isAr ? "نظرة عامة" : "Overview", icon: LayoutGrid },
    { id: "stock", label: isAr ? "مخزون الفروع والمركزي" : "Branch & Central Stock", icon: Warehouse },
    { id: "transfers", label: isAr ? "تحويلات المخزون" : "Stock Transfers", icon: ArrowLeftRight },
    { id: "adjustments", label: isAr ? "تسويات المخزون" : "Adjustments", icon: SlidersHorizontal },
    { id: "counts", label: isAr ? "جرد المخزون" : "Stock Counts", icon: ClipboardCheck },
    { id: "batches", label: isAr ? "التشغيلات والصلاحية" : "Batches & Expiry", icon: CalendarClock },
    { id: "ledger", label: isAr ? "سجل الحركات" : "Movement Ledger", icon: History },
    { id: "reports", label: isAr ? "التقارير" : "Reports", icon: BarChart3 },
  ];

  const filteredStock = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return inventory.filter((r) => {
      if (locFilter !== "all" && r.locationId !== locFilter) return false;
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (lowOnly && r.availableQty >= r.minThreshold) return false;
      if (!q) return true;
      return (
        r.productName.toLowerCase().includes(q) ||
        r.barcode.includes(q) ||
        r.batchNumber.toLowerCase().includes(q)
      );
    });
  }, [inventory, search, locFilter, statusFilter, lowOnly]);

  const stockBadge = (s: AdminStockStatus) => {
    if (s === "in_stock")
      return <Badge variant="success">{isAr ? "متوفر" : "In Stock"}</Badge>;
    if (s === "low_stock")
      return <Badge variant="warning">{isAr ? "منخفض المخزون" : "Low Stock"}</Badge>;
    if (s === "out_of_stock")
      return <Badge variant="destructive">{isAr ? "نفد المخزون" : "Out of Stock"}</Badge>;
    return <Badge variant="info">{isAr ? "قيد التحويل" : "In Transfer"}</Badge>;
  };

  const transferBadge = (s: AdminTransferStatus) => {
    if (s === "pending_approval")
      return <Badge variant="warning">{isAr ? "بانتظار الموافقة" : "Pending Approval"}</Badge>;
    if (s === "approved")
      return <Badge variant="info">{isAr ? "تمت الموافقة" : "Approved"}</Badge>;
    if (s === "in_transit")
      return <Badge variant="accent">{isAr ? "قيد النقل" : "In Transit"}</Badge>;
    if (s === "received")
      return <Badge variant="success">{isAr ? "تم الاستلام" : "Received"}</Badge>;
    return <Badge variant="destructive">{isAr ? "مرفوض" : "Rejected"}</Badge>;
  };

  return (
    <div className="mx-auto flex max-w-350 flex-col gap-5">
      {/* Header matching Figma 28:10545 */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>{isAr ? "لوحة التحكم" : "Dashboard"}</span>
            <span>›</span>
            <span>{isAr ? "إدارة المخزون" : "Inventory"}</span>
            <span>›</span>
            <span className="font-semibold text-primary">
              {tabs.find((t) => t.id === activeTab)?.label}
            </span>
          </div>
          <h1 className="text-2xl leading-8 font-bold text-primary">
            {isAr ? "مخزون الفروع والمخزن المركزي" : "Branch & Warehouse Inventory"}
          </h1>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {isAr
              ? "عرض تفصيلي للأرصدة الفعلية، المحجوزة للطلبات، المتاحة للتخصيص، والكميات قيد النقل لكل موقع بشكل مستقل."
              : "Detailed physical, reserved, available, and in-transfer stock balances across Suez locations."}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 bg-card px-4"
            onClick={() => toast.success(isAr ? "تم تصدير أرصدة المخزون" : "Balances exported")}
          >
            <Download className="size-4" />
            <span>{isAr ? "تصدير الأرصدة" : "Export Stock"}</span>
          </Button>
          <Button
            type="button"
            variant="default"
            size="sm"
            className="h-9 gap-1.5 px-4 font-semibold"
            onClick={() => setTrOpen(true)}
          >
            <ArrowLeftRight className="size-4" />
            <span>{isAr ? "تحويل مخزون" : "Transfer Stock"}</span>
          </Button>
        </div>
      </div>

      {/* Exact 8-Tab Figma Underline Bar */}
      <AdminTabBar tabs={tabs} value={activeTab} onChange={setActiveTab} />

      {/* TAB 1: INVENTORY OVERVIEW */}
      {activeTab === "overview" ? (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: isAr ? "إجمالي الوحدات الفعلية" : "Physical Units", val: "15,073", cls: "text-primary" },
              { label: isAr ? "المتاحة للتخصيص" : "Available", val: "14,676", cls: "text-success" },
              { label: isAr ? "المحجوزة للطلبات" : "Reserved", val: "312", cls: "text-info" },
              { label: isAr ? "قيد التحويل" : "In-Transfer", val: "85", cls: "text-primary" },
              { label: isAr ? "أصناف دون الحد الأدنى" : "Low Stock", val: "14", cls: "text-warning" },
              { label: isAr ? "تشغيلات تنتهي قريبًا" : "Expiring Soon", val: "9", cls: "text-destructive" },
            ].map((k) => (
              <Card key={k.label} className="gap-1 rounded-xl border border-border bg-card p-4">
                <span className="text-[11px] text-muted-foreground">{k.label}</span>
                <span className={`font-mono text-xl font-bold ${k.cls}`}>{k.val}</span>
              </Card>
            ))}
          </div>

          <Card className="gap-4 rounded-xl border border-border bg-card p-5">
            <h2 className="text-base font-bold text-primary">
              {isAr ? "توزيع الأرصدة عبر مواقع السويس" : "Stock Distribution Across Suez Locations"}
            </h2>
            <div className="flex flex-col gap-3">
              {[
                { name: "المخزن المركزي — السويس (WH-SUZ-00)", units: 9420, pct: 62 },
                { name: "فرع شارع الجيش (BR-SUZ-01)", units: 2180, pct: 15 },
                { name: "فرع حي الأربعين (BR-SUZ-02)", units: 1640, pct: 11 },
                { name: "فرع مدينة فيصل (BR-SUZ-03)", units: 1210, pct: 8 },
                { name: "فرع بورتوفيق (BR-SUZ-04)", units: 623, pct: 4 },
              ].map((loc) => (
                <div key={loc.name} className="flex flex-col gap-1.5 text-xs">
                  <div className="flex justify-between font-semibold">
                    <span className="text-primary">{loc.name}</span>
                    <span className="font-mono text-muted-foreground">
                      {loc.units.toLocaleString()} {isAr ? "وحدة" : "units"} ({loc.pct}%)
                    </span>
                  </div>
                  <Progress value={loc.pct} className="h-2" />
                </div>
              ))}
            </div>
          </Card>
        </div>
      ) : null}

      {/* TAB 2: BRANCH & CENTRAL STOCK */}
      {activeTab === "stock" ? (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: isAr ? "الكمية الفعلية (Physical)" : "Physical Qty", desc: isAr ? "الرصيد الفعلي المسجل داخل الموقع" : "On-hand balance inside location", cls: "text-primary" },
              { title: isAr ? "الكمية المحجوزة (Reserved)" : "Reserved Qty", desc: isAr ? "مخصصة لطلبات قائمة لم تُسلّم بعد" : "Allocated to pending web orders", cls: "text-info" },
              { title: isAr ? "الكمية المتاحة (Available)" : "Available Qty", desc: isAr ? "متاحة للتخصيص الجديد بعد خصم المحجوز" : "Sellable stock after reserved", cls: "text-success" },
              { title: isAr ? "قيد التحويل (In-Transfer)" : "In-Transfer Qty", desc: isAr ? "لا تُحتسب متاحة بالوجهة قبل الاستلام" : "Excluded from target until received", cls: "text-warning" },
            ].map((c) => (
              <Card key={c.title} className="gap-1 rounded-xl border border-border bg-card p-4">
                <p className={`text-xs font-bold ${c.cls}`}>{c.title}</p>
                <p className="text-[11px] text-muted-foreground">{c.desc}</p>
              </Card>
            ))}
          </div>

          <Card className="gap-3 rounded-xl border border-border bg-card p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <div className="relative sm:col-span-2">
                <Search className="pointer-events-none absolute top-1/2 inset-s-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={isAr ? "اسم المنتج أو SKU أو الباركود..." : "Product name, SKU, or barcode..."}
                  className="ps-9"
                />
              </div>
              <Select value={locFilter} onValueChange={setLocFilter}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{isAr ? "المخزن المركزي وجميع الفروع" : "Warehouse & All Branches"}</SelectItem>
                  {branches.map((b) => (
                    <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{isAr ? "كل حالات المخزون" : "All Stock States"}</SelectItem>
                  <SelectItem value="in_stock">{isAr ? "متوفر" : "In Stock"}</SelectItem>
                  <SelectItem value="low_stock">{isAr ? "منخفض المخزون" : "Low Stock"}</SelectItem>
                  <SelectItem value="out_of_stock">{isAr ? "نفد المخزون" : "Out of Stock"}</SelectItem>
                  <SelectItem value="in_transfer">{isAr ? "قيد التحويل" : "In Transfer"}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
              <div className="flex items-center gap-2">
                <Checkbox id="low-only" checked={lowOnly} onCheckedChange={(v) => setLowOnly(Boolean(v))} />
                <Label htmlFor="low-only" className="cursor-pointer text-xs font-medium">
                  {isAr ? "نواقص المخزون فقط" : "Low / out of stock only"}
                </Label>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                className="gap-1 text-info"
                onClick={() => {
                  setSearch("");
                  setLocFilter("all");
                  setStatusFilter("all");
                  setLowOnly(false);
                }}
              >
                <RotateCcw className="size-3.5" />
                <span>{isAr ? "إعادة ضبط الفلاتر" : "Reset Filters"}</span>
              </Button>
            </div>
          </Card>

          <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{isAr ? "المنتج" : "Product"}</TableHead>
                    <TableHead>{isAr ? "الباركود" : "Barcode"}</TableHead>
                    <TableHead>{isAr ? "الموقع / الفرع" : "Location"}</TableHead>
                    <TableHead>{isAr ? "الفعلية" : "Physical"}</TableHead>
                    <TableHead>{isAr ? "المحجوزة" : "Reserved"}</TableHead>
                    <TableHead>{isAr ? "المتاحة" : "Available"}</TableHead>
                    <TableHead>{isAr ? "قيد التحويل" : "In Transfer"}</TableHead>
                    <TableHead>{isAr ? "الحد الأدنى" : "Min"}</TableHead>
                    <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                    <TableHead>{isAr ? "الإجراءات" : "Actions"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStock.map((rec) => (
                    <TableRow key={rec.id}>
                      <TableCell>
                        <p className="text-xs font-bold text-primary">{rec.productName}</p>
                        <p className="text-[11px] text-muted-foreground">{rec.category}</p>
                      </TableCell>
                      <TableCell className="font-mono text-xs">{rec.barcode}</TableCell>
                      <TableCell>
                        {rec.isWarehouse ? (
                          <Badge variant="info">{rec.locationName}</Badge>
                        ) : (
                          <span className="text-xs font-semibold">{rec.locationName}</span>
                        )}
                      </TableCell>
                      <TableCell className="font-mono text-xs font-semibold">{rec.physicalQty.toLocaleString()}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">{rec.reservedQty}</TableCell>
                      <TableCell
                        className={`font-mono text-xs font-bold ${
                          rec.availableQty === 0
                            ? "text-destructive"
                            : rec.availableQty < rec.minThreshold
                              ? "text-warning"
                              : "text-success"
                        }`}
                      >
                        {rec.availableQty.toLocaleString()}
                      </TableCell>
                      <TableCell className="font-mono text-xs">{rec.inTransferQty}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">{rec.minThreshold}</TableCell>
                      <TableCell>{stockBadge(rec.status)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <Button type="button" variant="outline" size="xs" onClick={() => setDetailsRec(rec)}>
                            {isAr ? "التفاصيل" : "Details"}
                          </Button>
                          <Button
                            type="button"
                            variant="secondary"
                            size="xs"
                            onClick={() => {
                              setAdjTarget(rec);
                              setAdjDelta("10");
                            }}
                          >
                            {isAr ? "تسوية" : "Adjust"}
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

      {/* TAB 3: STOCK TRANSFERS */}
      {activeTab === "transfers" ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
            <div>
              <h2 className="text-base font-bold text-primary">
                {isAr ? "تحويلات المخزون بين المواقع" : "Inter-Branch Stock Transfers"}
              </h2>
              <p className="text-xs text-muted-foreground">
                {isAr
                  ? "بانتظار الموافقة ← تمت الموافقة ← تجهيز وصرف ← قيد النقل ← استلام ومراجعة الفروقات."
                  : "Pending Approval → Approved → Dispatched → In Transit → Received & Discrepancy Review."}
              </p>
            </div>
            <Button type="button" size="sm" onClick={() => setTrOpen(true)} className="gap-1.5">
              <ArrowLeftRight className="size-4" />
              <span>{isAr ? "إنشاء تحويل جديد" : "New Transfer"}</span>
            </Button>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "رقم التحويل" : "Reference"}</TableHead>
                  <TableHead>{isAr ? "من" : "From"}</TableHead>
                  <TableHead>{isAr ? "إلى" : "To"}</TableHead>
                  <TableHead>{isAr ? "الأصناف / الوحدات" : "Items / Units"}</TableHead>
                  <TableHead>{isAr ? "بواسطة" : "Requested By"}</TableHead>
                  <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                  <TableHead>{isAr ? "الإجراء التالي" : "Next Action"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transfers.map((tr) => (
                  <TableRow key={tr.id}>
                    <TableCell className="font-mono text-xs font-bold text-primary">{tr.reference}</TableCell>
                    <TableCell className="text-xs">{tr.fromLocation}</TableCell>
                    <TableCell className="text-xs font-semibold text-primary">{tr.toLocation}</TableCell>
                    <TableCell className="font-mono text-xs">
                      {tr.itemsCount} / {tr.totalUnits}
                      {tr.productName && (
                        <span className="block font-sans text-muted-foreground">{tr.productName}</span>
                      )}
                    </TableCell>
                    <TableCell className="text-xs">{tr.requestedBy}</TableCell>
                    <TableCell>{transferBadge(tr.status)}</TableCell>
                    <TableCell>
                      {tr.status === "pending_approval" ? (
                        <Button type="button" size="xs" onClick={() => { updateTransferStatus(tr.id, "approved"); toast.success(isAr ? "تمت الموافقة على التحويل" : "Approved"); }}>
                          {isAr ? "اعتماد التحويل" : "Approve"}
                        </Button>
                      ) : tr.status === "approved" ? (
                        <Button type="button" size="xs" variant="accent" className="gap-1" onClick={() => { updateTransferStatus(tr.id, "in_transit"); toast.info(isAr ? "تم صرف الشحنة وبدء النقل" : "Dispatched"); }}>
                          <Truck className="size-3.5" />
                          <span>{isAr ? "صرف وبدء النقل" : "Dispatch"}</span>
                        </Button>
                      ) : tr.status === "in_transit" ? (
                        <Button type="button" size="xs" variant="success" className="gap-1" onClick={() => { updateTransferStatus(tr.id, "received"); toast.success(isAr ? "تم استلام التحويل بالكامل" : "Received"); }}>
                          <CheckCircle2 className="size-3.5" />
                          <span>{isAr ? "تأكيد الاستلام" : "Receive"}</span>
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      ) : null}

      {/* TAB 4: STOCK ADJUSTMENTS */}
      {activeTab === "adjustments" ? (
        <Card className="gap-4 rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-primary">{isAr ? "تسويات المخزون" : "Stock Adjustments"}</h2>
              <p className="text-xs text-muted-foreground">
                {isAr ? "تعديل الأرصدة نتيجة تالف أو فروقات جرد مع توثيق السبب." : "Adjust balances for damage or count variances with audit reason."}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {inventory.map((rec) => (
              <div key={rec.id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-4">
                <div>
                  <p className="text-xs font-bold text-primary">{rec.productName}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {rec.locationName} • {isAr ? "الرصيد:" : "Qty:"} {rec.physicalQty}
                  </p>
                </div>
                <Button type="button" size="xs" variant="outline" onClick={() => { setAdjTarget(rec); setAdjDelta("10"); }}>
                  {isAr ? "إنشاء تسوية" : "Create Adjustment"}
                </Button>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {/* TAB 5: STOCK COUNTS (28:14669 .. 28:15581) */}
      {activeTab === "counts" ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
            <div>
              <h2 className="text-base font-bold text-primary">{isAr ? "عمليات جرد المخزون" : "Stock Count Sessions"}</h2>
              <p className="text-xs text-muted-foreground">
                {isAr ? "إنشاء وتنفيذ ومراجعة واعتماد الجرد الفعلي للفروع والمخزن المركزي." : "Create, execute, review, and approve physical stock counts."}
              </p>
            </div>
            <Button type="button" size="sm" className="gap-1.5" onClick={() => setCountOpen(true)}>
              <Plus className="size-4" />
              <span>{isAr ? "إنشاء عملية جرد" : "New Stock Count"}</span>
            </Button>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "المرجع" : "Ref"}</TableHead>
                  <TableHead>{isAr ? "الموقع" : "Location"}</TableHead>
                  <TableHead>{isAr ? "نطاق الجرد" : "Scope"}</TableHead>
                  <TableHead>{isAr ? "التقدم" : "Progress"}</TableHead>
                  <TableHead>{isAr ? "الفروقات" : "Variance"}</TableHead>
                  <TableHead>{isAr ? "المسؤول" : "Assignee"}</TableHead>
                  <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                  <TableHead>{isAr ? "إجراء" : "Action"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {counts.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-mono text-xs font-bold text-primary">{c.code}</TableCell>
                    <TableCell className="text-xs font-semibold">{c.location}</TableCell>
                    <TableCell className="text-xs">{c.scope}</TableCell>
                    <TableCell className="font-mono text-xs">
                      {c.countedItems} / {c.totalItems}
                    </TableCell>
                    <TableCell className={`font-mono text-xs font-bold ${c.varianceUnits < 0 ? "text-destructive" : "text-success"}`}>
                      {c.varianceUnits}
                    </TableCell>
                    <TableCell className="text-xs">{c.assignee}</TableCell>
                    <TableCell>
                      <Badge variant={c.status === "approved" ? "success" : c.status === "pending_review" ? "warning" : "info"}>
                        {c.status === "approved" ? (isAr ? "معتمد" : "Approved") : c.status === "pending_review" ? (isAr ? "بانتظار الاعتماد" : "Pending Review") : isAr ? "جاري التنفيذ" : "In Progress"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {c.status !== "approved" ? (
                        <Button
                          type="button"
                          size="xs"
                          variant={c.status === "pending_review" ? "success" : "outline"}
                          onClick={() => {
                            setCounts((prev) =>
                              prev.map((row) =>
                                row.id === c.id
                                  ? { ...row, countedItems: row.totalItems, status: row.status === "in_progress" ? "pending_review" : "approved" }
                                  : row
                              )
                            );
                            toast.success(isAr ? "تم تحديث مرحلة الجرد" : "Stock count updated");
                          }}
                        >
                          {c.status === "in_progress" ? (isAr ? "إرسال للمراجعة" : "Submit") : isAr ? "اعتماد الجرد" : "Approve"}
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      ) : null}

      {/* TAB 6: BATCHES & EXPIRY */}
      {activeTab === "batches" ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-base font-bold text-primary">
              {isAr ? "التشغيلات ومراقبة تواريخ الصلاحية" : "Batches & Expiry Monitoring"}
            </h2>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{isAr ? "رقم التشغيلة" : "Batch #"}</TableHead>
                <TableHead>{isAr ? "المنتج" : "Product"}</TableHead>
                <TableHead>{isAr ? "الموقع" : "Location"}</TableHead>
                <TableHead>{isAr ? "تاريخ الانتهاء" : "Expiry Date"}</TableHead>
                <TableHead>{isAr ? "الكمية" : "Qty"}</TableHead>
                <TableHead>{isAr ? "حالة الصلاحية" : "Expiry Status"}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inventory.map((rec) => {
                const isExpired = rec.expiryDate < "2026-12-27";
                const isSoon = !isExpired && rec.expiryDate < "2027-02-15";
                return (
                  <TableRow key={rec.id}>
                    <TableCell className="font-mono text-xs font-bold text-primary">{rec.batchNumber}</TableCell>
                    <TableCell className="text-xs font-semibold">{rec.productName}</TableCell>
                    <TableCell className="text-xs">{rec.locationName}</TableCell>
                    <TableCell className="font-mono text-xs">{rec.expiryDate}</TableCell>
                    <TableCell className="font-mono text-xs font-bold">{rec.physicalQty}</TableCell>
                    <TableCell>
                      <Badge variant={isExpired ? "destructive" : isSoon ? "warning" : "success"}>
                        {isExpired ? (isAr ? "منتهي الصلاحية" : "Expired") : isSoon ? (isAr ? "يقترب من الانتهاء" : "Expiring Soon") : isAr ? "صالح" : "Valid"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      ) : null}

      {/* TAB 7: MOVEMENT LEDGER (28:16742) */}
      {activeTab === "ledger" ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-base font-bold text-primary">
              {isAr ? "سجل حركات المخزون (Movement Ledger)" : "Inventory Movement Ledger"}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "التاريخ والوقت" : "Timestamp"}</TableHead>
                  <TableHead>{isAr ? "المنتج" : "Product"}</TableHead>
                  <TableHead>{isAr ? "الموقع" : "Location"}</TableHead>
                  <TableHead>{isAr ? "نوع الحركة" : "Movement Type"}</TableHead>
                  <TableHead>{isAr ? "المرجع" : "Ref"}</TableHead>
                  <TableHead>{isAr ? "التغير" : "Delta"}</TableHead>
                  <TableHead>{isAr ? "الرصيد بعد" : "Balance After"}</TableHead>
                  <TableHead>{isAr ? "بواسطة" : "Actor"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {MOVEMENT_LEDGER.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell className="font-mono text-xs text-muted-foreground">{m.time}</TableCell>
                    <TableCell className="text-xs font-bold text-primary">{m.product}</TableCell>
                    <TableCell className="text-xs">{m.location}</TableCell>
                    <TableCell><Badge variant="secondary">{m.type}</Badge></TableCell>
                    <TableCell className="font-mono text-xs text-info">{m.ref}</TableCell>
                    <TableCell className={`font-mono text-xs font-bold ${m.delta >= 0 ? "text-success" : "text-destructive"}`}>
                      {m.delta >= 0 ? `+${m.delta}` : m.delta}
                    </TableCell>
                    <TableCell className="font-mono text-xs font-bold">{m.balance}</TableCell>
                    <TableCell className="text-xs">{m.actor}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      ) : null}

      {/* TAB 8: INVENTORY REPORTS (28:17086 .. 28:18340) */}
      {activeTab === "reports" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[
            { title: isAr ? "تقرير مستويات المخزون" : "Stock Levels Report", stat: "15,073 وحدة", desc: isAr ? "توزيع الأرصدة الفعلية والمتاحة عبر الفروع الأربعة والمخزن." : "Physical & available balances across locations." },
            { title: isAr ? "تقرير نواقص المخزون" : "Low & Out-of-Stock Report", stat: "14 صنفًا", desc: isAr ? "الأصناف التي وصلت للحد الأدنى أو نفدت في أي فرع بالسويس." : "Items below minimum threshold." },
            { title: isAr ? "تقرير حركات المخزون" : "Stock Movements Report", stat: "642 حركة", desc: isAr ? "ملخص الصرف، المبيعات، التسويات، والتحويلات خلال 30 يومًا." : "30-day stock in/out summary." },
            { title: isAr ? "تقرير التحويلات الداخلية" : "Transfers Performance", stat: "28 تحويل", desc: isAr ? "متوسط زمن التحويل ونسبة الفروقات عند الاستلام." : "Transfer lead time & discrepancies." },
            { title: isAr ? "تقرير الصلاحية والتشغيلات" : "Expiry & Batch Risk", stat: "12 تشغيلة", desc: isAr ? "التشغيلات المنتهية أو القريبة من الانتهاء خلال 60 يومًا." : "Expired & expiring batches." },
          ].map((r) => (
            <Card key={r.title} className="justify-between gap-3 rounded-xl border border-border bg-card p-5">
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-primary">{r.title}</h3>
                  <Badge variant="info" className="font-mono">{r.stat}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">{r.desc}</p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="xs"
                className="w-fit gap-1.5"
                onClick={() => toast.success(isAr ? `تم تصدير ${r.title}` : `Exported ${r.title}`)}
              >
                <Download className="size-3.5" />
                <span>{isAr ? "تصدير Excel" : "Export Excel"}</span>
              </Button>
            </Card>
          ))}
        </div>
      ) : null}

      {/* Branch Stock Details Dialog */}
      <Dialog open={Boolean(detailsRec)} onOpenChange={(o) => !o && setDetailsRec(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{detailsRec?.productName}</DialogTitle>
            <DialogDescription className="font-mono">
              {detailsRec?.barcode} • {detailsRec?.locationName}
            </DialogDescription>
          </DialogHeader>
          {detailsRec ? (
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-border p-3">
                <span className="text-muted-foreground">{isAr ? "الكمية الفعلية" : "Physical"}</span>
                <p className="mt-1 font-mono text-lg font-bold text-primary">{detailsRec.physicalQty}</p>
              </div>
              <div className="rounded-lg border border-border p-3">
                <span className="text-muted-foreground">{isAr ? "المتاحة" : "Available"}</span>
                <p className="mt-1 font-mono text-lg font-bold text-success">{detailsRec.availableQty}</p>
              </div>
              <div className="rounded-lg border border-border p-3">
                <span className="text-muted-foreground">{isAr ? "رقم التشغيلة" : "Batch"}</span>
                <p className="mt-1 font-mono font-bold">{detailsRec.batchNumber}</p>
              </div>
              <div className="rounded-lg border border-border p-3">
                <span className="text-muted-foreground">{isAr ? "تاريخ الانتهاء" : "Expiry"}</span>
                <p className="mt-1 font-mono font-bold">{detailsRec.expiryDate}</p>
              </div>
            </div>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailsRec(null)}>
              {isAr ? "إغلاق" : "Close"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Stock Adjustment Dialog */}
      <Dialog open={Boolean(adjTarget)} onOpenChange={(o) => !o && setAdjTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{isAr ? "تسوية رصيد المخزون" : "Adjust Stock Balance"}</DialogTitle>
            <DialogDescription>{adjTarget?.productName} — {adjTarget?.locationName}</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3 py-2">
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "الفرق (+ زيادة أو - خصم)" : "Delta (+ or -)"}</Label>
              <Input type="number" value={adjDelta} onChange={(e) => setAdjDelta(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "سبب التسوية" : "Reason"}</Label>
              <Input value={adjReason} onChange={(e) => setAdjReason(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAdjTarget(null)}>{isAr ? "إلغاء" : "Cancel"}</Button>
            <Button onClick={handleApplyAdjustment}>
              {isAr ? "تأكيد التسوية" : "Apply Adjustment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Transfer Dialog */}
      <Dialog open={trOpen} onOpenChange={setTrOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{isAr ? "إنشاء تحويل مخزون جديد" : "Create Stock Transfer"}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3 py-2">
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "من موقع" : "From Location"}</Label>
              <Select value={trFrom} onValueChange={setTrFrom}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {branches.map((b) => (<SelectItem key={b.id} value={b.name}>{b.name}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "إلى موقع" : "To Location"}</Label>
              <Select value={trTo} onValueChange={setTrTo}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {branches.map((b) => (<SelectItem key={b.id} value={b.name}>{b.name}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "الصنف" : "Product"}</Label>
              <Select value={trRecordId} onValueChange={setTrRecordId}>
                <SelectTrigger>
                  <SelectValue placeholder={isAr ? "اختار الصنف من موقع الإرسال" : "Pick a product from the source"} />
                </SelectTrigger>
                <SelectContent>
                  {sourceRecords.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.productName} ({r.availableQty})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "إجمالي الوحدات" : "Total Units"}</Label>
              <Input type="number" value={trUnits} onChange={(e) => setTrUnits(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "ملاحظات التحويل" : "Notes"}</Label>
              <Input value={trNotes} onChange={(e) => setTrNotes(e.target.value)} placeholder="تعويض نواقص..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTrOpen(false)}>{isAr ? "إلغاء" : "Cancel"}</Button>
            <Button onClick={handleCreateTransfer}>
              {isAr ? "إنشاء التحويل" : "Create Transfer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Stock Count Dialog */}
      <Dialog open={countOpen} onOpenChange={setCountOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{isAr ? "إنشاء عملية جرد مخزون جديدة" : "New Stock Count"}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3 py-2">
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "الموقع / الفرع" : "Location"}</Label>
              <Select value={countLoc} onValueChange={setCountLoc}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {branches.map((b) => (<SelectItem key={b.id} value={b.name}>{b.name}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "نطاق الأصناف" : "Scope"}</Label>
              <Input value={countScope} onChange={(e) => setCountScope(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "المسؤول عن الجرد" : "Assignee"}</Label>
              <Select value={countAssignee} onValueChange={setCountAssignee}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {users.map((u) => (<SelectItem key={u.id} value={u.name}>{u.name}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCountOpen(false)}>{isAr ? "إلغاء" : "Cancel"}</Button>
            <Button
              disabled={!countScope.trim()}
              onClick={() => {
                setCounts((prev) => [
                  {
                    id: `cnt-${prev.length + 10}`,
                    code: `CNT-2026-0${85 + prev.length}`,
                    location: countLoc,
                    scope: countScope,
                    countedItems: 0,
                    totalItems: 180,
                    varianceUnits: 0,
                    assignee: countAssignee,
                    status: "in_progress",
                    date: "2026-12-27",
                  },
                  ...prev,
                ]);
                setCountOpen(false);
                toast.success(isAr ? "تم إنشاء جلسة الجرد" : "Count session created");
              }}
            >
              {isAr ? "بدء الجرد" : "Start Count"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
