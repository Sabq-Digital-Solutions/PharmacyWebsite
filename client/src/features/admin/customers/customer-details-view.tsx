"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  MessageSquarePlus,
  Plus,
  Search,
  TriangleAlert,
  LayoutGrid,
  User,
  MapPin,
  Package,
  ShieldCheck,
  History,
  StickyNote,
} from "lucide-react";
import type { TabOption } from "@/components/shared/tab-bar";
import { useLocale } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useAdmin, useAdminState } from "@/features/admin/admin-context";
import {
  customerIdentityShape,
  getCustomerAddresses,
  INITIAL_CUSTOMER_NOTES,
  INITIAL_FOLLOWUPS,
  type CustomerNote,
  type FollowUpTask,
} from "@/features/admin/customers/customer-shared";
import { SelectField, TextareaField, TextField } from "@/features/admin/forms/form-fields";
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
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { AdminCustomer, AdminCustomerAddress, AdminInsuranceStatus, AdminOrder } from "@/types/admin";

type ProfileTab = "overview" | "personal" | "addresses" | "orders" | "insurance" | "activity" | "notes";

const BACK_PATH = "/admin/customers?tab=directory";

export const CLAIM_BADGES: Record<AdminInsuranceStatus, { tone: Tone; ar: string; en: string }> = {
  pending_review: { tone: "warning", ar: "قيد المراجعة", en: "Pending review" },
  under_review: { tone: "info", ar: "تحت المراجعة", en: "Under review" },
  needs_info: { tone: "warning", ar: "بانتظار استكمال البيانات", en: "Needs information" },
  approved: { tone: "success", ar: "تمت الموافقة (داخلياً)", en: "Approved (internally)" },
  rejected: { tone: "destructive", ar: "مرفوض", en: "Rejected" },
};

const openClaim = (status: AdminInsuranceStatus) => status !== "approved" && status !== "rejected";

function paymentState(order: AdminOrder, t: (ar: string, en: string) => string): { label: string; tone: Tone } {
  if (order.paymentMethod === "visa") return { label: t("مدفوع", "Paid"), tone: "success" };
  if (order.status === "delivered") return { label: t("تم التحصيل", "Collected"), tone: "success" };
  return { label: t("عند الاستلام", "On delivery"), tone: "warning" };
}

function deliveryState(order: AdminOrder, t: (ar: string, en: string) => string) {
  if (order.status === "delivered") return t("تم التسليم", "Delivered");
  if (order.status === "out_for_delivery") return t("خرج للتوصيل", "Out for delivery");
  if (order.status === "cancelled" || order.status === "returned") return "—";
  return t("لم يُشحن بعد", "Not shipped yet");
}

export function AdminCustomerDetailsView({ customerId }: { customerId: string }) {
  const isAr = useLocale() === "ar";
  const { customers } = useAdmin();
  const customer = customers.find((item) => item.id === customerId);
  if (!customer) {
    return <RecordNotFound back={{ href: BACK_PATH, label: isAr ? "دليل العملاء" : "Customer directory" }} />;
  }
  return customer.type === "guest" ? <GuestDetails customer={customer} /> : <CustomerProfile customer={customer} />;
}

function useCustomerRecords(customer: AdminCustomer) {
  const { orders, insuranceClaims } = useAdmin();
  return {
    orders: orders.filter((order) => order.customerPhone === customer.phone),
    claims: insuranceClaims.filter((claim) => claim.customerPhone === customer.phone),
  };
}

