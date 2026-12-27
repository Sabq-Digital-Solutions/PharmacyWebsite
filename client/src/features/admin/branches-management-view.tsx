"use client";

import * as React from "react";
import {
  AlertTriangle,
  BarChart3,
  Building2,
  CheckCircle2,
  HardDrive,
  PauseCircle,
  Plus,
  RefreshCw,
  Search,
  Warehouse,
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
import { useAdmin } from "@/features/admin/admin-context";
import type { Locale } from "@/types/domain";

type BranchesSubTab = "directory" | "warehouse" | "performance" | "pos";

export function AdminBranchesManagementView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const { branches, addBranch, updateBranch, refreshData } = useAdmin();

  const [activeTab, setActiveTab] = React.useState<BranchesSubTab>("directory");
  const [search, setSearch] = React.useState("");
  const [addOpen, setAddOpen] = React.useState(false);

  const [bName, setBName] = React.useState("");
  const [bCode, setBCode] = React.useState("BR-SUZ-05");
  const [bAddress, setBAddress] = React.useState("");
  const [bPhone, setBPhone] = React.useState("0623380000");
  const [bManager, setBManager] = React.useState("");

  const filteredBranches = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return branches.filter(
      (b) =>
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.code.toLowerCase().includes(q) ||
        b.address.toLowerCase().includes(q)
    );
  }, [branches, search]);

  const warehouse = branches.find((b) => b.type === "warehouse");
  const retailBranches = branches.filter((b) => b.type === "branch");

  return (
    <div className="mx-auto flex max-w-350 flex-col gap-5">
      {/* Header matching dash_branches.png */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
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
            <Badge variant="info">{isAr ? "بيانات توضيحية للعرض" : "Demo Data"}</Badge>
          </div>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {isAr
              ? "وحدة الإدارة المركزية للفروع والمخزن المركزي، ومتابعة الجاهزية التشغيلية والربط مع المخزون والطلبات ونقاط البيع الخارجية."
              : "Central management for Suez branches, central warehouse, operational readiness, and POS."}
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
              toast.success(isAr ? "تم تحديث بيانات الفروع" : "Branches refreshed");
            }}
          >
            <RefreshCw className="size-4" />
            <span>{isAr ? "تحديث" : "Refresh"}</span>
          </Button>
          <Button
            type="button"
            variant="default"
            size="sm"
            className="gap-1.5 font-semibold"
            onClick={() => setAddOpen(true)}
          >
            <Plus className="size-4" />
            <span>{isAr ? "إضافة فرع جديد" : "Add New Branch"}</span>
          </Button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        {(
          [
            { id: "directory", ar: "دليل الفروع", en: "Branches Directory", icon: Building2 },
            { id: "warehouse", ar: "المخزن المركزي", en: "Central Warehouse", icon: Warehouse },
            { id: "performance", ar: "الأداء والمقارنة", en: "Performance & Comparison", icon: BarChart3 },
            { id: "pos", ar: "تكامل POS للفروع", en: "Branch POS Status", icon: HardDrive },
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

      {/* 5 KPI Cards matching dash_branches.png */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[
          { label: isAr ? "إجمالي الفروع والمواقع" : "Total Locations", val: branches.length, sub: isAr ? "4 فروع + 1 مخزن مركزي" : "4 branches + 1 warehouse", icon: Building2, cls: "text-primary" },
          { label: isAr ? "الفروع النشطة" : "Active", val: branches.filter((b) => b.status === "active").length, sub: isAr ? "تعمل وتستقبل الطلبات" : "Accepting orders", icon: CheckCircle2, cls: "text-success" },
          { label: isAr ? "الفروع غير النشطة" : "Inactive", val: branches.filter((b) => b.status === "inactive").length, sub: isAr ? "فرع بورتوفيق (معلق)" : "Port Tawfik (paused)", icon: PauseCircle, cls: "text-muted-foreground" },
          { label: isAr ? "المخزن المركزي" : "Central Warehouse", val: 1, sub: isAr ? "عتاقة — السويس (نشط)" : "Ataqa — Suez (active)", icon: Warehouse, cls: "text-info" },
          { label: isAr ? "الفروع التي تحتاج متابعة" : "Needs Attention", val: 2, sub: isAr ? "نواقص مخزون / تأخر POS" : "Low stock / POS lag", icon: AlertTriangle, cls: "text-warning" },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <Card key={k.label} className="gap-1 rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-muted-foreground">{k.label}</span>
                <Icon className={`size-4 ${k.cls}`} />
              </div>
              <span className={`font-mono text-2xl font-bold ${k.cls}`}>{k.val}</span>
              <span className="text-[11px] text-subtle-foreground">{k.sub}</span>
            </Card>
          );
        })}
      </div>

      {/* TAB 1: BRANCHES DIRECTORY */}
      {activeTab === "directory" ? (
        <>
          <Card className="rounded-xl border border-border bg-card p-4">
            <div className="relative max-w-md">
              <Search className="pointer-events-none absolute top-1/2 inset-s-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={isAr ? "ابحث باسم الفرع، الكود، العنوان، أو المدير..." : "Search branch, code, address..."}
                className="ps-9"
              />
            </div>
          </Card>

          <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{isAr ? "اسم الفرع" : "Branch Name"}</TableHead>
                    <TableHead>{isAr ? "الكود" : "Code"}</TableHead>
                    <TableHead>{isAr ? "النوع" : "Type"}</TableHead>
                    <TableHead>{isAr ? "العنوان" : "Address"}</TableHead>
                    <TableHead>{isAr ? "رقم التواصل" : "Phone"}</TableHead>
                    <TableHead>{isAr ? "المدير المعيّن" : "Manager"}</TableHead>
                    <TableHead>{isAr ? "الحالة التشغيلية" : "Status"}</TableHead>
                    <TableHead>{isAr ? "تشغيل" : "Active"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBranches.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="font-bold text-primary">{b.name}</TableCell>
                      <TableCell className="font-mono text-xs">{b.code}</TableCell>
                      <TableCell>
                        <Badge variant={b.type === "warehouse" ? "info" : "secondary"}>
                          {b.type === "warehouse" ? (isAr ? "مخزن مركزي" : "Warehouse") : isAr ? "فرع" : "Branch"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs">{b.address}</TableCell>
                      <TableCell className="font-mono text-xs">{b.phone}</TableCell>
                      <TableCell className="text-xs font-medium">{b.manager}</TableCell>
                      <TableCell>
                        <Badge variant={b.status === "active" ? "success" : "outline"}>
                          {b.status === "active" ? (isAr ? "نشط" : "Active") : isAr ? "غير نشط" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={b.status === "active"}
                          onCheckedChange={(checked) => {
                            updateBranch(b.id, { status: checked ? "active" : "inactive" });
                            toast.success(isAr ? "تم تحديث حالة الفرع" : "Branch status updated");
                          }}
                        />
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
        <Card className="gap-4 rounded-xl border border-border bg-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-primary">{warehouse.name}</h2>
              <p className="text-xs text-muted-foreground">
                {warehouse.code} • {warehouse.address} • {warehouse.manager}
              </p>
            </div>
            <Badge variant="success">{isAr ? "تشغيل مركزي 24/7" : "Central Hub Active"}</Badge>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-background p-4">
              <span className="text-xs text-muted-foreground">{isAr ? "إجمالي الوحدات المخزنة" : "Stored Units"}</span>
              <p className="mt-1 font-mono text-2xl font-bold text-primary">9,420</p>
            </div>
            <div className="rounded-xl border border-border bg-background p-4">
              <span className="text-xs text-muted-foreground">{isAr ? "تحويلات صادرة للفروع اليوم" : "Outbound Transfers Today"}</span>
              <p className="mt-1 font-mono text-2xl font-bold text-info">6</p>
            </div>
            <div className="rounded-xl border border-border bg-background p-4">
              <span className="text-xs text-muted-foreground">{isAr ? "نطاق التغذية" : "Supply Scope"}</span>
              <p className="mt-1 text-sm font-bold text-primary">
                {isAr ? "جميع فروع السويس (4 فروع)" : "All 4 Suez Branches"}
              </p>
            </div>
          </div>
        </Card>
      ) : null}

      {/* TAB 3: PERFORMANCE COMPARISON */}
      {activeTab === "performance" ? (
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
                  <TableCell className="font-bold text-primary">{b.name}</TableCell>
                  <TableCell className="font-mono text-xs">{b.webSales.toLocaleString()} EGP</TableCell>
                  <TableCell className="font-mono text-xs">{b.posSales.toLocaleString()} EGP</TableCell>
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
      ) : null}

      {/* TAB 4: BRANCH POS STATUS */}
      {activeTab === "pos" ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{isAr ? "الفرع" : "Branch"}</TableHead>
                <TableHead>{isAr ? "النظام المتصل" : "POS System"}</TableHead>
                <TableHead>{isAr ? "آخر مزامنة" : "Last Sync"}</TableHead>
                <TableHead>{isAr ? "سجلات فاشلة" : "Failed"}</TableHead>
                <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {retailBranches.map((b) => (
                <TableRow key={b.id}>
                  <TableCell className="font-bold text-primary">{b.name}</TableCell>
                  <TableCell className="text-xs">{b.posSystem}</TableCell>
                  <TableCell className="font-mono text-xs">{b.lastSyncAt}</TableCell>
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
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : null}

      {/* Add Branch Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{isAr ? "إضافة فرع جديد (السويس)" : "Add New Suez Branch"}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3 py-2">
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "اسم الفرع" : "Branch Name"}</Label>
              <Input value={bName} onChange={(e) => setBName(e.target.value)} placeholder="فرع حي السلام" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>{isAr ? "كود الفرع" : "Code"}</Label>
                <Input dir="ltr" value={bCode} onChange={(e) => setBCode(e.target.value)} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>{isAr ? "رقم الهاتف" : "Phone"}</Label>
                <Input dir="ltr" value={bPhone} onChange={(e) => setBPhone(e.target.value)} />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "العنوان التفصيلي" : "Address"}</Label>
              <Input value={bAddress} onChange={(e) => setBAddress(e.target.value)} placeholder="حي السلام 1، السويس" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "مدير الفرع" : "Branch Manager"}</Label>
              <Input value={bManager} onChange={(e) => setBManager(e.target.value)} placeholder="د. يوسف محمد" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>
              {isAr ? "إلغاء" : "Cancel"}
            </Button>
            <Button
              onClick={() => {
                if (!bName.trim()) return;
                addBranch({
                  code: bCode.trim() || "BR-SUZ-NEW",
                  name: bName.trim(),
                  type: "branch",
                  address: bAddress.trim() || "السويس",
                  phone: bPhone.trim(),
                  manager: bManager.trim() || "غير معيّن",
                  status: "active",
                  posStatus: "configuring",
                  posSystem: "لم يُحدد مزوّد بعد",
                  lastSyncAt: "—",
                  webSales: 0,
                  posSales: 0,
                  posTransactions: 0,
                  webOrders: 0,
                  growthPct: 0,
                  failedRecords: 0,
                });
                setAddOpen(false);
                setBName("");
                toast.success(isAr ? "تمت إضافة الفرع بنجاح" : "Branch created");
              }}
            >
              {isAr ? "حفظ الفرع" : "Save Branch"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
