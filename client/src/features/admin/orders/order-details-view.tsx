"use client";

import * as React from "react";
import Image from "next/image";
import { ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, FileText, IdCard, TriangleAlert } from "lucide-react";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ADMIN_ORDER_DETAILS, type AdminOrderDetail } from "@/data/admin-order-details";
import { useAdmin } from "@/features/admin/admin-context";
import { RecordNotFound } from "@/features/admin/forms/form-page";
import { CloseOrderDialog, type ClosingOrder } from "@/features/admin/orders/close-order-dialog";
import { OrderStatusBadge } from "@/features/admin/orders/order-status-badge";
import { Link } from "@/i18n/navigation";
import { canAccessModule, hasPermission } from "@/lib/admin-access";
import { cn } from "@/lib/utils";
import type { AdminInsuranceStatus, AdminOrder } from "@/types/admin";

type DetailTab = "overview" | "items" | "rx" | "insurance" | "timeline";
type Tone = "success" | "warning" | "info" | "destructive" | "outline";

const CLAIM_STATUS: Record<AdminInsuranceStatus, { tone: Tone; ar: string; en: string }> = {
  pending_review: { tone: "warning", ar: "بانتظار المراجعة اليدوية", en: "Pending manual review" },
  under_review: { tone: "info", ar: "قيد المراجعة", en: "Under review" },
  needs_info: { tone: "warning", ar: "مطلوب استكمال بيانات", en: "More information needed" },
  approved: { tone: "success", ar: "معتمد", en: "Approved" },
  rejected: { tone: "destructive", ar: "مرفوض", en: "Rejected" },
};

const BEFORE_PREPARING: AdminOrder["status"][] = ["new", "pending_pharmacist", "pending_insurance", "allocating", "consolidating"];

const triggerClass =
  "h-9 flex-none rounded-lg border border-border bg-card px-3 text-xs font-semibold data-active:border-primary data-active:bg-primary data-active:text-primary-foreground dark:data-active:border-primary dark:data-active:bg-primary dark:data-active:text-primary-foreground";

