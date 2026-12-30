"use client";

import * as React from "react";
import {
  AlertTriangle,
  ArrowLeftRight,
  Pencil,
  RefreshCw,
  Store,
  Truck,
  Upload,
  LayoutGrid,
  Users,
  Boxes,
  Package,
  Plug,
  History,
} from "lucide-react";
import type { TabOption } from "@/components/shared/tab-bar";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { useAdmin } from "@/features/admin/admin-context";
import { RecordNotFound } from "@/features/admin/forms/form-page";
import {
  ConfirmDialog,
  EmptyNote,
  KpiCards,
  Panel,
  RecordHeader,
  RecordPage,
  RecordTabs,
  Row,
  type Tone,
} from "@/features/admin/forms/record-parts";
import { OrderStatusBadge } from "@/features/admin/orders/order-status-badge";
import { getUserBranchIds } from "@/features/admin/users/user-shared";
import { Link } from "@/i18n/navigation";
import { canAccessModule } from "@/lib/admin-access";
import type { AdminBranch, AdminStockStatus, AdminUserRole } from "@/types/admin";

type BranchTab = "overview" | "details" | "users" | "inventory" | "orders" | "pos" | "activity";

const BACK_PATH = "/admin/branches";

const ROLE_LABELS: Record<AdminUserRole, [string, string]> = {
  owner: ["مالك / مدير النظام", "Owner"],
  manager: ["مدير", "Manager"],
  pharmacist: ["صيدلي", "Pharmacist"],
  inventory_staff: ["موظف مخزون", "Inventory staff"],
  customer_service: ["خدمة عملاء", "Customer service"],
};

const STOCK_BADGES: Record<AdminStockStatus, { tone: Tone; ar: string; en: string }> = {
  in_stock: { tone: "success", ar: "متوفر", en: "In stock" },
  low_stock: { tone: "warning", ar: "منخفض", en: "Low" },
  out_of_stock: { tone: "destructive", ar: "نفد", en: "Out of stock" },
  in_transfer: { tone: "info", ar: "قيد النقل", en: "In transfer" },
};

// Same demo "today" / near-expiry window the inventory screen uses.
const TODAY = "2026-12-27";
const SOON = "2027-02-15";

type Activity = { id: string; at: string; kind: "pos" | "transfer" | "alert" | "change"; title: string; detail: string };

const ACTIVITY_ICONS = { pos: RefreshCw, transfer: Truck, alert: AlertTriangle, change: Pencil };

export function AdminBranchDetailsView({ branchId }: { branchId: string }) {
  const isAr = useLocale() === "ar";
  const { branches } = useAdmin();
  const branch = branches.find((item) => item.id === branchId);
  if (!branch) return <RecordNotFound back={{ href: BACK_PATH, label: isAr ? "إدارة الفروع" : "Branches" }} />;
  return <BranchRecord key={branch.id} branch={branch} />;
}

