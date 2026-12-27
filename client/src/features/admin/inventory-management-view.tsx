"use client";

import * as React from "react";
import {
  ArrowLeftRight,
  CalendarClock,
  CheckCircle2,
  Download,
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
import { useAdmin } from "@/features/admin/admin-context";
import type {
  AdminInventoryRecord,
  AdminStockStatus,
  AdminTransferStatus,
} from "@/types/admin";
import type { Locale } from "@/types/domain";

type InventorySubTab = "stock" | "transfers" | "batches" | "adjustments";

export function AdminInventoryManagementView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const {
    inventory,
    transfers,
    branches,
    adjustStock,
    createTransfer,
    updateTransferStatus,
  } = useAdmin();

  const [activeTab, setActiveTab] = React.useState<InventorySubTab>("stock");
  const [search, setSearch] = React.useState("");
  const [locFilter, setLocFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [lowOnly, setLowOnly] = React.useState(false);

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
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>{isAr ? "لوحة التحكم" : "Dashboard"}</span>
            <span>›</span>
            <span>{isAr ? "إدارة المخزون" : "Inventory"}</span>
            <span>›</span>
            <span className="font-semibold text-primary">
              {isAr ? "مخزون الفروع والمخزن المركزي" : "Branch & Central Stock"}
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

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => toast.success(isAr ? "تم تصدير أرصدة المخزون" : "Balances exported")}
          >
            <Download className="size-4" />
            <span>{isAr ? "تصدير الأرصدة" : "Export Stock"}</span>
          </Button>
          <Button
            type="button"
            variant="default"
            size="sm"
            className="gap-1.5 font-semibold"
            onClick={() => setTrOpen(true)}
          >
            <ArrowLeftRight className="size-4" />
            <span>{isAr ? "تحويل مخزون" : "Transfer Stock"}</span>
          </Button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        {(
          [
            { id: "stock", ar: "مخزون الفروع والمركزي", en: "Branch & Warehouse Stock", icon: Warehouse },
            { id: "transfers", ar: "تحويلات المخزون", en: "Stock Transfers", icon: ArrowLeftRight },
            { id: "batches", ar: "التشغيلات والصلاحية", en: "Batches & Expiry", icon: CalendarClock },
            { id: "adjustments", ar: "تسويات المخزون", en: "Adjustments", icon: SlidersHorizontal },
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

      {/* TAB 1: STOCK BALANCES */}
      {activeTab === "stock" ? (
        <>
          {/* 4 Stock Concept Cards matching dash_inventory.png */}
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

          {/* Filter Card */}
          <Card className="gap-3 rounded-xl border border-border bg-card p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <div className="relative sm:col-span-2">
                <Search className="pointer-events-none absolute top-1/2 inset-s-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    isAr ? "اسم المنتج أو SKU أو الباركود..." : "Product name, SKU, or barcode..."
                  }
                  className="ps-9"
                />
              </div>
              <Select value={locFilter} onValueChange={setLocFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {isAr ? "المخزن المركزي وجميع الفروع" : "Warehouse & All Branches"}
                  </SelectItem>
                  {branches.map((b) => (
                    <SelectItem key={b.id} value={b.id}>
                      {b.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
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
                <Checkbox
                  id="low-only"
                  checked={lowOnly}
                  onCheckedChange={(v) => setLowOnly(Boolean(v))}
                />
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

          {/* Inventory Balances Table */}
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
                      <TableCell className="font-mono text-xs font-semibold">
                        {rec.physicalQty.toLocaleString()}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {rec.reservedQty}
                      </TableCell>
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
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {rec.minThreshold}
                      </TableCell>
                      <TableCell>{stockBadge(rec.status)}</TableCell>
                      <TableCell>
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={() => {
                            setAdjTarget(rec);
                            setAdjDelta("10");
                          }}
                        >
                          {isAr ? "تسوية" : "Adjust"}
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

      {/* TAB 2: STOCK TRANSFERS WORKFLOW (28:11614 .. 28:12756) */}
      {activeTab === "transfers" ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
            <div>
              <h2 className="text-base font-bold text-primary">
                {isAr ? "تحويلات المخزون بين المواقع" : "Inter-Branch Stock Transfers"}
              </h2>
              <p className="text-xs text-muted-foreground">
                {isAr
                  ? "متابعة دورة التحويل: بانتظار الموافقة ← تمت الموافقة ← قيد النقل ← تم الاستلام."
                  : "Workflow: Pending Approval → Approved → In Transit → Received."}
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
                    <TableCell className="font-mono text-xs font-bold text-primary">
                      {tr.reference}
                    </TableCell>
                    <TableCell className="text-xs">{tr.fromLocation}</TableCell>
                    <TableCell className="text-xs font-semibold text-primary">
                      {tr.toLocation}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {tr.itemsCount} / {tr.totalUnits}
                    </TableCell>
                    <TableCell className="text-xs">{tr.requestedBy}</TableCell>
                    <TableCell>{transferBadge(tr.status)}</TableCell>
                    <TableCell>
                      {tr.status === "pending_approval" ? (
                        <Button
                          type="button"
                          size="xs"
                          onClick={() => {
                            updateTransferStatus(tr.id, "approved");
                            toast.success(isAr ? "تمت الموافقة على التحويل" : "Transfer approved");
                          }}
                        >
                          {isAr ? "اعتماد التحويل" : "Approve"}
                        </Button>
                      ) : tr.status === "approved" ? (
                        <Button
                          type="button"
                          size="xs"
                          variant="accent"
                          className="gap-1"
                          onClick={() => {
                            updateTransferStatus(tr.id, "in_transit");
                            toast.info(isAr ? "بدأ نقل الشحنة" : "Marked in transit");
                          }}
                        >
                          <Truck className="size-3.5" />
                          <span>{isAr ? "بدء النقل" : "Dispatch"}</span>
                        </Button>
                      ) : tr.status === "in_transit" ? (
                        <Button
                          type="button"
                          size="xs"
                          variant="success"
                          className="gap-1"
                          onClick={() => {
                            updateTransferStatus(tr.id, "received");
                            toast.success(isAr ? "تم استلام التحويل وإضافة الرصيد" : "Transfer received");
                          }}
                        >
                          <CheckCircle2 className="size-3.5" />
                          <span>{isAr ? "تأكيد الاستلام" : "Confirm Receipt"}</span>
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

      {/* TAB 3: BATCHES & EXPIRY */}
      {activeTab === "batches" ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-base font-bold text-primary">
              {isAr ? "التشغيلات وتواريخ الصلاحية" : "Batches & Expiry Tracking"}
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
                    <TableCell className="font-mono text-xs font-bold text-primary">
                      {rec.batchNumber}
                    </TableCell>
                    <TableCell className="text-xs font-semibold">{rec.productName}</TableCell>
                    <TableCell className="text-xs">{rec.locationName}</TableCell>
                    <TableCell className="font-mono text-xs">{rec.expiryDate}</TableCell>
                    <TableCell className="font-mono text-xs font-bold">{rec.physicalQty}</TableCell>
                    <TableCell>
                      <Badge
                        variant={isExpired ? "destructive" : isSoon ? "warning" : "success"}
                      >
                        {isExpired
                          ? isAr
                            ? "منتهي الصلاحية"
                            : "Expired"
                          : isSoon
                            ? isAr
                              ? "يقترب من الانتهاء"
                              : "Expiring Soon"
                            : isAr
                              ? "صالح"
                              : "Valid"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      ) : null}

      {/* TAB 4: QUICK ADJUSTMENTS */}
      {activeTab === "adjustments" ? (
        <Card className="gap-4 rounded-xl border border-border bg-card p-5">
          <h2 className="text-base font-bold text-primary">
            {isAr ? "تسوية سريعة لأرصدة المخزون" : "Quick Stock Adjustments"}
          </h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {inventory.map((rec) => (
              <div
                key={rec.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-4"
              >
                <div>
                  <p className="text-xs font-bold text-primary">{rec.productName}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {rec.locationName} • {isAr ? "الرصيد:" : "Qty:"} {rec.physicalQty}
                  </p>
                </div>
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={() => {
                    setAdjTarget(rec);
                    setAdjDelta("10");
                  }}
                >
                  {isAr ? "تعديل الرصيد" : "Adjust"}
                </Button>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {/* Stock Adjustment Dialog */}
      <Dialog open={Boolean(adjTarget)} onOpenChange={(o) => !o && setAdjTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{isAr ? "تسوية رصيد المخزون" : "Adjust Stock Balance"}</DialogTitle>
            <DialogDescription>
              {adjTarget?.productName} — {adjTarget?.locationName}
            </DialogDescription>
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
            <Button variant="outline" onClick={() => setAdjTarget(null)}>
              {isAr ? "إلغاء" : "Cancel"}
            </Button>
            <Button
              onClick={() => {
                if (adjTarget) {
                  adjustStock(adjTarget.id, Number(adjDelta) || 0, adjReason);
                  toast.success(isAr ? "تمت تسوية الرصيد وتسجيلها بالتدقيق" : "Balance adjusted");
                }
                setAdjTarget(null);
              }}
            >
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
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {branches.map((b) => (
                    <SelectItem key={b.id} value={b.name}>
                      {b.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "إلى موقع" : "To Location"}</Label>
              <Select value={trTo} onValueChange={setTrTo}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {branches.map((b) => (
                    <SelectItem key={b.id} value={b.name}>
                      {b.name}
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
            <Button variant="outline" onClick={() => setTrOpen(false)}>
              {isAr ? "إلغاء" : "Cancel"}
            </Button>
            <Button
              onClick={() => {
                createTransfer({
                  fromLocation: trFrom,
                  toLocation: trTo,
                  itemsCount: 3,
                  totalUnits: Number(trUnits) || 20,
                  requestedBy: "د. محمود عمران",
                  notes: trNotes,
                });
                setTrOpen(false);
                setActiveTab("transfers");
                toast.success(isAr ? "تم إنشاء طلب التحويل" : "Transfer created");
              }}
            >
              {isAr ? "إنشاء التحويل" : "Create Transfer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