function CustomerProfile({ customer }: { customer: AdminCustomer }) {
  const isAr = useLocale() === "ar";
  const t = (ar: string, en: string) => (isAr ? ar : en);
  const { staff, auditLog, updateCustomer } = useAdmin();
  const { orders, claims } = useCustomerRecords(customer);
  const [allNotes, setNotes] = useAdminState<Record<string, CustomerNote[]>>("customers.notes", INITIAL_CUSTOMER_NOTES);
  const [followUps] = useAdminState<FollowUpTask[]>("customers.followUps", INITIAL_FOLLOWUPS);
  const notes = allNotes[customer.id] ?? [];
  const addresses = getCustomerAddresses(customer);
  const [tab, setTab] = React.useState<ProfileTab>("overview");
  const [confirmStatus, setConfirmStatus] = React.useState(false);
  const active = customer.status === "active";

  const cancelled = orders.filter((order) => order.status === "cancelled" || order.status === "returned").length;
  const inProgress = orders.filter((order) => !["delivered", "cancelled", "returned"].includes(order.status)).length;
  const activeClaims = claims.filter((claim) => openClaim(claim.status));
  const defaultAddress = addresses.find((address) => address.isDefault) ?? addresses[0];
  const money = (value: number) => `${value.toLocaleString("en")} ${t("ج.م", "EGP")}`;

  const tabs: TabOption<ProfileTab>[] = [
    { id: "overview", icon: LayoutGrid, label: t("نظرة عامة", "Overview") },
    { id: "personal", icon: User, label: t("البيانات الشخصية", "Personal details") },
    { id: "addresses", icon: MapPin, label: `${t("العناوين", "Addresses")} (${addresses.length})` },
    { id: "orders", icon: Package, label: `${t("سجل الطلبات", "Orders")} (${orders.length})` },
    { id: "insurance", icon: ShieldCheck, label: `${t("طلبات التأمين", "Insurance")} (${claims.length})` },
    { id: "activity", icon: History, label: t("سجل النشاط", "Activity") },
    { id: "notes", icon: StickyNote, label: `${t("الملاحظات الداخلية", "Internal notes")} (${notes.length})` },
  ];

  const headings: Record<Exclude<ProfileTab, "overview">, [string, string]> = {
    personal: [
      t("البيانات الشخصية", "Personal details"),
      t("تعديل الحقول المسموحة حسب الصلاحية، مع تسجيل التعديل في سجل التدقيق.", "Edit the allowed fields; every change is logged."),
    ],
    addresses: [
      t("العناوين المسجلة (السويس فقط)", "Saved addresses (Suez only)"),
      t("التوصيل داخل محافظة السويس فقط. تعديل العنوان هنا لا يغيّر عنوان الطلبات السابقة.", "Delivery is inside Suez only. Editing an address does not change past orders."),
    ],
    orders: [
      t("سجل الطلبات (طلبات الموقع فقط)", "Order history (website orders)"),
      t("كل طلب مرتبط بصفحة تفاصيله في إدارة الطلبات.", "Each order links to its page in order management."),
    ],
    insurance: [
      t("طلبات التأمين المرتبطة", "Linked insurance requests"),
      t("المراجعة يدوية من خدمة العملاء. الموافقة الداخلية لا تعني اعتماد شركة التأمين.", "Review is manual. An internal approval is not the insurer's approval."),
    ],
    activity: [
      t("السجل الزمني للنشاط", "Activity timeline"),
      t("الطلبات والتأمين والمتابعة في جدول زمني واحد بروابط للسجلات الأصلية.", "Orders, insurance and follow-ups in one timeline."),
    ],
    notes: [
      t("الملاحظات الداخلية", "Internal notes"),
      t("للموظفين فقط، ولا تظهر للعميل.", "Staff only. The customer never sees them."),
    ],
  };

  return (
    <Tabs value={tab} onValueChange={(value) => setTab(value as ProfileTab)}>
      <RecordPage>
        <RecordHeader
          back={{ href: BACK_PATH, label: t("دليل العملاء", "Customer directory") }}
          leading={
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold text-primary">
              {customer.name.trim().charAt(0)}
            </span>
          }
          title={tab === "overview" ? customer.name : `${customer.name} — ${headings[tab][0]}`}
          badges={
            tab === "overview" ? (
              <>
                <Badge variant="info">{t("عميل مسجل", "Registered customer")}</Badge>
                <Badge variant={active ? "success" : "outline"}>{active ? t("نشط", "Active") : t("غير نشط", "Inactive")}</Badge>
              </>
            ) : undefined
          }
          subtitle={
            tab === "overview" ? (
              <>
                <span>{t("المعرف", "ID")}: <bdi className="font-mono">{customer.id}</bdi></span>
                <span>{t("الجوال", "Mobile")}: <bdi className="font-mono">{customer.phone}</bdi></span>
                <span>{t("البريد", "Email")}: <bdi>{customer.email}</bdi></span>
                <span>{t("تاريخ التسجيل", "Joined")}: <bdi>{customer.joinedAt}</bdi></span>
              </>
            ) : (
              headings[tab][1]
            )
          }
          actions={
            tab === "overview" ? (
              <>
                <Button size="sm" variant="outline" onClick={() => setTab("notes")}>{t("إضافة ملاحظة داخلية", "Add internal note")}</Button>
                <Button asChild size="sm" variant="outline">
                  <Link href={`/admin/customers/${customer.id}/edit`}>{t("تعديل الملف", "Edit profile")}</Link>
                </Button>
                <Button size="sm" variant={active ? "destructive" : "success"} onClick={() => setConfirmStatus(true)}>
                  {active ? t("تعطيل الحساب", "Deactivate") : t("تفعيل الحساب", "Activate")}
                </Button>
              </>
            ) : tab === "addresses" ? (
              <Button asChild size="sm">
                <Link href={`/admin/customers/${customer.id}/addresses/new`}>
                  <Plus />
                  {t("إضافة عنوان جديد", "Add address")}
                </Link>
              </Button>
            ) : undefined
          }
        >
          <RecordTabs tabs={tabs} />
        </RecordHeader>

        <TabsContent value="overview" className="flex flex-col gap-4">
          <KpiCards
            items={[
              { label: t("إجمالي الطلبات", "Orders"), value: customer.ordersCount },
              { label: t("الطلبات المكتملة", "Completed"), value: Math.max(customer.ordersCount - cancelled - inProgress, 0), tone: "success" },
              { label: t("الطلبات الملغاة", "Cancelled"), value: cancelled, tone: "destructive" },
              { label: t("إجمالي قيمة الطلبات", "Total value"), value: money(customer.totalSpent), tone: "primary" },
              { label: t("تاريخ آخر طلب", "Last order"), value: <bdi className="text-sm">{customer.lastOrderAt}</bdi> },
              { label: t("طلبات تأمين نشطة", "Open insurance requests"), value: activeClaims.length },
            ]}
          />
          <div className="grid items-start gap-4 lg:grid-cols-3">
            <Panel
              className="lg:col-span-2"
              title={t("أحدث طلبات الموقع", "Latest website orders")}
              aside={<Button variant="link" size="xs" onClick={() => setTab("orders")}>{t("عرض جميع الطلبات", "All orders")}</Button>}
            >
              {orders.length ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("رقم الطلب", "Order")}</TableHead>
                      <TableHead>{t("التاريخ", "Date")}</TableHead>
                      <TableHead>{t("الإجمالي", "Total")}</TableHead>
                      <TableHead>{t("الدفع", "Payment")}</TableHead>
                      <TableHead>{t("الحالة", "Status")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.slice(0, 5).map((order) => (
                      <TableRow key={order.id}>
                        <TableCell>
                          <Link href={`/admin/orders/${order.id}`} className="font-mono font-semibold text-info hover:underline">{order.orderNumber}</Link>
                        </TableCell>
                        <TableCell className="text-xs"><bdi>{order.createdAt}</bdi></TableCell>
                        <TableCell className="text-xs">{money(order.total)}</TableCell>
                        <TableCell className="text-xs uppercase">{order.paymentMethod}</TableCell>
                        <TableCell><OrderStatusBadge status={order.status} isAr={isAr} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="py-6 text-center text-xs text-muted-foreground">{t("لا توجد طلبات موقع حديثة.", "No recent website orders.")}</p>
              )}
            </Panel>
            <Panel title={t("العنوان الافتراضي وطلب التأمين النشط", "Default address & open insurance")}>
              {defaultAddress ? (
                <div className="flex flex-col gap-1 rounded-lg border border-border bg-background p-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-foreground">{defaultAddress.label} ({t("الافتراضي", "default")})</span>
                    <Badge variant="info">{t("السويس", "Suez")}</Badge>
                  </div>
                  <p className="text-muted-foreground">
                    {defaultAddress.district}، {defaultAddress.street}، {t("عمارة", "Bldg")} {defaultAddress.building} {defaultAddress.floor}
                  </p>
                </div>
              ) : null}
              {activeClaims.slice(0, 1).map((claim) => (
                <Link
                  key={claim.id}
                  href={`/admin/customers/claims/${claim.id}`}
                  className="flex flex-col gap-1 rounded-lg border border-warning bg-warning/10 p-3 text-xs"
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-bold text-foreground">{t("طلب تأمين", "Insurance request")} <bdi>#{claim.reference}</bdi></span>
                    <Badge variant={CLAIM_BADGES[claim.status].tone}>{CLAIM_BADGES[claim.status][isAr ? "ar" : "en"]}</Badge>
                  </span>
                  <span className="text-muted-foreground">
                    {t("شركة التأمين المدخلة", "Stated insurer")}: {claim.provider} • {claim.documentsCount} {t("مستندات مرفوعة", "documents")}
                  </span>
                </Link>
              ))}
              {!activeClaims.length ? (
                <p className="text-xs text-muted-foreground">{t("لا يوجد طلب تأمين نشط.", "No open insurance request.")}</p>
              ) : null}
            </Panel>
          </div>
        </TabsContent>

        <TabsContent value="personal">
          <div className="grid items-start gap-4 lg:grid-cols-3">
            <PersonalForm key={`${customer.id}-${customer.status}`} customer={customer} />
            <Panel title={t("سجل تعديلات البيانات", "Change history")}>
              <p className="text-xs text-muted-foreground">
                {t("كل تعديل يُسجَّل تلقائياً باسم الموظف. لا يمكن تغيير بيانات دخول العميل من لوحة التحكم.", "Every change is logged with the staff name. Sign-in details cannot be changed here.")}
              </p>
              {auditLog
                .filter((entry) => entry.module === "العملاء" && entry.target === customer.name)
                .map((entry) => (
                  <div key={entry.id} className="rounded-lg border border-border bg-background p-3 text-xs">
                    <div className="flex items-center justify-between gap-2 text-muted-foreground">
                      <span>{entry.actor}</span>
                      <bdi>{entry.timestamp}</bdi>
                    </div>
                    <p className="mt-1 text-foreground">{entry.action}</p>
                  </div>
                ))}
            </Panel>
          </div>
        </TabsContent>

        <TabsContent value="addresses">
          <AddressCards
            customer={customer}
            addresses={addresses}
            onChange={(next) =>
              updateCustomer(customer.id, {
                addresses: next,
                district: next.find((item) => item.isDefault)?.district ?? customer.district,
              })
            }
          />
        </TabsContent>

        <TabsContent value="orders">
          <OrdersTable orders={orders} money={money} />
        </TabsContent>

        <TabsContent value="insurance">
          {claims.length ? (
            <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
              <Table className="[&_td]:whitespace-normal [&_th]:whitespace-normal">
                <TableHeader className="bg-background">
                  <TableRow>
                    <TableHead>{t("رقم طلب التأمين", "Request")}</TableHead>
                    <TableHead>{t("الطلب المرتبط", "Order")}</TableHead>
                    <TableHead>{t("اسم الجهة (حسب إدخال العميل)", "Insurer (as entered)")}</TableHead>
                    <TableHead>{t("المستندات", "Documents")}</TableHead>
                    <TableHead>{t("تاريخ التقديم", "Submitted")}</TableHead>
                    <TableHead>{t("حالة المراجعة اليدوية", "Manual review")}</TableHead>
                    <TableHead>{t("الإجراء", "Action")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {claims.map((claim) => (
                    <TableRow key={claim.id}>
                      <TableCell className="font-mono font-semibold text-info">{claim.reference}</TableCell>
                      <TableCell className="font-mono text-xs">{claim.linkedOrderNumber}</TableCell>
                      <TableCell className="text-xs">{claim.provider}</TableCell>
                      <TableCell className="text-xs">{claim.documentsCount}</TableCell>
                      <TableCell className="text-xs"><bdi>{claim.submittedAt}</bdi></TableCell>
                      <TableCell><Badge variant={CLAIM_BADGES[claim.status].tone}>{CLAIM_BADGES[claim.status][isAr ? "ar" : "en"]}</Badge></TableCell>
                      <TableCell>
                        <Link href={`/admin/customers/claims/${claim.id}`} className="text-xs font-semibold text-info underline">
                          {openClaim(claim.status) ? t("فتح المراجعة", "Open review") : t("عرض التفاصيل", "View")}
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          ) : (
            <EmptyNote>{t("لا توجد طلبات تأمين مسجلة لهذا العميل.", "No insurance requests for this customer.")}</EmptyNote>
          )}
        </TabsContent>

        <TabsContent value="activity">
          <ActivityTimeline
            events={[
              ...claims.map((claim) => ({
                id: claim.id,
                at: claim.submittedAt,
                tag: t("طلب تأمين", "Insurance"),
                tone: "warning" as const,
                title: t(`تقديم طلب تأمين ${claim.reference} للطلب ${claim.linkedOrderNumber}`, `Insurance request ${claim.reference} for ${claim.linkedOrderNumber}`),
                detail: t(`${claim.documentsCount} مستندات • ${CLAIM_BADGES[claim.status].ar}`, `${claim.documentsCount} documents • ${CLAIM_BADGES[claim.status].en}`),
                href: `/admin/customers/claims/${claim.id}`,
                link: t("عرض طلب التأمين", "Open request"),
              })),
              ...followUps
                .filter((task) => task.customerPhone === customer.phone)
                .map((task) => ({
                  id: task.id,
                  at: task.dueLabel,
                  tag: t("متابعة", "Follow-up"),
                  tone: "info" as const,
                  title: `${task.id} — ${task.reason}`,
                  detail: t(`المسؤول: ${task.assignee}`, `Assignee: ${task.assignee}`),
                  href: "/admin/customers?tab=followup",
                  link: t("عرض المتابعة", "Open follow-up"),
                })),
              ...orders.map((order) => ({
                id: order.id,
                at: order.createdAt,
                tag: order.status === "delivered" ? t("طلب مكتمل", "Completed order") : t("طلب", "Order"),
                tone: "success" as const,
                title: t(`طلب ${order.orderNumber} — ${order.branchName}`, `Order ${order.orderNumber} — ${order.branchName}`),
                detail: `${t("الدفع", "Payment")}: ${order.paymentMethod.toUpperCase()} (${money(order.total)})`,
                href: `/admin/orders/${order.id}`,
                link: t("فتح الطلب", "Open order"),
              })),
            ]}
          />
        </TabsContent>

        <TabsContent value="notes">
          <NotesPanel
            notes={notes}
            claimReferences={claims.map((claim) => claim.reference)}
            customerNote={customer.notes}
            onAdd={(text, claimReference) => {
              const now = new Date();
              const at = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
              setNotes((prev) => ({
                ...prev,
                [customer.id]: [{ text, at, by: staff.name, claimReference }, ...(prev[customer.id] ?? [])],
              }));
              toast.success(t("تم حفظ الملاحظة الداخلية", "Internal note saved"));
            }}
          />
        </TabsContent>

        <ConfirmDialog
          open={confirmStatus}
          destructive={active}
          title={active ? t("تعطيل الحساب", "Deactivate account") : t("تفعيل الحساب", "Activate account")}
          description={
            active
              ? t(`لن يتمكن ${customer.name} من استخدام الحساب حتى إعادة تفعيله.`, `${customer.name} cannot use the account until it is reactivated.`)
              : t(`إعادة تفعيل حساب ${customer.name}.`, `Reactivate ${customer.name}'s account.`)
          }
          confirmLabel={t("تأكيد", "Confirm")}
          onClose={() => setConfirmStatus(false)}
          onConfirm={() => {
            updateCustomer(customer.id, { status: active ? "inactive" : "active" });
            toast.success(t("تم تحديث حالة الحساب", "Account status updated"));
          }}
        />
      </RecordPage>
    </Tabs>
  );
}

function PersonalForm({ customer }: { customer: AdminCustomer }) {
  const isAr = useLocale() === "ar";
  const t = (ar: string, en: string) => (isAr ? ar : en);
  const { customers, updateCustomer } = useAdmin();
  const schema = z.object(customerIdentityShape(customers.filter((item) => item.id !== customer.id).map((item) => item.phone)));
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: customer.name,
      phone: customer.phone,
      email: customer.email === "—" ? "" : customer.email,
      status: customer.status,
      notes: customer.notes ?? "",
    },
  });
  const { control } = form;

  return (
    <Panel className="lg:col-span-2" title={t("البيانات الأساسية", "Basic details")}>
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={form.handleSubmit((values) => {
          updateCustomer(customer.id, { ...values, email: values.email || "—" });
          form.reset(values);
          toast.success(t("تم حفظ التعديلات", "Changes saved"));
        })}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField control={control} name="name" label={t("الاسم الكامل", "Full name")} required />
          <TextField control={control} name="phone" label={t("رقم الجوال", "Mobile")} dir="ltr" inputMode="tel" required />
          <TextField control={control} name="email" label={t("البريد الإلكتروني (اختياري)", "Email (optional)")} dir="ltr" />
          <SelectField
            control={control}
            name="status"
            label={t("حالة الحساب", "Account status")}
            options={[
              { value: "active", label: t("نشط", "Active") },
              { value: "inactive", label: t("غير نشط", "Inactive") },
            ]}
          />
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="customer-id">{t("معرف العميل (للقراءة فقط)", "Customer ID (read only)")}</Label>
            <Input id="customer-id" value={customer.id} readOnly dir="ltr" className="bg-muted" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="customer-joined">{t("تاريخ التسجيل (للقراءة فقط)", "Joined (read only)")}</Label>
            <Input id="customer-joined" value={customer.joinedAt} readOnly dir="ltr" className="bg-muted" />
          </div>
        </div>
        <TextareaField control={control} name="notes" label={t("ملاحظات الحساب الإدارية", "Administrative notes")} />
        <Button type="submit" size="sm" className="self-start" disabled={!form.formState.isDirty}>
          {t("حفظ التعديلات المسموحة", "Save changes")}
        </Button>
      </form>
    </Panel>
  );
}

function AddressCards({
  customer,
  addresses,
  onChange,
}: {
  customer: AdminCustomer;
  addresses: AdminCustomerAddress[];
  onChange: (next: AdminCustomerAddress[]) => void;
}) {
  const isAr = useLocale() === "ar";
  const t = (ar: string, en: string) => (isAr ? ar : en);
  const [removing, setRemoving] = React.useState<AdminCustomerAddress | null>(null);

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      {addresses.map((address) => (
        <Card key={address.id} className={cn("gap-3 rounded-xl border bg-card p-4", address.isDefault ? "border-primary" : "border-border")}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-foreground">{address.label}</h2>
              {address.isDefault ? <Badge variant="info">{t("العنوان الافتراضي", "Default address")}</Badge> : null}
              {!address.floor ? <Badge variant="warning">{t("ناقص رقم الدور/الشقة", "Floor/flat missing")}</Badge> : null}
            </div>
            <div className="flex items-center gap-2">
              {!address.isDefault ? (
                <Button size="xs" variant="outline" onClick={() => onChange(addresses.map((item) => ({ ...item, isDefault: item.id === address.id })))}>
                  {t("تعيين كافتراضي", "Make default")}
                </Button>
              ) : null}
              <Button asChild size="xs" variant="outline">
                <Link href={`/admin/customers/${customer.id}/addresses/${address.id}`}>{t("تعديل", "Edit")}</Link>
              </Button>
              {addresses.length > 1 ? (
                <Button size="xs" variant="destructive" onClick={() => setRemoving(address)}>{t("حذف", "Delete")}</Button>
              ) : null}
            </div>
          </div>
          <div className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            <Row label={t("المستلم:", "Recipient:")}>{address.recipient}</Row>
            <Row label={t("جوال المستلم:", "Mobile:")}><bdi className="font-mono">{address.phone}</bdi></Row>
            <Row label={t("المدينة:", "City:")}>{t("السويس", "Suez")}</Row>
            <Row label={t("المنطقة:", "District:")}>{address.district}</Row>
            <Row label={t("الشارع:", "Street:")}>{address.street}</Row>
            <Row label={t("المبنى / الشقة:", "Building / flat:")}>{address.building} {address.floor}</Row>
          </div>
          {address.instructions ? (
            <p className="rounded-lg bg-background p-2 text-xs text-muted-foreground">{t("تعليمات التوصيل: ", "Instructions: ")}{address.instructions}</p>
          ) : null}
          {!address.floor ? (
            <p className="flex items-center gap-2 rounded-lg bg-warning/10 p-2 text-xs text-foreground">
              <TriangleAlert className="size-4 shrink-0 text-warning" />
              {t("استكمل رقم الدور أو الشقة قبل استخدام العنوان في الطلبات القادمة.", "Add the floor or flat before using this address again.")}
            </p>
          ) : null}
        </Card>
      ))}
      <ConfirmDialog
        open={Boolean(removing)}
        destructive
        title={t("حذف العنوان", "Delete address")}
        description={t(`حذف عنوان "${removing?.label ?? ""}" نهائياً من ملف العميل.`, `Remove "${removing?.label ?? ""}" from this customer.`)}
        confirmLabel={t("حذف", "Delete")}
        onClose={() => setRemoving(null)}
        onConfirm={() => {
          const rest = addresses.filter((item) => item.id !== removing?.id);
          onChange(rest.some((item) => item.isDefault) ? rest : rest.map((item, index) => ({ ...item, isDefault: index === 0 })));
          toast.success(t("تم حذف العنوان", "Address deleted"));
        }}
      />
    </div>
  );
}

function OrdersTable({ orders, money }: { orders: AdminOrder[]; money: (value: number) => string }) {
  const isAr = useLocale() === "ar";
  const t = (ar: string, en: string) => (isAr ? ar : en);
  const [search, setSearch] = React.useState("");
  const [state, setState] = React.useState("all");
  const [payment, setPayment] = React.useState("all");

  const rows = orders.filter((order) => {
    const done = order.status === "delivered";
    const stopped = order.status === "cancelled" || order.status === "returned";
    if (state === "open" && (done || stopped)) return false;
    if (state === "done" && !done) return false;
    if (state === "cancelled" && !stopped) return false;
    if (payment !== "all" && order.paymentMethod !== payment) return false;
    return order.orderNumber.toLowerCase().includes(search.trim().toLowerCase());
  });

  return (
    <div className="flex flex-col gap-3">
      <Card className="flex-row flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-3">
        <div className="relative min-w-48 flex-1">
          <Search className="pointer-events-none absolute inset-s-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(event) => setSearch(event.target.value)} className="ps-8" placeholder={t("ابحث برقم الطلب...", "Search by order number...")} aria-label={t("بحث", "Search")} />
        </div>
        <Select value={state} onValueChange={setState}>
          <SelectTrigger className="w-44" aria-label={t("حالة الطلب", "Order status")}><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("حالة الطلب: الكل", "Status: all")}</SelectItem>
            <SelectItem value="open">{t("جارية", "In progress")}</SelectItem>
            <SelectItem value="done">{t("مكتملة", "Completed")}</SelectItem>
            <SelectItem value="cancelled">{t("ملغاة", "Cancelled")}</SelectItem>
          </SelectContent>
        </Select>
        <Select value={payment} onValueChange={setPayment}>
          <SelectTrigger className="w-44" aria-label={t("طريقة الدفع", "Payment method")}><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("الدفع: الكل", "Payment: all")}</SelectItem>
            <SelectItem value="cod">COD</SelectItem>
            <SelectItem value="visa">Visa</SelectItem>
          </SelectContent>
        </Select>
      </Card>
      {rows.length ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <Table className="[&_td]:whitespace-normal [&_th]:whitespace-normal">
            <TableHeader className="bg-background">
              <TableRow>
                <TableHead>{t("رقم الطلب", "Order")}</TableHead>
                <TableHead>{t("التاريخ", "Date")}</TableHead>
                <TableHead>{t("الأصناف", "Items")}</TableHead>
                <TableHead>{t("الإجمالي", "Total")}</TableHead>
                <TableHead>{t("طريقة الدفع", "Method")}</TableHead>
                <TableHead>{t("حالة الدفع", "Payment")}</TableHead>
                <TableHead>{t("حالة الطلب", "Status")}</TableHead>
                <TableHead>{t("فرع التجميع", "Branch")}</TableHead>
                <TableHead>{t("التوصيل", "Delivery")}</TableHead>
                <TableHead>{t("الرابط", "Link")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-mono font-semibold text-info">{order.orderNumber}</TableCell>
                  <TableCell className="text-xs"><bdi>{order.createdAt.split(" ")[0]}</bdi></TableCell>
                  <TableCell className="text-xs">{order.itemsCount}</TableCell>
                  <TableCell className="text-xs">{money(order.total)}</TableCell>
                  <TableCell className="text-xs uppercase">{order.paymentMethod}</TableCell>
                  <TableCell><Badge variant={paymentState(order, t).tone}>{paymentState(order, t).label}</Badge></TableCell>
                  <TableCell><OrderStatusBadge status={order.status} isAr={isAr} /></TableCell>
                  <TableCell className="text-xs">{order.branchName}</TableCell>
                  <TableCell className="text-xs">{deliveryState(order, t)}</TableCell>
                  <TableCell>
                    <Link href={`/admin/orders/${order.id}`} className="text-xs font-semibold text-info underline">{t("فتح الطلب", "Open")}</Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : (
        <EmptyNote>{t("لا توجد طلبات مطابقة.", "No matching orders.")}</EmptyNote>
      )}
    </div>
  );
}