function Panel({ title, aside, className, children }: { title: string; aside?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <Card className={cn("gap-3 rounded-xl border border-border bg-card p-4", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
        <h2 className="text-sm font-bold text-primary">{title}</h2>
        {aside}
      </div>
      {children}
    </Card>
  );
}

function Row({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-start justify-between gap-3 text-xs", className)}>
      <span className="text-muted-foreground">{label}</span>
      <span className="text-end font-medium text-foreground">{children}</span>
    </div>
  );
}

export function AdminOrderDetailsView({ orderId }: { orderId: string }) {
  const isAr = useLocale() === "ar";
  const { staff, orders, customers, insuranceClaims, auditLog, updateOrderStatus, updateInsuranceStatus } = useAdmin();
  const [tab, setTab] = React.useState<DetailTab>("overview");
  const [closing, setClosing] = React.useState<ClosingOrder | null>(null);
  const order = orders.find((item) => item.id === orderId);
  const claim = insuranceClaims.find((item) => item.linkedOrderNumber === order?.orderNumber);
  const [decision, setDecision] = React.useState<AdminInsuranceStatus>(claim?.status ?? "pending_review");
  const [decisionNote, setDecisionNote] = React.useState("");

  const t = (ar: string, en: string) => (isAr ? ar : en);
  const back = { href: "/admin/orders?tab=list", label: t("قائمة الطلبات", "Orders list") };
  if (!order) return <RecordNotFound back={back} />;

  const detail: AdminOrderDetail = ADMIN_ORDER_DETAILS[order.id] ?? {
    address: order.district,
    instructions: "—",
    customerNote: "—",
    deliveryFee: 0,
    discount: 0,
    lines: [{ name: t("أصناف الطلب", "Order items"), barcode: "—", rx: order.requiresRx, qty: 1, price: order.total }],
    rxFiles: [],
  };
  const customer = customers.find((item) => item.phone === order.customerPhone);
  const money = (value: number) => `${value.toFixed(2)} ${t("ج.م", "EGP")}`;
  const units = detail.lines.reduce((sum, line) => sum + line.qty, 0);
  const subtotal = detail.lines.reduce((sum, line) => sum + line.qty * line.price, 0);
  const inTransfer = BEFORE_PREPARING.includes(order.status) ? detail.lines.filter((line) => line.transferRef) : [];
  const collected = Math.round(((units - inTransfer.reduce((sum, line) => sum + line.qty, 0)) / units) * 100);
  const closed = order.status === "cancelled" || order.status === "returned";
  const open = !closed && order.status !== "delivered";
  const canApproveRx = hasPermission(staff.role, "pharmacist_review");
  const canDecideInsurance = hasPermission(staff.role, "insurance_review");
  const canStock = canAccessModule(staff.role, "inventory");
  const awaitingRx = order.status === "pending_pharmacist";

  const statusCards: { label: string; value: string; tone: Tone }[] = [
    {
      label: t("مراجعة الصيدلي", "Pharmacist review"),
      ...(!order.requiresRx
        ? { value: t("لا ينطبق", "Not applicable"), tone: "outline" as const }
        : closed
          ? { value: t("متوقف", "Stopped"), tone: "destructive" as const }
          : awaitingRx || order.status === "new"
            ? { value: t("بانتظار المراجعة", "Awaiting review"), tone: "warning" as const }
            : { value: t("معتمدة", "Approved"), tone: "success" as const }),
    },
    {
      label: t("مراجعة التأمين", "Insurance review"),
      ...(!order.requiresInsurance
        ? { value: t("لا ينطبق", "Not applicable"), tone: "outline" as const }
        : { value: CLAIM_STATUS[claim?.status ?? "pending_review"][isAr ? "ar" : "en"], tone: CLAIM_STATUS[claim?.status ?? "pending_review"].tone }),
    },
    {
      label: t("التجميع والمخزون", "Collection & stock"),
      ...(closed
        ? { value: t("متوقف", "Stopped"), tone: "destructive" as const }
        : inTransfer.length
          ? { value: t(`تجميع جزئي (${collected}%)`, `Partly collected (${collected}%)`), tone: "info" as const }
          : order.status === "new" || order.status === "allocating"
            ? { value: t("لم يبدأ", "Not started"), tone: "outline" as const }
            : { value: t("مكتمل", "Complete"), tone: "success" as const }),
    },
    {
      label: t("التجهيز والتوصيل", "Preparation & delivery"),
      ...(order.status === "preparing"
        ? { value: t("قيد التجهيز", "Preparing"), tone: "info" as const }
        : order.status === "out_for_delivery"
          ? { value: t("خرج للتوصيل", "Out for delivery"), tone: "info" as const }
          : order.status === "delivered"
            ? { value: t("تم التسليم", "Delivered"), tone: "success" as const }
            : { value: t("غير جاهز بعد", "Not ready yet"), tone: "outline" as const }),
    },
    {
      label: t(`حالة الدفع (${order.paymentMethod === "visa" ? "Visa" : "نقدي"})`, `Payment (${order.paymentMethod.toUpperCase()})`),
      ...(order.paymentMethod === "visa"
        ? { value: t("مدفوع (مؤكد)", "Paid (confirmed)"), tone: "success" as const }
        : order.status === "delivered"
          ? { value: t("تم التحصيل", "Collected"), tone: "success" as const }
          : { value: t("عند الاستلام", "On delivery"), tone: "warning" as const }),
    },
  ];

  const subtitles: Record<DetailTab, string> = {
    overview: t(`تاريخ التسجيل: ${order.createdAt} • التوصيل داخل السويس فقط`, `Placed: ${order.createdAt} • Delivery inside Suez only`),
    items: t("تفاصيل الأصناف المطلوبة، التسعير، وحالة التخصيص على مستوى الفروع.", "Requested items, pricing and allocation by branch."),
    rx: t("مستندات الوصفة المرفوعة من سلة التسوق بالموقع. المراجعة للصيدلي المعتمد فقط.", "Prescription files uploaded from the website cart. Only a pharmacist can review them."),
    insurance: t("مراجعة بطاقة التأمين يدوية من خدمة العملاء، من غير ربط خارجي أو اعتماد تلقائي.", "Customer service reviews the insurance card by hand, with no external link or automatic approval."),
    timeline: t("التسلسل الزمني لعمليات الطلب، وغير قابل للتعديل.", "The order's history. It cannot be edited."),
  };

  const totals = (
    <>
      <Row label={t(`المجموع الفرعي (${units} وحدات):`, `Subtotal (${units} units):`)}>{money(subtotal)}</Row>
      <Row label={t("الخصومات:", "Discounts:")}>
        <span className="text-success">{detail.discount ? "-" : ""}{money(detail.discount)}</span>
      </Row>
      <Row label={t("رسوم التوصيل (السويس):", "Delivery fee (Suez):")}>{money(detail.deliveryFee)}</Row>
      <div className="flex items-center justify-between gap-3 border-t border-border pt-2">
        <span className="text-sm font-bold text-foreground">{t("الإجمالي النهائي:", "Total:")}</span>
        <span className="text-base font-bold text-primary">{money(order.total)}</span>
      </div>
    </>
  );

  const timeline = [
    ...auditLog
      .filter((entry) => entry.target === order.id)
      .map((entry) => ({ id: entry.id, time: entry.timestamp, title: entry.action, by: entry.actor })),
    {
      id: "assigned",
      time: order.createdAt,
      title: t("تخصيص المخزون وإسناد الطلب", "Stock allocated and order assigned"),
      by: order.assignedTo,
    },
    {
      id: "placed",
      time: order.createdAt,
      title:
        order.paymentMethod === "visa"
          ? t("تأكيد الدفع ببطاقة Visa وتسجيل الطلب", "Visa payment confirmed and order placed")
          : t("تسجيل الطلب (الدفع عند الاستلام)", "Order placed (cash on delivery)"),
      by: t(
        `الموقع الإلكتروني — ${order.customerName}${detail.rxFiles.length ? ` — تم رفع ${detail.rxFiles.length} مستند وصفة من السلة` : ""}`,
        `Website — ${order.customerName}${detail.rxFiles.length ? ` — ${detail.rxFiles.length} prescription file(s) uploaded` : ""}`,
      ),
    },
  ];

  const saveDecision = () => {
    if (!claim) return;
    const note = decisionNote.trim();
    if ((decision === "rejected" || decision === "needs_info") && !note) {
      toast.error(t("اكتب سبب الرفض أو المستند المطلوب", "Write the reason or the missing document"));
      return;
    }
    updateInsuranceStatus(claim.id, decision, note || undefined);
    setDecisionNote("");
    toast.success(t("تم حفظ قرار التأمين", "Insurance decision saved"));
  };

  const BreadcrumbChevron = isAr ? ChevronLeft : ChevronRight;

  return (
    <Tabs value={tab} onValueChange={(value) => setTab(value as DetailTab)} className="mx-auto flex w-full max-w-350 flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Button asChild variant="outline" size="xs">
              <Link href={back.href}>
                <ArrowRight className={isAr ? "" : "rotate-180"} />
                {t("رجوع", "Back")}
              </Link>
            </Button>
            <Link href={back.href} className="hover:text-primary">{back.label}</Link>
            <BreadcrumbChevron className="size-3.5" />
            <span className="font-mono text-foreground">{order.orderNumber}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-primary lg:text-2xl">
              {t("تفاصيل الطلب", "Order")} <span dir="ltr" className="font-mono">{order.orderNumber}</span>
            </h1>
            <OrderStatusBadge status={order.status} isAr={isAr} />
            <Badge variant="outline">
              {order.customerType === "registered" ? t("عميل مسجل", "Registered customer") : t("زائر", "Guest")} • {t("الموقع الإلكتروني", "Website")}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">{subtitles[tab]}</p>
          {order.statusReason ? (
            <p className="text-xs text-destructive">{t("السبب: ", "Reason: ")}{order.statusReason}</p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {tab === "overview" && order.requiresRx ? (
            <Button size="sm" onClick={() => setTab("rx")}>{t("مراجعة الوصفة الطبية", "Review prescription")}</Button>
          ) : null}
          {tab === "overview" && canStock && open ? (
            <Button asChild size="sm" variant="outline">
              <Link href="/admin/inventory/transfers/new">{t("تخصيص المخزون", "Allocate stock")}</Link>
            </Button>
          ) : null}
          {tab === "items" && canStock && open ? (
            <>
              <Button asChild size="sm">
                <Link href="/admin/inventory?tab=transfers">{t("متابعة التجميع", "Track collection")}</Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href="/admin/inventory/transfers/new">{t("تعديل التخصيص", "Change allocation")}</Link>
              </Button>
            </>
          ) : null}
          {tab === "rx" && canApproveRx ? (
            <Button asChild size="sm">
              <Link href="/admin/orders?tab=pharmacist">{t("فتح مساحة مراجعة الصيدلي", "Open pharmacist queue")}</Link>
            </Button>
          ) : null}
          {open ? (
            <Button size="sm" variant="destructive" onClick={() => setClosing({ order, kind: "cancel" })}>
              {t("إلغاء الطلب", "Cancel order")}
            </Button>
          ) : null}
        </div>
      </div>

      <TabsList className="flex h-auto w-full flex-wrap justify-start gap-2 rounded-none border-b border-border bg-transparent p-0 pb-3 group-data-horizontal/tabs:h-auto">
        <TabsTrigger value="overview" className={triggerClass}>{t("نظرة عامة", "Overview")}</TabsTrigger>
        <TabsTrigger value="items" className={triggerClass}>{t("المنتجات والتسعير", "Items & pricing")} ({detail.lines.length})</TabsTrigger>
        <TabsTrigger value="rx" className={triggerClass}>{t("مستندات الوصفة", "Prescription files")} ({detail.rxFiles.length})</TabsTrigger>
        <TabsTrigger value="insurance" className={triggerClass}>{t("بيانات التأمين", "Insurance")}</TabsTrigger>
        <TabsTrigger value="timeline" className={triggerClass}>{t("السجل الزمني", "Timeline")}</TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
          {statusCards.map((card) => (
            <Card key={card.label} className="items-start gap-2 rounded-xl border border-border bg-card p-3">
              <span className="text-xs text-muted-foreground">{card.label}</span>
              <Badge variant={card.tone}>{card.value}</Badge>
            </Card>
          ))}
        </div>
        <div className="grid items-start gap-4 lg:grid-cols-3">
          <Panel
            className="lg:col-span-2"
            title={t("بيانات العميل والتوصيل (السويس فقط)", "Customer & delivery (Suez only)")}
            aside={
              customer && canAccessModule(staff.role, "customers") ? (
                <Link href={`/admin/customers/${customer.id}`} className="text-xs font-semibold text-info hover:underline">
                  {t(`ملف العميل (${customer.ordersCount} طلب سابق)`, `Customer file (${customer.ordersCount} orders)`)}
                </Link>
              ) : undefined
            }
          >
            <Row label={t("اسم العميل:", "Name:")}>{order.customerName}</Row>
            <Row label={t("رقم الموبايل:", "Mobile:")}><span dir="ltr" className="font-mono">{order.customerPhone}</span></Row>
            <Row label={t("المدينة / الحي:", "City / district:")}>{order.district}</Row>
            <Row label={t("عنوان التوصيل:", "Address:")}>{detail.address}</Row>
            <Row label={t("تعليمات التوصيل:", "Delivery instructions:")}>{detail.instructions}</Row>
            <Row label={t("ملاحظات العميل:", "Customer note:")}>{detail.customerNote}</Row>
          </Panel>
          <Panel title={t("ملخص التسعير والدفع", "Pricing & payment")}>
            {totals}
            <div className="flex flex-col gap-2 rounded-lg border border-border bg-background p-3">
              <Row label={t("طريقة الدفع:", "Method:")}>
                {order.paymentMethod === "visa" ? t("بطاقة فيزا (Visa)", "Visa card") : t("الدفع عند الاستلام", "Cash on delivery")}
              </Row>
              <Row label={t("حالة الدفع:", "Status:")}>{statusCards[4].value}</Row>
            </div>
          </Panel>
        </div>
      </TabsContent>

      <TabsContent value="items">
        <Card className="gap-0 overflow-hidden rounded-xl border border-border bg-card p-0">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
            <h2 className="text-sm font-bold text-primary">{t("المنتجات المطلوبة وحالة التخصيص", "Requested items & allocation")}</h2>
            <span className="text-xs text-muted-foreground">
              {t("فرع التجميع المعتمد: ", "Collection branch: ")}
              <strong className="text-foreground">{order.branchName}</strong>
            </span>
          </div>
          <Table className="[&_td]:whitespace-normal [&_th]:whitespace-normal">
            <TableHeader className="bg-background">
              <TableRow>
                <TableHead>{t("المنتج والباركود", "Product & barcode")}</TableHead>
                <TableHead>{t("تصنيف الوصفة", "Dispensing")}</TableHead>
                <TableHead>{t("الكمية المطلوبة", "Requested")}</TableHead>
                <TableHead>{t("الكمية المخصصة", "Allocated")}</TableHead>
                <TableHead>{t("الفرع المورد", "Source branch")}</TableHead>
                <TableHead>{t("سعر الوحدة", "Unit price")}</TableHead>
                <TableHead>{t("الإجمالي", "Total")}</TableHead>
                <TableHead>{t("حالة التوفر", "Availability")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {detail.lines.map((line) => {
                const moving = inTransfer.includes(line);
                return (
                  <TableRow key={line.barcode}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="relative size-8 shrink-0 overflow-hidden rounded-md border border-border bg-background">
                          {line.image ? <Image src={line.image} alt="" fill sizes="32px" className="object-contain" /> : null}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-foreground">{line.name}</p>
                          <p className="font-mono text-xs text-muted-foreground">{line.barcode}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={line.rx ? "warning" : "outline"}>
                        {line.rx ? t("دواء بوصفة (Rx)", "Prescription (Rx)") : t("بدون وصفة (OTC)", "Over the counter")}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono">{line.qty}</TableCell>
                    <TableCell className="font-mono font-bold text-primary">{closed ? 0 : line.qty}</TableCell>
                    <TableCell className="text-xs">
                      {line.sourceBranch ?? order.branchName}
                      {line.transferRef ? <span className="block font-mono text-info">{line.transferRef}</span> : null}
                    </TableCell>
                    <TableCell className="font-mono text-xs">{money(line.price)}</TableCell>
                    <TableCell className="font-mono text-xs font-bold">{money(line.price * line.qty)}</TableCell>
                    <TableCell>
                      <Badge variant={closed ? "destructive" : moving ? "info" : "success"}>
                        {closed
                          ? t("ملغى", "Cancelled")
                          : moving
                            ? t("قيد التحويل للتجميع", "In transfer")
                            : t("مخصص وجاهز", "Allocated")}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          <div className="flex w-full max-w-sm flex-col gap-2 p-4">{totals}</div>
        </Card>
      </TabsContent>

      <TabsContent value="rx">
        {!order.requiresRx ? (
          <Card className="items-center rounded-xl border border-border bg-card p-8 text-sm text-muted-foreground">
            {t("هذا الطلب لا يتطلب وصفة طبية.", "This order needs no prescription.")}
          </Card>
        ) : (
          <div className="grid items-start gap-4 lg:grid-cols-3">
            <Panel
              className="lg:col-span-2"
              title={t("المستندات المرفوعة من السلة", "Files uploaded from the cart")}
              aside={<Badge variant="info">{t("سجل المراجعة غير قابل للتعديل", "Review log is read-only")}</Badge>}
            >
              <div className="grid gap-3 sm:grid-cols-2">
                {detail.rxFiles.map((file) => (
                  <div key={file.name} className="flex flex-col gap-2 rounded-lg border border-border p-2">
                    <div className="flex h-32 items-center justify-center rounded-md bg-background">
                      <FileText className="size-10 text-muted-foreground" />
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span dir="ltr" className="font-mono text-foreground">{file.name}</span>
                      <span className="text-muted-foreground">{t("رفع من السلة: ", "Uploaded: ")}{file.uploadedAt}</span>
                    </div>
                  </div>
                ))}
              </div>
              <p className="flex items-start gap-2 rounded-lg border border-warning bg-warning/10 p-3 text-xs text-foreground">
                <TriangleAlert className="size-4 shrink-0 text-warning" />
                {t(
                  "لا يجوز لغير الصيدلي اعتماد الوصفة. يجب مراجعتها ومطابقتها للأصناف المطلوبة قبل التجهيز.",
                  "Only a pharmacist may approve a prescription. It must be checked against the items before preparation.",
                )}
              </p>
              {awaitingRx && canApproveRx ? (
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="success"
                    onClick={() => {
                      updateOrderStatus(order.id, "preparing");
                      toast.success(t("تم اعتماد الوصفة وتحويل الطلب للتجهيز", "Prescription approved"));
                    }}
                  >
                    <CheckCircle2 />
                    {t("اعتماد الوصفة", "Approve prescription")}
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => setClosing({ order, kind: "reject_rx" })}>
                    {t("رفض الوصفة", "Reject prescription")}
                  </Button>
                </div>
              ) : null}
            </Panel>
            <Panel title={t("سجل قرارات الصيدلي", "Pharmacist decisions")}>
              <div className="flex flex-col gap-1.5 rounded-lg border border-border bg-background p-3 text-xs">
                <div>{statusCards[0] ? <Badge variant={statusCards[0].tone}>{statusCards[0].value}</Badge> : null}</div>
                <p className="font-semibold text-foreground">{t("المراجعة مسندة إلى: ", "Assigned to: ")}{order.assignedTo}</p>
              </div>
              <div className="rounded-lg border border-border p-3 text-xs">
                <p className="font-bold text-foreground">{t("الأصناف المرتبطة بالوصفة:", "Items on the prescription:")}</p>
                <ul className="mt-1 flex flex-col gap-1 text-muted-foreground">
                  {detail.lines.filter((line) => line.rx).map((line) => (
                    <li key={line.barcode}>{line.name} ({t("الكمية", "qty")}: {line.qty})</li>
                  ))}
                </ul>
              </div>
            </Panel>
          </div>
        )}
      </TabsContent>

      <TabsContent value="insurance">
        {!claim || !detail.insurance ? (
          <Card className="items-center rounded-xl border border-border bg-card p-8 text-sm text-muted-foreground">
            {t("طلب عادي بدون تأمين طبي.", "This order has no medical insurance.")}
          </Card>
        ) : (
          <div className="grid items-start gap-4 lg:grid-cols-3">
            <Panel
              className="lg:col-span-2"
              title={t("بيانات بطاقة التأمين المرفوعة", "Uploaded insurance card")}
              aside={<Badge variant={CLAIM_STATUS[claim.status].tone}>{CLAIM_STATUS[claim.status][isAr ? "ar" : "en"]}</Badge>}
            >
              <Row label={t("شركة التأمين:", "Provider:")}>{claim.provider}</Row>
              <Row label={t("رقم البوليصة / العضوية:", "Policy / member number:")}><span dir="ltr" className="font-mono">{claim.cardNumber}</span></Row>
              <Row label={t("اسم المستفيد:", "Beneficiary:")}>{detail.insurance.beneficiary}</Row>
              <Row label={t("تاريخ الانتهاء المذكور:", "Stated expiry:")}><span dir="ltr">{detail.insurance.expiresAt}</span></Row>
              <Row label={t("نسبة التغطية التقديرية:", "Estimated coverage:")}>{detail.insurance.coveragePercent}%</Row>
              <Row label={t("نوع المراجعة:", "Review type:")}>{t("مراجعة يدوية داخلية", "Internal manual review")}</Row>
              <div className="flex items-center gap-3 rounded-lg border border-border bg-background p-3">
                <IdCard className="size-6 text-primary" />
                <div className="text-xs">
                  <p className="font-semibold text-foreground">{t("صورة بطاقة التأمين الطبي", "Insurance card image")}</p>
                  <p dir="ltr" className="text-start font-mono text-muted-foreground">{detail.insurance.cardFile}</p>
                </div>
              </div>
            </Panel>
            <Panel title={t("قرار المراجعة اليدوية (خدمة العملاء)", "Manual review decision")}>
              {claim.notes ? <p className="text-xs text-muted-foreground">{t("آخر ملاحظة: ", "Latest note: ")}{claim.notes}</p> : null}
              {canDecideInsurance ? (
                <>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="ins-status">{t("حالة التأمين", "Insurance status")}</Label>
                    <Select value={decision} onValueChange={(value) => setDecision(value as AdminInsuranceStatus)}>
                      <SelectTrigger id="ins-status" className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {(Object.keys(CLAIM_STATUS) as AdminInsuranceStatus[]).map((status) => (
                          <SelectItem key={status} value={status}>{CLAIM_STATUS[status][isAr ? "ar" : "en"]}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="ins-note">{t("ملاحظات موظف خدمة العملاء", "Customer service notes")}</Label>
                    <Textarea
                      id="ins-note"
                      rows={3}
                      value={decisionNote}
                      onChange={(event) => setDecisionNote(event.target.value)}
                      placeholder={t("أدخل سبب الاعتماد أو الرفض اليدوي...", "Reason for approval or rejection...")}
                    />
                  </div>
                  <Button size="sm" onClick={saveDecision}>{t("حفظ قرار التأمين", "Save decision")}</Button>
                </>
              ) : (
                <p className="text-xs text-muted-foreground">
                  {t("قرار التأمين من صلاحيات خدمة العملاء.", "Customer service makes the insurance decision.")}
                </p>
              )}
            </Panel>
          </div>
        )}
      </TabsContent>

      <TabsContent value="timeline">
        <Panel title={t("التسلسل الزمني لعمليات الطلب", "Order timeline")}>
          <ol className="flex flex-col gap-3">
            {timeline.map((entry, index) => (
              <li
                key={entry.id}
                className={cn("flex flex-wrap items-start justify-between gap-2 border-s-2 ps-3", index === 0 ? "border-primary" : "border-border")}
              >
                <div className="text-xs">
                  <p className="font-bold text-foreground">{entry.title}</p>
                  <p className="text-muted-foreground">{t("بواسطة: ", "By: ")}{entry.by}</p>
                </div>
                <span dir="ltr" className="font-mono text-xs text-muted-foreground">{entry.time}</span>
              </li>
            ))}
          </ol>
        </Panel>
      </TabsContent>

      <CloseOrderDialog target={closing} isAr={isAr} onClose={() => setClosing(null)} />
    </Tabs>
  );
}
