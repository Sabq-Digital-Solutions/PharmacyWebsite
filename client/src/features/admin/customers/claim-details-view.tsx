"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  FileText,
  IdCard,
  ZoomIn,
  ZoomOut,
  LayoutGrid,
  Package,
  History,
} from "lucide-react";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ADMIN_CLAIM_DETAILS, type AdminClaimDetail, type AdminClaimDocument } from "@/data/admin-claim-details";
import { ADMIN_ORDER_DETAILS } from "@/data/admin-order-details";
import { useAdmin, useAdminState } from "@/features/admin/admin-context";
import { CLAIM_BADGES } from "@/features/admin/customers/customer-details-view";
import { RecordNotFound } from "@/features/admin/forms/form-page";
import {
  EmptyNote,
  Panel,
  RecordHeader,
  RecordPage,
  RecordTabs,
  Row,
  type Tone,
} from "@/features/admin/forms/record-parts";
import { Link, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { AdminInsuranceClaim } from "@/types/admin";

type ClaimTab = "overview" | "documents" | "order" | "history";

const BACK_PATH = "/admin/customers?tab=insurance";

const QUALITY: Record<AdminClaimDocument["quality"], { tone: Tone; ar: string; en: string }> = {
  clear: { tone: "success", ar: "واضح", en: "Clear" },
  unclear: { tone: "warning", ar: "غير واضح", en: "Unclear" },
  unreadable: { tone: "destructive", ar: "تعذر الفتح", en: "Unreadable" },
};

export function AdminClaimDetailsView({ claimId }: { claimId: string }) {
  const isAr = useLocale() === "ar";
  const view = useSearchParams().get("view");
  const { insuranceClaims } = useAdmin();
  const claim = insuranceClaims.find((item) => item.id === claimId);
  if (!claim) {
    return <RecordNotFound back={{ href: BACK_PATH, label: isAr ? "طلبات التأمين" : "Insurance requests" }} />;
  }
  const detail: AdminClaimDetail = ADMIN_CLAIM_DETAILS[claim.id] ?? {
    beneficiary: claim.customerName,
    relation: "—",
    customerMessage: "—",
    reviewer: "—",
    documents: Array.from({ length: claim.documentsCount }, (_, index) => ({
      title: `${isAr ? "مستند" : "Document"} ${index + 1}`,
      file: `document_${index + 1}.jpg`,
      quality: "clear" as const,
    })),
  };
  if (view === "review") return <ReviewWorkspace claim={claim} detail={detail} />;
  if (view === "request") return <RequestInfo claim={claim} detail={detail} />;
  return <ClaimRecord claim={claim} detail={detail} />;
}

function useClaimLinks(claim: AdminInsuranceClaim) {
  const { customers, orders } = useAdmin();
  return {
    customer: customers.find((item) => item.phone === claim.customerPhone),
    order: orders.find((item) => item.orderNumber === claim.linkedOrderNumber),
  };
}

function ClaimRecord({ claim, detail }: { claim: AdminInsuranceClaim; detail: AdminClaimDetail }) {
  const isAr = useLocale() === "ar";
  const t = (ar: string, en: string) => (isAr ? ar : en);
  const { auditLog } = useAdmin();
  const { customer, order } = useClaimLinks(claim);
  const [tab, setTab] = React.useState<ClaimTab>("overview");
  const [preview, setPreview] = React.useState<AdminClaimDocument | null>(null);
  const status = CLAIM_BADGES[claim.status];
  const lines = order ? (ADMIN_ORDER_DETAILS[order.id]?.lines ?? []) : [];

  const headings: Record<Exclude<ClaimTab, "overview">, [string, string]> = {
    documents: [
      t("المستندات المرفوعة", "Uploaded documents"),
      t("المعاينة للموظفين المصرح لهم فقط، مع حفظ النسخ الأصلية.", "Only authorised staff may view; originals are kept."),
    ],
    order: [
      t("الطلب المرتبط", "Linked order"),
      t("عرض للقراءة فقط من إدارة الطلبات.", "Read-only view from order management."),
    ],
    history: [
      t("سجل المراجعة", "Review history"),
      t("سجل بكل الإجراءات على طلب التأمين.", "Every action taken on this request."),
    ],
  };

  const history = [
    ...auditLog
      .filter((entry) => entry.target === claim.id)
      .map((entry) => ({ id: entry.id, at: entry.timestamp, event: entry.action, actor: entry.actor, detail: entry.module })),
    ...(claim.notes
      ? [{ id: "note", at: claim.submittedAt, event: t("ملاحظة على الطلب", "Note on the request"), actor: detail.reviewer, detail: claim.notes }]
      : []),
    {
      id: "submitted",
      at: claim.submittedAt,
      event: t("تقديم طلب تأمين جديد", "Insurance request submitted"),
      actor: t("العميل (الموقع)", "Customer (website)"),
      detail: t(
        `تم ربط الطلب ${claim.linkedOrderNumber} وإرفاق ${claim.documentsCount} مستندات`,
        `Linked ${claim.linkedOrderNumber} with ${claim.documentsCount} documents`,
      ),
    },
  ];

  return (
    <Tabs value={tab} onValueChange={(value) => setTab(value as ClaimTab)}>
      <RecordPage>
        <RecordHeader
          back={{ href: BACK_PATH, label: t("طلبات التأمين", "Insurance requests") }}
          title={
            <>
              {t("طلب تأمين", "Insurance request")} <bdi>#{claim.reference}</bdi>
              {tab === "overview" ? null : ` — ${headings[tab][0]}`}
            </>
          }
          badges={tab === "overview" ? <Badge variant={status.tone}>{status[isAr ? "ar" : "en"]}</Badge> : undefined}
          subtitle={
            tab === "overview" ? (
              <>
                <span>{t("الطلب المرتبط", "Order")}: <bdi className="font-mono text-info">{claim.linkedOrderNumber}</bdi></span>
                <span>{t("المراجع", "Reviewer")}: {detail.reviewer}</span>
                <span>{t("تاريخ التقديم", "Submitted")}: <bdi>{claim.submittedAt}</bdi></span>
              </>
            ) : (
              headings[tab][1]
            )
          }
          actions={
            tab === "order" && order ? (
              <Button asChild size="sm">
                <Link href={`/admin/orders/${order.id}`}>{t("فتح شاشة تفاصيل الطلب الكاملة", "Open full order")}</Link>
              </Button>
            ) : (
              <Button asChild size="sm">
                <Link href={`/admin/customers/claims/${claim.id}?view=review`}>{t("فتح مساحة المراجعة", "Open review workspace")}</Link>
              </Button>
            )
          }
        >
          <RecordTabs
            tabs={[
              { id: "overview", icon: LayoutGrid, label: t("نظرة عامة", "Overview") },
              { id: "documents", icon: FileText, label: `${t("المستندات المرفوعة", "Documents")} (${detail.documents.length})` },
              { id: "order", icon: Package, label: t("الطلب المرتبط", "Linked order") },
              { id: "history", icon: History, label: t("سجل المراجعة", "History") },
            ]}
          />
        </RecordHeader>

        <TabsContent value="overview">
          <div className="grid items-start gap-4 lg:grid-cols-2">
            <Panel title={t("بيانات التأمين المدخلة من العميل", "Insurance details entered by the customer")}>
              <p className="rounded-lg bg-warning/10 p-2 text-xs text-foreground">
                {t(
                  "البيانات مدخلة يدوياً من العميل في الموقع ولم يتم التحقق منها آلياً عبر جهة التأمين.",
                  "Typed by the customer on the website. Not verified with the insurer.",
                )}
              </p>
              <div className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
                <Row label={t("شركة التأمين:", "Insurer:")}>{claim.provider}</Row>
                <Row label={t("رقم البوليصة / العضوية:", "Policy / member no.:")}><bdi className="font-mono">{claim.cardNumber}</bdi></Row>
                <Row label={t("المؤمَّن عليه:", "Insured:")}>{detail.beneficiary}</Row>
                <Row label={t("صلة القرابة:", "Relation:")}>{detail.relation}</Row>
              </div>
              <p className="rounded-lg bg-background p-3 text-xs text-muted-foreground">{t("ملاحظة العميل: ", "Customer note: ")}{detail.customerMessage}</p>
            </Panel>
            <Panel title={t("بيانات العميل وملاحظات المراجعة الداخلية", "Customer and internal review notes")}>
              <Row label={t("العميل:", "Customer:")}>
                {customer ? (
                  <Link href={`/admin/customers/${customer.id}`} className="text-info underline">{customer.name}</Link>
                ) : (
                  claim.customerName
                )}
              </Row>
              <Row label={t("الجوال:", "Mobile:")}><bdi className="font-mono">{claim.customerPhone}</bdi></Row>
              {claim.notes ? (
                <div className="rounded-lg border border-border bg-background p-3 text-xs">
                  <p className="text-muted-foreground">{t("ملاحظة داخلية — ", "Internal note — ")}{detail.reviewer}</p>
                  <p className="mt-1 text-foreground">{claim.notes}</p>
                </div>
              ) : null}
            </Panel>
          </div>
        </TabsContent>

        <TabsContent value="documents">
          <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
            {detail.documents.map((document) => (
              <Card key={document.file} className="gap-2 rounded-xl border border-border bg-card p-3">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-sm font-semibold text-foreground">{document.title}</h2>
                  <Badge variant={QUALITY[document.quality].tone}>{QUALITY[document.quality][isAr ? "ar" : "en"]}</Badge>
                </div>
                <p className="text-xs text-muted-foreground"><bdi className="font-mono">{document.file}</bdi> • <bdi>{claim.submittedAt}</bdi></p>
                {document.quality === "unreadable" ? (
                  <>
                    <p className="text-xs text-destructive">{t("الملف تالف أو غير مدعوم للمعاينة المباشرة.", "The file is damaged or cannot be previewed.")}</p>
                    <Button asChild size="sm" variant="outline" className="text-destructive">
                      <Link href={`/admin/customers/claims/${claim.id}?view=request`}>{t("طلب إعادة رفع المستند", "Ask for a new upload")}</Link>
                    </Button>
                  </>
                ) : (
                  <div className="flex gap-2">
                    <Button size="sm" className="flex-1" onClick={() => setPreview(document)}>{t("معاينة", "Preview")}</Button>
                    <Button size="sm" variant="outline" onClick={() => toast.info(t("تحميل الملفات يحتاج ربط الـ backend", "Downloads need the backend"))}>
                      {t("تحميل", "Download")}
                    </Button>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="order">
          {order ? (
            <Card className="gap-3 rounded-xl border border-border bg-card p-4">
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                <Row label={t("رقم الطلب:", "Order:")}><bdi className="font-mono text-info">{order.orderNumber}</bdi></Row>
                <Row label={t("تاريخ الطلب:", "Date:")}><bdi>{order.createdAt}</bdi></Row>
                <Row label={t("الدفع:", "Payment:")}>{order.total} {t("ج.م", "EGP")} — {order.paymentMethod.toUpperCase()}</Row>
                <Row label={t("التوصيل:", "Delivery:")}>{order.district}</Row>
              </div>
              <Table>
                <TableHeader className="bg-background">
                  <TableRow>
                    <TableHead>{t("الصنف", "Item")}</TableHead>
                    <TableHead>{t("الكمية", "Qty")}</TableHead>
                    <TableHead>{t("السعر", "Price")}</TableHead>
                    <TableHead>{t("الإجمالي", "Total")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lines.map((line) => (
                    <TableRow key={line.barcode}>
                      <TableCell className="text-xs">{line.name}</TableCell>
                      <TableCell className="text-xs">{line.qty}</TableCell>
                      <TableCell className="text-xs">{line.price} {t("ج.م", "EGP")}</TableCell>
                      <TableCell className="text-xs">{line.price * line.qty} {t("ج.م", "EGP")}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          ) : (
            <EmptyNote>{t(`الطلب ${claim.linkedOrderNumber} غير موجود في العرض الحالي.`, `Order ${claim.linkedOrderNumber} is not in this view.`)}</EmptyNote>
          )}
        </TabsContent>

        <TabsContent value="history">
          <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
            <Table className="[&_td]:whitespace-normal [&_th]:whitespace-normal">
              <TableHeader className="bg-background">
                <TableRow>
                  <TableHead>{t("التاريخ والوقت", "When")}</TableHead>
                  <TableHead>{t("الإجراء / الحدث", "Event")}</TableHead>
                  <TableHead>{t("المنفذ / الدور", "By")}</TableHead>
                  <TableHead>{t("التفاصيل", "Details")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="text-xs"><bdi>{entry.at}</bdi></TableCell>
                    <TableCell className="text-xs font-semibold">{entry.event}</TableCell>
                    <TableCell className="text-xs">{entry.actor}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{entry.detail}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <Dialog open={Boolean(preview)} onOpenChange={(open) => !open && setPreview(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{preview?.title}</DialogTitle>
              <DialogDescription dir="ltr" className="text-start font-mono">{preview?.file}</DialogDescription>
            </DialogHeader>
            <div className="flex h-64 items-center justify-center rounded-lg bg-background">
              <IdCard className="size-16 text-muted-foreground" />
            </div>
          </DialogContent>
        </Dialog>
      </RecordPage>
    </Tabs>
  );
}

function ReviewWorkspace({ claim, detail }: { claim: AdminInsuranceClaim; detail: AdminClaimDetail }) {
  const isAr = useLocale() === "ar";
  const t = (ar: string, en: string) => (isAr ? ar : en);
  const { updateInsuranceStatus } = useAdmin();
  const { order } = useClaimLinks(claim);
  const [index, setIndex] = React.useState(0);
  const [zoom, setZoom] = React.useState(100);
  const [checks, setChecks] = useAdminState<Record<string, boolean[]>>("claims.checks", {});
  const [reviewers, setReviewers] = useAdminState<Record<string, string>>("claims.reviewers", {});
  const [note, setNote] = React.useState("");
  const [rejecting, setRejecting] = React.useState(false);
  const [reason, setReason] = React.useState("");
  const { users } = useAdmin();
  const current = detail.documents[index];
  const status = CLAIM_BADGES[claim.status];
  const decided = claim.status === "approved" || claim.status === "rejected";
  const ticked = checks[claim.id] ?? [false, false, false];
  const checklist = [
    t("مطابقة اسم العميل مع البطاقة", "Name matches the card"),
    t("وضوح رقم البوليصة وتاريخ السريان", "Policy number and dates are readable"),
    t("وضوح الوجه الخلفي للبطاقة", "Back of the card is readable"),
  ];
  const reviewer = reviewers[claim.id] ?? detail.reviewer;
  const back = { href: `/admin/customers/claims/${claim.id}`, label: t("تفاصيل الطلب", "Request details") };

  const approve = () => {
    updateInsuranceStatus(claim.id, "approved", note.trim() || undefined);
    setNote("");
    toast.success(t("تمت الموافقة على التأمين داخلياً", "Approved internally"));
  };

  const reject = () => {
    if (reason.trim().length < 5) {
      toast.error(t("اكتب سبب واضح (5 حروف على الأقل)", "Give a reason of at least 5 characters"));
      return;
    }
    updateInsuranceStatus(claim.id, "rejected", reason.trim());
    setRejecting(false);
    setReason("");
    toast.error(t("تم رفض طلب التأمين", "Request rejected"));
  };

  return (
    <RecordPage>
      <RecordHeader
        back={back}
        title={<>{t("مساحة المراجعة اليدوية للتأمين", "Manual insurance review")} — <bdi>{claim.reference}</bdi></>}
        badges={<Badge variant={status.tone}>{status[isAr ? "ar" : "en"]}</Badge>}
        subtitle={t("مراجعة يدوية بواسطة خدمة العملاء فقط. الموافقة الداخلية لا تعني قبول شركة التأمين.", "Manual review by customer service. An internal approval is not the insurer's approval.")}
        actions={
          decided ? undefined : (
            <>
              <Select
                value={reviewers[claim.id] ?? ""}
                onValueChange={(value) => {
                  setReviewers((prev) => ({ ...prev, [claim.id]: value }));
                  toast.success(t("تم تعيين المراجع", "Reviewer assigned"));
                }}
              >
                <SelectTrigger className="w-44" aria-label={t("إعادة تعيين المراجع", "Reassign reviewer")}>
                  <SelectValue placeholder={t("إعادة تعيين المراجع", "Reassign reviewer")} />
                </SelectTrigger>
                <SelectContent>
                  {users.filter((user) => user.status === "active").map((user) => (
                    <SelectItem key={user.id} value={user.name}>{user.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button asChild size="sm" variant="outline">
                <Link href={`/admin/customers/claims/${claim.id}?view=request`}>{t("طلب استكمال بيانات", "Ask for more information")}</Link>
              </Button>
              <Button size="sm" variant="destructive" onClick={() => setRejecting(true)}>{t("رفض المراجعة", "Reject")}</Button>
              <Button size="sm" onClick={approve}>{t("اعتماد المراجعة داخلياً", "Approve internally")}</Button>
            </>
          )
        }
      />

      {decided || claim.status === "needs_info" ? (
        <p
          className={cn(
            "flex items-start gap-2 rounded-xl border p-3 text-xs text-foreground",
            claim.status === "approved" ? "border-success bg-success/10" : claim.status === "rejected" ? "border-destructive bg-destructive/10" : "border-warning bg-warning/10",
          )}
        >
          <CheckCircle2 className="size-4 shrink-0" />
          <span>
            <strong>{status[isAr ? "ar" : "en"]}</strong>
            {claim.notes ? ` — ${claim.notes}` : ""}
          </span>
        </p>
      ) : null}

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <Card className="gap-3 rounded-xl border border-border bg-card p-4 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div className="flex flex-wrap gap-2">
              {detail.documents.map((document, position) => (
                <Button key={document.file} size="xs" variant={position === index ? "secondary" : "outline"} onClick={() => setIndex(position)}>
                  {position + 1}. {document.title}
                </Button>
              ))}
            </div>
            <div className="flex items-center gap-1" dir="ltr">
              <Button size="icon-sm" variant="outline" aria-label={t("تصغير", "Zoom out")} disabled={zoom <= 50} onClick={() => setZoom((value) => value - 25)}>
                <ZoomOut />
              </Button>
              <span className="w-12 text-center text-xs">{zoom}%</span>
              <Button size="icon-sm" variant="outline" aria-label={t("تكبير", "Zoom in")} disabled={zoom >= 200} onClick={() => setZoom((value) => value + 25)}>
                <ZoomIn />
              </Button>
            </div>
          </div>
          <div className="flex h-96 flex-col items-center justify-center gap-3 overflow-hidden rounded-lg border border-border bg-background">
            {current?.quality === "unreadable" || !current ? (
              <p className="text-xs text-destructive">{t("الملف تالف أو غير مدعوم للمعاينة.", "The file cannot be previewed.")}</p>
            ) : (
              <FileText className="size-24 text-muted-foreground transition-transform" style={{ transform: `scale(${zoom / 100})` }} />
            )}
            <bdi className="font-mono text-xs text-muted-foreground">{current?.file}</bdi>
          </div>
        </Card>
        <Panel title={t("قائمة التحقق والمعلومات", "Checklist and details")}>
          <Row label={t("العميل:", "Customer:")}>{claim.customerName}</Row>
          <Row label={t("الجهة:", "Insurer:")}>{claim.provider}</Row>
          <Row label={t("رقم البوليصة:", "Policy no.:")}><bdi className="font-mono">{claim.cardNumber}</bdi></Row>
          <Row label={t("الطلب:", "Order:")}>
            <bdi className="font-mono">{claim.linkedOrderNumber}</bdi>
            {order ? ` (${order.total} ${t("ج.م", "EGP")})` : ""}
          </Row>
          <Row label={t("المراجع:", "Reviewer:")}>{reviewer}</Row>
          <div className="flex flex-col gap-2 border-t border-border pt-3">
            {checklist.map((label, position) => (
              <div key={label} className="flex items-center gap-2">
                <Checkbox
                  id={`check-${position}`}
                  checked={ticked[position]}
                  disabled={decided}
                  onCheckedChange={(value) =>
                    setChecks((prev) => ({ ...prev, [claim.id]: ticked.map((item, i) => (i === position ? value === true : item)) }))
                  }
                />
                <Label htmlFor={`check-${position}`} className="text-xs">{label}</Label>
              </div>
            ))}
          </div>
          {decided ? null : (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="review-note">{t("ملاحظة المراجع الداخلية", "Internal reviewer note")}</Label>
              <Textarea id="review-note" rows={3} value={note} onChange={(event) => setNote(event.target.value)} placeholder={t("أضف ملاحظة مراجعة...", "Add a review note...")} />
            </div>
          )}
        </Panel>
      </div>

      <Dialog open={rejecting} onOpenChange={setRejecting}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t("رفض طلب التأمين", "Reject request")}</DialogTitle>
            <DialogDescription dir="ltr" className="text-start font-mono">{claim.reference}</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="reject-reason">{t("سبب الرفض", "Reason")}</Label>
            <Textarea id="reject-reason" rows={3} value={reason} onChange={(event) => setReason(event.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejecting(false)}>{t("رجوع", "Back")}</Button>
            <Button variant="destructive" onClick={reject}>{t("تأكيد الرفض", "Confirm rejection")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </RecordPage>
  );
}

function RequestInfo({ claim, detail }: { claim: AdminInsuranceClaim; detail: AdminClaimDetail }) {
  const isAr = useLocale() === "ar";
  const t = (ar: string, en: string) => (isAr ? ar : en);
  const router = useRouter();
  const { updateInsuranceStatus } = useAdmin();
  const items = [
    t("إعادة رفع الوجه الأمامي لبطاقة التأمين", "Upload the front of the card again"),
    t("إعادة رفع الوجه الخلفي لبطاقة التأمين", "Upload the back of the card again"),
    t("صورة أوضح للروشتة الطبية (التاريخ / الختم)", "A clearer prescription photo (date / stamp)"),
    t("موافقة مسبقة أو رقم بوليصة صحيح", "Prior approval or a correct policy number"),
  ];
  const [wanted, setWanted] = React.useState<number[]>(() => (detail.documents.some((doc) => doc.quality !== "clear") ? [1] : []));
  const [message, setMessage] = React.useState(
    t(
      `عزيزي العميل، لاستكمال مراجعة طلب التأمين رقم ${claim.reference} يرجى إرفاق المستندات المطلوبة بصورة واضحة.`,
      `Dear customer, to finish reviewing request ${claim.reference}, please upload the requested documents clearly.`,
    ),
  );
  const [internal, setInternal] = React.useState("");
  const detailsPath = `/admin/customers/claims/${claim.id}`;

  const send = () => {
    if (!wanted.length || message.trim().length < 10) {
      toast.error(t("اختر مستنداً واحداً على الأقل واكتب رسالة للعميل", "Pick at least one item and write a message"));
      return;
    }
    const summary = wanted.map((position) => items[position]).join("، ");
    updateInsuranceStatus(claim.id, "needs_info", internal.trim() ? `${summary} — ${internal.trim()}` : summary);
    toast.success(t("تم إرسال طلب الاستكمال للعميل", "Request sent to the customer"));
    router.push(detailsPath);
  };

  return (
    <RecordPage>
      <RecordHeader
        back={{ href: detailsPath, label: t("تفاصيل الطلب", "Request details") }}
        title={t("طلب استكمال بيانات أو توضيح", "Ask for more information")}
        subtitle={t("تحديد المستندات الناقصة أو غير الواضحة وإرسال رسالة للعميل.", "Pick what is missing or unclear and message the customer.")}
        actions={
          <>
            <Button asChild size="sm" variant="outline">
              <Link href={detailsPath}>{t("إلغاء", "Cancel")}</Link>
            </Button>
            <Button size="sm" onClick={send}>{t("إرسال طلب الاستكمال للعميل", "Send to customer")}</Button>
          </>
        }
      />
      <div className="grid items-start gap-4 lg:grid-cols-3">
        <Panel className="lg:col-span-2" title={t("المستندات أو البيانات المطلوبة", "Documents or details needed")}>
          <div className="grid gap-3 sm:grid-cols-2">
            {items.map((label, position) => (
              <div key={label} className="flex items-center gap-2 rounded-lg border border-border p-3">
                <Checkbox
                  id={`wanted-${position}`}
                  checked={wanted.includes(position)}
                  onCheckedChange={(value) =>
                    setWanted((prev) => (value === true ? [...prev, position] : prev.filter((item) => item !== position)))
                  }
                />
                <Label htmlFor={`wanted-${position}`} className="text-xs">{label}</Label>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="customer-message">{t("الرسالة الموجهة للعميل (تظهر في حسابه وإشعار الموقع)", "Message to the customer")}</Label>
            <Textarea id="customer-message" rows={3} value={message} onChange={(event) => setMessage(event.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5 border-t border-border pt-3">
            <Label htmlFor="internal-note">{t("ملاحظة داخلية لفريق خدمة العملاء (غير مرئية للعميل)", "Internal note (not shown to the customer)")}</Label>
            <Textarea id="internal-note" rows={2} value={internal} onChange={(event) => setInternal(event.target.value)} />
          </div>
        </Panel>
        <Panel title={t("ملخص الطلب", "Request summary")}>
          <Row label={t("رقم الطلب:", "Request:")}><bdi className="font-mono">{claim.reference}</bdi></Row>
          <Row label={t("العميل:", "Customer:")}>{claim.customerName}</Row>
          <Row label={t("الجهة:", "Insurer:")}>{claim.provider}</Row>
          <Row label={t("الطلب المرتبط:", "Order:")}><bdi className="font-mono text-info">{claim.linkedOrderNumber}</bdi></Row>
          <Row label={t("قناة الإشعار:", "Channel:")}>{t("إشعار الموقع + رسالة حساب", "Website notification + account message")}</Row>
        </Panel>
      </div>
    </RecordPage>
  );
}