function ActivityTimeline({
  events,
}: {
  events: { id: string; at: string; tag: string; tone: Tone; title: string; detail: string; href: string; link: string }[];
}) {
  const isAr = useLocale() === "ar";
  if (!events.length) return <EmptyNote>{isAr ? "لا يوجد نشاط مسجل." : "No recorded activity."}</EmptyNote>;
  return (
    <Card className="rounded-xl border border-border bg-card p-4">
      <ol className="flex flex-col gap-4">
        {events.map((event) => (
          <li key={event.id} className="flex flex-wrap items-start justify-between gap-3 border-s-2 border-border ps-3">
            <div className="flex flex-col items-start gap-1 text-xs">
              <Badge variant={event.tone}>{event.tag}</Badge>
              <p className="font-semibold text-foreground">{event.title}</p>
              <p className="text-muted-foreground">{event.detail}</p>
            </div>
            <div className="flex flex-col items-end gap-1 text-xs">
              <bdi className="text-muted-foreground">{event.at}</bdi>
              <Link href={event.href} className="font-semibold text-info underline">{event.link}</Link>
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}

function NotesPanel({
  notes,
  claimReferences,
  customerNote,
  onAdd,
}: {
  notes: CustomerNote[];
  claimReferences: string[];
  customerNote?: string;
  onAdd: (text: string, claimReference?: string) => void;
}) {
  const isAr = useLocale() === "ar";
  const t = (ar: string, en: string) => (isAr ? ar : en);
  const [draft, setDraft] = React.useState("");
  const [claim, setClaim] = React.useState("none");

  return (
    <div className="grid items-start gap-4 lg:grid-cols-3">
      <div className="flex flex-col gap-3 lg:col-span-2">
        {notes.map((note, index) => (
          <Card key={`${note.at}-${index}`} className={cn("gap-2 rounded-xl border bg-card p-3", index === 0 ? "border-primary" : "border-border")}>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="flex flex-wrap items-center gap-2">
                <Badge variant="warning">{t("ملاحظة داخلية", "Internal note")}</Badge>
                <Badge variant="outline">{t("للموظفين فقط", "Staff only")}</Badge>
                {note.claimReference ? <Badge variant="info">{note.claimReference}</Badge> : null}
              </span>
              <bdi className="text-muted-foreground">{note.at}</bdi>
            </div>
            <p className="text-sm text-foreground">{note.text}</p>
            <p className="text-xs text-muted-foreground">{t("بواسطة: ", "By: ")}{note.by}</p>
          </Card>
        ))}
        {customerNote ? (
          <Card className="gap-2 rounded-xl border border-border bg-card p-3">
            <Badge variant="info">{t("ملاحظة الحساب الإدارية", "Account note")}</Badge>
            <p className="text-sm text-foreground">{customerNote}</p>
          </Card>
        ) : null}
        {!notes.length && !customerNote ? <EmptyNote>{t("لا توجد ملاحظات بعد.", "No notes yet.")}</EmptyNote> : null}
      </div>
      <Panel title={t("إضافة ملاحظة داخلية", "Add an internal note")}>
        <Textarea
          rows={3}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          aria-label={t("نص الملاحظة", "Note")}
          placeholder={t("اكتب ملاحظة تشغيلية للفريق (بدون بيانات طبية حساسة غير ضرورية)...", "A note for the team (no unnecessary medical details)...")}
        />
        {claimReferences.length ? (
          <Select value={claim} onValueChange={setClaim}>
            <SelectTrigger className="w-full" aria-label={t("ربط بطلب تأمين", "Link an insurance request")}><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">{t("بدون ربط بطلب تأمين", "Not linked to a request")}</SelectItem>
              {claimReferences.map((reference) => (
                <SelectItem key={reference} value={reference}>{t("ربط بطلب التأمين", "Link to")} {reference}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : null}
        <Button
          size="sm"
          disabled={!draft.trim()}
          onClick={() => {
            onAdd(draft.trim(), claim === "none" ? undefined : claim);
            setDraft("");
            setClaim("none");
          }}
        >
          <MessageSquarePlus />
          {t("حفظ الملاحظة الداخلية", "Save note")}
        </Button>
      </Panel>
    </div>
  );
}

function GuestDetails({ customer }: { customer: AdminCustomer }) {
  const isAr = useLocale() === "ar";
  const t = (ar: string, en: string) => (isAr ? ar : en);
  const { customers, linkGuestCustomer } = useAdmin();
  const { orders, claims } = useCustomerRecords(customer);
  const [confirm, setConfirm] = React.useState(false);
  const match = customers.find((item) => item.id !== customer.id && item.type === "registered" && item.phone === customer.phone);
  const address = getCustomerAddresses(customer)[0];

  return (
    <RecordPage>
      <RecordHeader
        back={{ href: "/admin/customers?tab=guests", label: t("العملاء الزوار", "Guest customers") }}
        title={customer.name}
        badges={<Badge variant="info">{t("عميل زائر (Guest)", "Guest")}</Badge>}
        subtitle={
          <>
            <span>{t("المرجع", "Reference")}: <bdi className="font-mono">{customer.id}</bdi></span>
            <span>{t("الجوال المسجل عند الطلب", "Mobile at checkout")}: <bdi className="font-mono">{customer.phone}</bdi></span>
            <span>{t("لا يوجد حساب مسجل أو بيانات دخول.", "No account or sign-in details.")}</span>
          </>
        }
        actions={
          <Button size="sm" onClick={() => setConfirm(true)}>
            {match ? t("مراجعة تطابق مع حساب مسجل", "Review account match") : t("ربط بحساب مسجل", "Link to an account")}
          </Button>
        }
      />
      {match ? (
        <p className="rounded-xl border border-warning bg-warning/10 p-3 text-xs text-foreground">
          <strong>{t("تطابق محتمل: ", "Possible match: ")}</strong>
          {t(
            `يوجد حساب مسجل ${match.id} بنفس رقم الجوال. لا يتم الربط تلقائياً بدون مراجعة واعتماد من موظف مخوّل.`,
            `Account ${match.id} has the same mobile number. Nothing is linked without a staff decision.`,
          )}
        </p>
      ) : null}
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Panel title={t("الطلبات والعناوين المسجلة عند الدفع", "Orders and addresses at checkout")}>
          {orders.map((order) => (
            <div key={order.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3 text-xs">
              <div>
                <Link href={`/admin/orders/${order.id}`} className="font-mono font-semibold text-info hover:underline">{order.orderNumber}</Link>
                <p className="text-muted-foreground">{order.district}، {address?.street}</p>
              </div>
              <span className="flex items-center gap-2">
                <OrderStatusBadge status={order.status} isAr={isAr} />
                <span className="font-semibold text-foreground">{order.total} {t("ج.م", "EGP")}</span>
              </span>
            </div>
          ))}
          {!orders.length ? <p className="py-4 text-center text-xs text-muted-foreground">{t("لا توجد طلبات حديثة.", "No recent orders.")}</p> : null}
        </Panel>
        <Panel title={t("طلبات التأمين وملاحظات خدمة العملاء", "Insurance requests and notes")}>
          {claims.map((claim) => (
            <Link key={claim.id} href={`/admin/customers/claims/${claim.id}`} className="rounded-lg border border-border bg-background p-3 text-xs">
              <p className="font-semibold text-foreground">{t("طلب تأمين", "Insurance request")} {claim.reference} ({claim.linkedOrderNumber})</p>
              <p className="text-muted-foreground">{CLAIM_BADGES[claim.status][isAr ? "ar" : "en"]}</p>
            </Link>
          ))}
          <div className="rounded-lg border border-border bg-background p-3 text-xs">
            <p className="font-semibold text-foreground">{t("ملاحظة خدمة العملاء:", "Customer service note:")}</p>
            <p className="text-muted-foreground">{customer.notes || t("لا توجد ملاحظات.", "No notes.")}</p>
          </div>
        </Panel>
      </div>
      <ConfirmDialog
        open={confirm}
        title={t("ربط حساب الزائر", "Link guest to an account")}
        description={
          match
            ? t(`تأكيد أن ${customer.name} هو صاحب الحساب ${match.id} بعد التحقق يدوياً.`, `Confirm ${customer.name} owns account ${match.id} after checking by hand.`)
            : t(`تحويل ${customer.name} إلى عميل مسجل بعد التحقق من هويته.`, `Turn ${customer.name} into a registered customer after verifying them.`)
        }
        confirmLabel={t("اعتماد الربط", "Approve link")}
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          linkGuestCustomer(customer.id);
          toast.success(t("تم ربط الحساب", "Account linked"));
        }}
      />
    </RecordPage>
  );
}