function BranchRecord({ branch }: { branch: AdminBranch }) {
  const isAr = useLocale() === "ar";
  const t = (ar: string, en: string) => (isAr ? ar : en);
  const { staff, branches, users, inventory, orders, transfers, posBatches, auditLog, updateBranch, triggerPosSync } = useAdmin();
  const [tab, setTab] = React.useState<BranchTab>("overview");
  const [confirmStatus, setConfirmStatus] = React.useState(false);
  const [kind, setKind] = React.useState("all");

  const active = branch.status === "active";
  const records = inventory.filter((item) => item.locationId === branch.id || item.locationName === branch.name);
  const branchOrders = orders.filter((order) => order.branchId === branch.id || order.branchName === branch.name);
  const branchTransfers = transfers.filter((item) => item.fromLocation === branch.name || item.toLocation === branch.name);
  const openTransfers = branchTransfers.filter((item) => !["completed", "rejected", "cancelled"].includes(item.status));
  const incoming = openTransfers.filter((item) => item.toLocation === branch.name).length;
  const batches = posBatches.filter((item) => item.branchCode === branch.code);
  const assigned = users.filter((user) => getUserBranchIds(user.branches, branches).includes(branch.id));
  const low = records.filter((item) => item.status === "low_stock" || item.status === "out_of_stock");
  const availability = records.length ? (records.filter((item) => item.availableQty > 0).length / records.length) * 100 : 0;
  const awaiting = branchOrders.filter((order) => ["preparing", "consolidating", "allocating"].includes(order.status)).length;
  const hours = `${branch.openTime ?? "08:30"} - ${branch.closeTime ?? "00:00"}`;
  const can = (moduleId: Parameters<typeof canAccessModule>[1]) => canAccessModule(staff.role, moduleId);
  const editPath = `/admin/branches/${branch.id}/edit`;

  const activity: Activity[] = [
    ...auditLog
      .filter((entry) => entry.branch === branch.name || entry.target === branch.id || entry.target === branch.name)
      .map((entry) => ({ id: entry.id, at: entry.timestamp, kind: "change" as const, title: entry.action, detail: entry.actor })),
    ...batches.map((batch) => ({
      id: batch.id,
      at: batch.timestamp,
      kind: "pos" as const,
      title: t("مزامنة POS الخارجي", "External POS sync"),
      detail: t(`${batch.successCount} سجل مستورد، ${batch.failedCount} فاشل`, `${batch.successCount} imported, ${batch.failedCount} failed`),
    })),
    ...branchTransfers.map((item) => ({
      id: item.id,
      at: item.createdAt,
      kind: "transfer" as const,
      title: `${t("تحويل مخزون", "Stock transfer")} ${item.reference}`,
      detail: `${item.fromLocation} ← ${item.toLocation}`,
    })),
    ...(low.length
      ? [{
          id: "low",
          at: branch.lastSyncAt,
          kind: "alert" as const,
          title: t("تنبيه انخفاض المخزون", "Low stock alert"),
          detail: t(`${low.length} أصناف وصلت تحت الحد الأدنى`, `${low.length} items below minimum`),
        }]
      : []),
  ].sort((a, b) => b.at.localeCompare(a.at));

  const tabs: TabOption<BranchTab>[] = [
    { id: "overview", icon: LayoutGrid, label: t("نظرة عامة", "Overview") },
    { id: "details", icon: Store, label: t("بيانات الفرع", "Details") },
    { id: "users", icon: Users, label: t("المستخدمون والصلاحيات", "Users & access") },
    { id: "inventory", icon: Boxes, label: t("ملخص المخزون", "Stock") },
    { id: "orders", icon: Package, label: t("ملخص الطلبات", "Orders") },
    { id: "pos", icon: Plug, label: t("تكامل نقاط البيع POS", "POS") },
    { id: "activity", icon: History, label: t("سجل النشاط", "Activity") },
  ];

  const activityList = (entries: Activity[]) =>
    entries.length ? (
      entries.map((entry) => {
        const Icon = ACTIVITY_ICONS[entry.kind];
        return (
          <div key={`${entry.kind}-${entry.id}`} className="flex items-start justify-between gap-3 rounded-lg border border-border bg-background p-3 text-xs">
            <div className="flex items-start gap-2">
              <Icon className={entry.kind === "alert" ? "size-4 shrink-0 text-warning" : "size-4 shrink-0 text-info"} />
              <div>
                <p className="font-semibold text-foreground">{entry.title}</p>
                <p className="text-muted-foreground">{entry.detail}</p>
              </div>
            </div>
            <bdi className="text-muted-foreground">{entry.at}</bdi>
          </div>
        );
      })
    ) : (
      <p className="py-4 text-center text-xs text-muted-foreground">{t("لا يوجد نشاط مسجل.", "No activity yet.")}</p>
    );

  const banner = (text: string, action?: React.ReactNode) => (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-info bg-info/10 p-3 text-xs text-foreground">
      <p className="max-w-3xl">{text}</p>
      {action}
    </div>
  );

  return (
    <Tabs value={tab} onValueChange={(value) => setTab(value as BranchTab)}>
      <RecordPage>
        <RecordHeader
          back={{ href: BACK_PATH, label: t("إدارة الفروع", "Branches") }}
          leading={
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
              <Store className="size-5" />
            </span>
          }
          title={branch.name}
          badges={
            <>
              <Badge variant="info">{branch.type === "warehouse" ? t("مخزن مركزي", "Central warehouse") : t("فرع صيدلية", "Pharmacy branch")}</Badge>
              <Badge variant={active ? "success" : "outline"}>{active ? t("نشط", "Active") : t("معطل مؤقتاً", "Suspended")}</Badge>
              <Badge variant="outline"><bdi className="font-mono">{branch.code}</bdi></Badge>
            </>
          }
          subtitle={
            <>
              <span>{branch.address}</span>
              <span>{t("هاتف", "Phone")} <bdi>{branch.phone}</bdi></span>
              <span>{t("المدير المعين", "Manager")}: {branch.manager}</span>
            </>
          }
          actions={
            <>
              <Button asChild size="sm" variant="outline">
                <Link href={editPath}>
                  <Pencil />
                  {t("تعديل الفرع", "Edit branch")}
                </Link>
              </Button>
              <Button size="sm" variant="outline" onClick={() => setConfirmStatus(true)}>
                {active ? t("تعطيل مؤقت", "Suspend") : t("إعادة التفعيل", "Activate")}
              </Button>
              {can("inventory") ? (
                <Button asChild size="sm">
                  <Link href="/admin/inventory?tab=stock">{t("فتح وحدة المخزون", "Open inventory")}</Link>
                </Button>
              ) : null}
            </>
          }
        >
          <RecordTabs tabs={tabs} />
        </RecordHeader>

        <TabsContent value="overview" className="flex flex-col gap-4">
          <KpiCards
            items={[
              { label: t("طلبات الموقع المرتبطة", "Website orders"), value: branch.webOrders, tone: "primary", hint: t("طلبات إلكترونية فقط", "Online only") },
              { label: t("مبيعات POS الخارجي", "External POS sales"), value: `${branch.posSales.toLocaleString("en")} ${t("ج.م", "EGP")}`, hint: t("مستوردة من نظام POS", "Imported from POS") },
              { label: t("توفر المخزون", "Availability"), value: `${availability.toFixed(1)}%`, tone: "success", hint: t(`${records.length} صنف مسجل`, `${records.length} records`) },
              { label: t("منتجات منخفضة المخزون", "Low stock"), value: low.length, tone: "warning", hint: t("تحت الحد الأدنى", "Below minimum") },
              { label: t("تحويلات معلقة", "Open transfers"), value: openTransfers.length, tone: "info", hint: t(`${incoming} وارد • ${openTransfers.length - incoming} صادر`, `${incoming} in • ${openTransfers.length - incoming} out`) },
              { label: t("طلبات بانتظار التجهيز", "Awaiting preparation"), value: awaiting, hint: t("شحنة واحدة لكل طلب", "One shipment per order") },
            ]}
          />
          <div className="grid items-start gap-4 lg:grid-cols-2">
            <Panel title={t("معلومات الفرع", "Branch information")}>
              <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                <Row label={t("العنوان", "Address")}>{branch.address}</Row>
                <Row label={t("رقم التواصل", "Phone")}><bdi>{branch.phone}</bdi></Row>
                <Row label={t("ساعات العمل", "Hours")}><bdi>{hours}</bdi></Row>
                <Row label={t("المدير المعين", "Manager")}>{branch.manager}</Row>
                <Row label={t("آخر تحديث", "Last update")}><bdi>{branch.lastSyncAt}</bdi></Row>
              </div>
              {branch.notes ? <p className="text-xs text-muted-foreground">{t("ملاحظات تشغيلية: ", "Notes: ")}{branch.notes}</p> : null}
            </Panel>
            <Panel
              title={t("السجل الزمني لنشاط الفرع", "Branch activity")}
              aside={<Button variant="link" size="xs" onClick={() => setTab("activity")}>{t("عرض السجل الكامل", "Full history")}</Button>}
            >
              {activityList(activity.slice(0, 4))}
            </Panel>
          </div>
        </TabsContent>

        <TabsContent value="details">
          <div className="grid items-start gap-4 lg:grid-cols-3">
            <Panel
              className="lg:col-span-2"
              title={t("البيانات التعريفية والموقع", "Identity and location")}
              aside={<Link href={editPath} className="text-xs font-semibold text-info hover:underline">{t("تعديل البيانات", "Edit")}</Link>}
            >
              <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                <Row label={t("اسم الفرع", "Name")}>{branch.name}</Row>
                <Row label={t("كود الفرع", "Code")}><bdi className="font-mono">{branch.code}</bdi></Row>
                <Row label={t("نوع الموقع", "Type")}>{branch.type === "warehouse" ? t("مخزن مركزي", "Central warehouse") : t("فرع صيدلية", "Pharmacy branch")}</Row>
                <Row label={t("المحافظة / المدينة", "City")}>{branch.district ?? t("السويس", "Suez")}</Row>
                <Row label={t("العنوان الكامل", "Full address")}>{branch.address}</Row>
                <Row label={t("رقم الهاتف", "Phone")}><bdi>{branch.phone}</bdi></Row>
                <Row label={t("هاتف بديل", "Other phone")}><bdi>{branch.altPhone || "—"}</bdi></Row>
                <Row label={t("البريد الإلكتروني", "Email")}><bdi>{branch.email || "—"}</bdi></Row>
              </div>
            </Panel>
            <Panel title={t("ساعات العمل والإعدادات", "Hours and settings")}>
              <Row label={t("ساعات العمل", "Hours")}><bdi>{hours}</bdi></Row>
              <Row label={t("أيام العمل", "Days")}>{branch.workingDays ?? t("يومياً (السبت - الجمعة)", "Every day")}</Row>
              <Row label={t("المدير المعين", "Manager")}>{branch.manager}</Row>
              <Row label={t("إعداد الحد الأدنى", "Minimum stock")}>{branch.minStockPolicy ?? t("مخصص لكل منتج بالفرع", "Set per product")}</Row>
              <Row label={t("تفضيلات الإشعارات", "Notifications")}>{branch.alerts?.join("، ") || t("الافتراضية", "Default")}</Row>
              <Row label={t("ملاحظات تشغيلية", "Notes")}>{branch.notes || "—"}</Row>
            </Panel>
          </div>
        </TabsContent>

        <TabsContent value="users" className="flex flex-col gap-4">
          {banner(
            t(
              "تُدار الأدوار والصلاحيات مركزياً من وحدة المستخدمين والصلاحيات. يمكن للموظف الوصول لفرع واحد أو أكثر.",
              "Roles and permissions are managed in Users. A staff member can have one branch or several.",
            ),
            can("users") ? (
              <Button asChild size="sm">
                <Link href="/admin/users">{t("إسناد موظف حالي للفرع", "Assign existing staff")}</Link>
              </Button>
            ) : undefined,
          )}
          {assigned.length ? (
            <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
              <Table className="[&_td]:whitespace-normal [&_th]:whitespace-normal">
                <TableHeader className="bg-background">
                  <TableRow>
                    <TableHead>{t("الموظف", "Staff")}</TableHead>
                    <TableHead>{t("الدور الوظيفي", "Role")}</TableHead>
                    <TableHead>{t("بيانات التواصل", "Contact")}</TableHead>
                    <TableHead>{t("الفروع المسندة", "Branches")}</TableHead>
                    <TableHead>{t("حالة الحساب", "Status")}</TableHead>
                    <TableHead>{t("آخر نشاط", "Last active")}</TableHead>
                    {can("users") ? <TableHead>{t("الإجراءات", "Actions")}</TableHead> : null}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assigned.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="text-xs font-semibold">{user.name}</TableCell>
                      <TableCell><Badge variant="outline">{ROLE_LABELS[user.role][isAr ? 0 : 1]}</Badge></TableCell>
                      <TableCell className="text-xs"><bdi>{user.phone}</bdi></TableCell>
                      <TableCell className="text-xs">{user.branches.join("، ")}</TableCell>
                      <TableCell>
                        <Badge variant={user.status === "active" ? "success" : "outline"}>
                          {user.status === "active" ? t("نشط", "Active") : t("غير نشط", "Inactive")}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs"><bdi>{user.lastLogin}</bdi></TableCell>
                      {can("users") ? (
                        <TableCell>
                          <div className="flex flex-wrap gap-2">
                            <Link href={`/admin/users/${user.id}`} className="text-xs font-semibold text-info underline">{t("الملف", "Profile")}</Link>
                            <Link href={`/admin/users/${user.id}/branch-access`} className="text-xs font-semibold text-info underline">{t("الوصول", "Access")}</Link>
                          </div>
                        </TableCell>
                      ) : null}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          ) : (
            <EmptyNote>{t("لا يوجد موظفون مسندون لهذا الفرع.", "No staff assigned to this branch.")}</EmptyNote>
          )}
        </TabsContent>

        <TabsContent value="inventory">
          <StockSummary records={records} canManage={can("inventory")} />
        </TabsContent>

        <TabsContent value="orders" className="flex flex-col gap-4">
          {banner(
            t(
              "سياسة التوصيل (السويس فقط): يُسلَّم الطلب للعميل في شحنة واحدة. عند عدم توفر كامل الأصناف في فرع واحد تُجمع النواقص من أقل عدد من الفروع قبل التجهيز.",
              "Delivery (Suez only): one shipment per order. Missing items are collected from as few branches as possible first.",
            ),
            can("orders") ? (
              <Button asChild size="sm">
                <Link href="/admin/orders?tab=list">{t("فتح وحدة الطلبات", "Open orders")}</Link>
              </Button>
            ) : undefined,
          )}
          <KpiCards
            className="xl:grid-cols-4"
            items={[
              { label: t("طلبات جديدة", "New"), value: branchOrders.filter((order) => order.status === "new").length, tone: "primary" },
              { label: t("بانتظار التجميع", "Awaiting collection"), value: branchOrders.filter((order) => order.status === "consolidating" || order.status === "allocating").length },
              { label: t("قيد التجهيز", "Preparing"), value: branchOrders.filter((order) => order.status === "preparing").length, tone: "info" },
              {
                label: t("مكتملة / تتطلب مراجعة صيدلي", "Completed / needs pharmacist"),
                value: `${branchOrders.filter((order) => order.status === "delivered").length} / ${branchOrders.filter((order) => order.status === "pending_pharmacist").length}`,
                tone: "success",
              },
            ]}
          />
          {branchOrders.length ? (
            <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
              <Table className="[&_td]:whitespace-normal [&_th]:whitespace-normal">
                <TableHeader className="bg-background">
                  <TableRow>
                    <TableHead>{t("رقم الطلب", "Order")}</TableHead>
                    <TableHead>{t("العميل", "Customer")}</TableHead>
                    <TableHead>{t("التاريخ", "Date")}</TableHead>
                    <TableHead>{t("الإجمالي", "Total")}</TableHead>
                    <TableHead>{t("الحالة", "Status")}</TableHead>
                    <TableHead>{t("مراجعة الصيدلي", "Pharmacist")}</TableHead>
                    <TableHead>{t("الإجراءات", "Actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {branchOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-mono font-semibold text-info">{order.orderNumber}</TableCell>
                      <TableCell className="text-xs">{order.customerName}</TableCell>
                      <TableCell className="text-xs"><bdi>{order.createdAt}</bdi></TableCell>
                      <TableCell className="text-xs">{order.total} {t("ج.م", "EGP")}</TableCell>
                      <TableCell><OrderStatusBadge status={order.status} isAr={isAr} /></TableCell>
                      <TableCell>
                        <Badge variant={!order.requiresRx ? "outline" : order.status === "pending_pharmacist" ? "warning" : "success"}>
                          {!order.requiresRx ? t("غير مطلوبة", "Not needed") : order.status === "pending_pharmacist" ? t("بانتظار", "Pending") : t("معتمد", "Approved")}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Link href={`/admin/orders/${order.id}`} className="text-xs font-semibold text-info underline">{t("تفاصيل الطلب", "Details")}</Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          ) : (
            <EmptyNote>{t("لا توجد طلبات لهذا الفرع.", "No orders for this branch.")}</EmptyNote>
          )}
        </TabsContent>

        <TabsContent value="pos" className="flex flex-col gap-4">
          {banner(
            t(
              "يعتمد هذا الفرع على نظام نقاط بيع خارجي (External POS). لوحة التحكم تستقبل وتزامن المبيعات فقط، تلقائياً عند توفر التكامل أو برفع ملف Excel / CSV يدوياً.",
              "This branch uses an external POS. The dashboard only receives sales, automatically or from an Excel / CSV upload.",
            ),
            can("pos") ? (
              <Button asChild size="sm">
                <Link href="/admin/pos">{t("مراقبة POS الشاملة", "POS overview")}</Link>
              </Button>
            ) : undefined,
          )}
          <div className="grid items-start gap-4 lg:grid-cols-2">
            <Panel title={t("حالة مزامنة الفرع", "Sync status")}>
              <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                <Row label={t("حالة التكامل", "Integration")}>
                  <Badge variant={branch.posStatus === "connected" ? "success" : branch.posStatus === "sync_failed" ? "destructive" : "warning"}>
                    {branch.posStatus === "connected"
                      ? t("متزامن", "Connected")
                      : branch.posStatus === "sync_failed"
                        ? t("فشلت المزامنة", "Sync failed")
                        : branch.posStatus === "manual_only"
                          ? t("رفع يدوي", "Manual upload")
                          : t("غير مهيأ", "Not set up")}
                  </Badge>
                </Row>
                <Row label={t("نظام POS", "System")}>{branch.posSystem}</Row>
                <Row label={t("آخر مزامنة ناجحة", "Last success")}><bdi>{branch.lastSyncAt}</bdi></Row>
                <Row label={t("آخر محاولة", "Last attempt")}><bdi>{batches[0]?.timestamp ?? "—"}</bdi></Row>
                <Row label={t("سجلات مستوردة", "Imported records")}>{batches[0]?.successCount ?? 0}</Row>
                <Row label={t("سجلات فاشلة", "Failed records")}>{branch.failedRecords}</Row>
              </div>
              {can("pos") ? (
                <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border bg-background p-4 text-xs text-muted-foreground">
                  <Upload className="size-5 text-primary" />
                  <p>{t("رفع ملف مبيعات يدوي (Excel / CSV)", "Upload a sales file (Excel / CSV)")}</p>
                  <Button asChild size="sm">
                    <Link href="/admin/pos?tab=manual_import">{t("اختيار ملف ورفعه", "Choose a file")}</Link>
                  </Button>
                </div>
              ) : null}
            </Panel>
            <Panel
              title={t("سجل مزامنة الفرع", "Sync log")}
              aside={
                can("pos") ? (
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => {
                      triggerPosSync(branch.id);
                      toast.success(t("تمت إعادة المحاولة", "Sync retried"));
                    }}
                  >
                    <ArrowLeftRight />
                    {t("إعادة المحاولة", "Retry")}
                  </Button>
                ) : undefined
              }
            >
              {batches.length ? (
                <Table className="[&_td]:whitespace-normal [&_th]:whitespace-normal">
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("التاريخ والوقت", "When")}</TableHead>
                      <TableHead>{t("الطريقة", "Method")}</TableHead>
                      <TableHead>{t("المستورد", "Imported")}</TableHead>
                      <TableHead>{t("الفاشل", "Failed")}</TableHead>
                      <TableHead>{t("الحالة", "Status")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {batches.map((batch) => (
                      <TableRow key={batch.id}>
                        <TableCell className="text-xs"><bdi>{batch.timestamp}</bdi></TableCell>
                        <TableCell className="text-xs">{batch.method === "auto_sync" ? t("مزامنة تلقائية", "Automatic") : t("رفع ملف", "File upload")}</TableCell>
                        <TableCell className="text-xs">{batch.successCount}</TableCell>
                        <TableCell className="text-xs">{batch.failedCount}</TableCell>
                        <TableCell>
                          <Badge variant={batch.status === "completed" ? "success" : batch.status === "failed" ? "destructive" : "warning"}>
                            {batch.status === "completed" ? t("ناجحة", "Done") : batch.status === "failed" ? t("فاشلة", "Failed") : t("جزئية", "Partial")}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="py-4 text-center text-xs text-muted-foreground">{t("لا توجد مزامنات لهذا الفرع.", "No syncs for this branch.")}</p>
              )}
            </Panel>
          </div>
        </TabsContent>

        <TabsContent value="activity">
          <Panel
            title={t("سجل النشاط والتنبيهات التشغيلية للفرع", "Activity and operational alerts")}
            aside={
              <Select value={kind} onValueChange={setKind}>
                <SelectTrigger className="w-40" aria-label={t("نوع الحدث", "Event type")}><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("جميع الأحداث", "All events")}</SelectItem>
                  <SelectItem value="pos">POS</SelectItem>
                  <SelectItem value="transfer">{t("التحويلات", "Transfers")}</SelectItem>
                  <SelectItem value="alert">{t("التنبيهات", "Alerts")}</SelectItem>
                  <SelectItem value="change">{t("التعديلات", "Changes")}</SelectItem>
                </SelectContent>
              </Select>
            }
          >
            {activityList(activity.filter((entry) => kind === "all" || entry.kind === kind))}
          </Panel>
        </TabsContent>

        <ConfirmDialog
          open={confirmStatus}
          destructive={active}
          title={active ? t("تعطيل الفرع مؤقتاً", "Suspend branch") : t("إعادة تفعيل الفرع", "Activate branch")}
          description={
            active
              ? t(`لن يستقبل ${branch.name} طلبات جديدة حتى إعادة تفعيله.`, `${branch.name} will not take new orders until reactivated.`)
              : t(`إعادة تفعيل ${branch.name}.`, `Reactivate ${branch.name}.`)
          }
          confirmLabel={t("تأكيد", "Confirm")}
          onClose={() => setConfirmStatus(false)}
          onConfirm={() => {
            updateBranch(branch.id, { status: active ? "suspended" : "active" });
            toast.success(t("تم تحديث حالة الفرع", "Branch status updated"));
          }}
        />
      </RecordPage>
    </Tabs>
  );
}

function StockSummary({ records, canManage }: { records: ReturnType<typeof useAdmin>["inventory"]; canManage: boolean }) {
  const isAr = useLocale() === "ar";
  const t = (ar: string, en: string) => (isAr ? ar : en);
  const [search, setSearch] = React.useState("");
  const [category, setCategory] = React.useState("all");
  const [status, setStatus] = React.useState("all");
  const sum = (pick: (record: (typeof records)[number]) => number) => records.reduce((total, record) => total + pick(record), 0);
  const rows = records.filter((record) => {
    if (category !== "all" && record.category !== category) return false;
    if (status !== "all" && record.status !== status) return false;
    const q = search.trim().toLowerCase();
    return !q || record.productName.toLowerCase().includes(q) || record.barcode.includes(q);
  });

  return (
    <div className="flex flex-col gap-4">
      <KpiCards
        className="xl:grid-cols-7"
        items={[
          { label: t("إجمالي المنتجات", "Products"), value: records.length },
          { label: t("الكميات المتاحة", "Available"), value: sum((r) => r.availableQty).toLocaleString("en"), tone: "success" },
          { label: t("الكميات المحجوزة", "Reserved"), value: sum((r) => r.reservedQty).toLocaleString("en"), tone: "primary" },
          { label: t("قيد النقل", "In transfer"), value: sum((r) => r.inTransferQty).toLocaleString("en"), tone: "info" },
          { label: t("منخفضة المخزون", "Low stock"), value: records.filter((r) => r.status === "low_stock").length, tone: "warning" },
          { label: t("قريبة الانتهاء", "Near expiry"), value: records.filter((r) => r.expiryDate >= TODAY && r.expiryDate < SOON).length, tone: "warning" },
          { label: t("منتهية الصلاحية", "Expired"), value: records.filter((r) => r.expiryDate < TODAY).length, tone: "destructive" },
        ]}
      />
      <Card className="gap-3 rounded-xl border border-border bg-card p-4">
        <p className="text-xs text-muted-foreground">
          {t("للعرض والمتابعة السريعة. لتنفيذ العمليات انتقل إلى وحدة إدارة المخزون.", "A quick view. Use inventory management to make changes.")}
        </p>
        {canManage ? (
          <div className="flex flex-wrap gap-2">
            {[
              ["stock", t("إدارة المخزون الكاملة", "All stock")],
              ["transfers", t("تحويلات المخزون", "Transfers")],
              ["adjustments", t("تسويات المخزون", "Adjustments")],
              ["counts", t("جرد المخزون", "Counts")],
            ].map(([key, label], index) => (
              <Button key={key} asChild size="xs" variant={index === 0 ? "default" : "outline"}>
                <Link href={`/admin/inventory?tab=${key}`}>{label}</Link>
              </Button>
            ))}
          </div>
        ) : null}
        <div className="flex flex-wrap gap-3 border-t border-border pt-3">
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="min-w-48 flex-1"
            placeholder={t("بحث باسم المنتج أو الباركود...", "Product name or barcode...")}
            aria-label={t("بحث", "Search")}
          />
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-44" aria-label={t("التصنيف", "Category")}><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("التصنيف: الكل", "Category: all")}</SelectItem>
              {[...new Set(records.map((record) => record.category))].map((value) => (
                <SelectItem key={value} value={value}>{value}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-44" aria-label={t("حالة المخزون", "Stock status")}><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("حالة المخزون: الكل", "Status: all")}</SelectItem>
              {(Object.keys(STOCK_BADGES) as AdminStockStatus[]).map((key) => (
                <SelectItem key={key} value={key}>{STOCK_BADGES[key][isAr ? "ar" : "en"]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Card>
      {rows.length ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <Table className="[&_td]:whitespace-normal [&_th]:whitespace-normal">
            <TableHeader className="bg-background">
              <TableRow>
                <TableHead>{t("المنتج", "Product")}</TableHead>
                <TableHead>{t("الباركود", "Barcode")}</TableHead>
                <TableHead>{t("التصنيف", "Category")}</TableHead>
                <TableHead>{t("المتاح", "Available")}</TableHead>
                <TableHead>{t("المحجوز", "Reserved")}</TableHead>
                <TableHead>{t("الحد الأدنى", "Minimum")}</TableHead>
                <TableHead>{t("حالة المخزون", "Status")}</TableHead>
                <TableHead>{t("الصلاحية", "Expiry")}</TableHead>
                {canManage ? <TableHead>{t("الإجراءات", "Actions")}</TableHead> : null}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((record) => (
                <TableRow key={record.id}>
                  <TableCell className="text-xs font-semibold">{record.productName}</TableCell>
                  <TableCell className="font-mono text-xs">{record.barcode}</TableCell>
                  <TableCell className="text-xs">{record.category}</TableCell>
                  <TableCell className="text-xs">{record.availableQty}</TableCell>
                  <TableCell className="text-xs">{record.reservedQty}</TableCell>
                  <TableCell className="text-xs">{record.minThreshold}</TableCell>
                  <TableCell><Badge variant={STOCK_BADGES[record.status].tone}>{STOCK_BADGES[record.status][isAr ? "ar" : "en"]}</Badge></TableCell>
                  <TableCell>
                    <Badge variant={record.expiryDate < TODAY ? "destructive" : record.expiryDate < SOON ? "warning" : "success"}>
                      <bdi>{record.expiryDate}</bdi>
                    </Badge>
                  </TableCell>
                  {canManage ? (
                    <TableCell>
                      <Link href={`/admin/inventory/stock/${record.id}`} className="text-xs font-semibold text-info underline">{t("عرض في المخزون", "View")}</Link>
                    </TableCell>
                  ) : null}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : (
        <EmptyNote>{t("لا توجد أصناف مطابقة في هذا الفرع.", "No matching stock in this branch.")}</EmptyNote>
      )}
    </div>
  );
}
