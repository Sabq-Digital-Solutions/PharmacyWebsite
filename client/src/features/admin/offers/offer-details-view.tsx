"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Download, Save } from "lucide-react";
import { useLocale } from "next-intl";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Bar, BarChart, CartesianGrid, Cell, XAxis } from "recharts";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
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
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ADMIN_OFFER_DETAILS, type AdminOfferDetail } from "@/data/admin-offer-details";
import { useAdmin, useAdminState } from "@/features/admin/admin-context";
import { CheckboxField, SelectField, TextField } from "@/features/admin/forms/form-fields";
import { RecordNotFound } from "@/features/admin/forms/form-page";
import { ConfirmDialog, EmptyNote, KpiCards, Panel, RecordPage, Row } from "@/features/admin/forms/record-parts";
import {
  INITIAL_OFFERS,
  OFFERS_PATH,
  offerRules,
  REDEMPTION_LOGS,
  type OfferRules,
  type PromoOfferRecord,
} from "@/features/admin/offers/offer-shared";
import { Link } from "@/i18n/navigation";
import { canAccessModule } from "@/lib/admin-access";

type OfferTab = "overview" | "settings" | "products" | "coupons" | "usage" | "performance" | "activity";

const BACK_PATH = `${OFFERS_PATH}?tab=directory`;
// Same demo "today" the rest of the dashboard uses.
const TODAY = "2026-12-27";

const EMPTY_DETAIL: AdminOfferDetail = { channels: [], codes: [], redemptionCodes: [], daily: [], rejectedPct: 0 };

export function AdminOfferDetailsView({ offerId }: { offerId: string }) {
  const isAr = useLocale() === "ar";
  const [offers] = useAdminState<PromoOfferRecord[]>("offers.list", INITIAL_OFFERS);
  const offer = offers.find((item) => item.id === offerId);
  if (!offer) return <RecordNotFound back={{ href: BACK_PATH, label: isAr ? "الرجوع لدليل العروض" : "Back to offers" }} />;
  return <OfferRecord key={offer.id} offer={offer} />;
}

function OfferRecord({ offer }: { offer: PromoOfferRecord }) {
  const isAr = useLocale() === "ar";
  const t = (ar: string, en: string) => (isAr ? ar : en);
  const { staff, products, offersCoupons, toggleOfferStatus, auditLog } = useAdmin();
  const [, setOffers] = useAdminState<PromoOfferRecord[]>("offers.list", INITIAL_OFFERS);
  const [tab, setTab] = React.useState<OfferTab>("overview");
  const [confirmPause, setConfirmPause] = React.useState(false);
  const [targeting, setTargeting] = React.useState(false);

  const rules = offerRules(offer);
  const detail = ADMIN_OFFER_DETAILS[offer.id] ?? EMPTY_DETAIL;
  const money = (value: number) => `${value.toLocaleString("en", { maximumFractionDigits: 2 })} ${t("ج.م", "EGP")}`;
  const running = offer.status === "active" || offer.status === "expiring";
  const linked = offersCoupons.filter((coupon) => coupon.code === offer.code || coupon.title === offer.title);
  const codes = [
    ...detail.codes,
    ...linked
      .filter((coupon) => !detail.codes.some((row) => row.code === coupon.code))
      .map((coupon) => ({
        code: coupon.code,
        kind: coupon.usageLimit === 1 ? ("single" as const) : ("shared" as const),
        used: coupon.usageCount,
        limit: coupon.usageLimit,
        channel: offer.channelLabel,
      })),
  ];
  const redemptions = REDEMPTION_LOGS.filter(
    (entry) => entry.code === offer.code || detail.redemptionCodes.includes(entry.code),
  );
  const eligible = products.filter((product) =>
    offer.category.startsWith("كل") ? product.dispensing !== "rx_required" : product.category === offer.category,
  );
  const excluded = offer.excluded ?? [];
  const included = eligible.filter((product) => product.dispensing !== "rx_required" && !excluded.includes(product.id));
  const priceAfter = (price: number) => {
    if (rules.discountType === "percentage") {
      return price - Math.min((price * rules.value) / 100, rules.cap ?? Infinity);
    }
    return rules.discountType === "fixed" ? Math.max(price - rules.value, 0) : price;
  };
  const daysLeft = Math.ceil((Date.parse(rules.endsAt.slice(0, 10)) - Date.parse(TODAY)) / 86_400_000) + 1;
  const channelTotal = detail.channels.reduce((total, channel) => total + channel.count, 0);

  const activity = [
    ...(offer.history ?? []),
    ...auditLog
      .filter((entry) => entry.target === offer.code || linked.some((coupon) => coupon.id === entry.target))
      .map((entry) => ({ at: entry.timestamp, actor: entry.actor, action: entry.action, detail: entry.target })),
    ...(detail.approvedBy
      ? [{
          at: rules.startsAt.replace("T", " "),
          actor: detail.approvedBy,
          action: t("اعتماد وتفعيل", "Approved and activated"),
          detail: t("الموافقة على العرض وجدولته", "Offer approved and scheduled"),
        }]
      : []),
  ];

  const patchOffer = (patch: Partial<PromoOfferRecord>, action: string, note: string) =>
    setOffers((prev) =>
      prev.map((item) =>
        item.id === offer.id
          ? { ...item, ...patch, history: [{ at: "الآن", actor: staff.name, action, detail: note }, ...(item.history ?? [])] }
          : item,
      ),
    );

  const setRunning = (next: boolean) => {
    linked
      .filter((coupon) => (next ? coupon.status !== "active" : coupon.status === "active"))
      .forEach((coupon) => toggleOfferStatus(coupon.id));
    patchOffer(
      { status: next ? "active" : "paused", statusLabel: next ? "نشط" : "موقوف مؤقتاً" },
      next ? t("تفعيل العرض", "Offer activated") : t("إيقاف مؤقت", "Offer paused"),
      offer.code,
    );
    toast.success(next ? t("تم تفعيل العرض", "Offer activated") : t("تم إيقاف العرض مؤقتاً", "Offer paused"));
  };

  const tabs: { id: OfferTab; label: string }[] = [
    { id: "overview", label: t("نظرة عامة", "Overview") },
    { id: "settings", label: t("إعدادات العرض", "Settings") },
    { id: "products", label: `${t("المنتجات المؤهلة", "Products")} (${included.length})` },
    { id: "coupons", label: `${t("أكواد الكوبونات", "Coupon codes")} (${codes.length})` },
    { id: "usage", label: `${t("الاستخدام والاسترداد", "Redemptions")} (${offer.usageCount.toLocaleString("en")})` },
    { id: "performance", label: t("الأداء", "Performance") },
    { id: "activity", label: t("سجل النشاط", "Activity") },
  ];
  const currentLabel = tabs.find((item) => item.id === tab)?.label.replace(/ \([\d,]+\)$/, "");

  const actions = {
    overview: (
      <>
        {running || offer.status === "paused" ? (
          <Button size="sm" variant="outline" onClick={() => (running ? setConfirmPause(true) : setRunning(true))}>
            {running ? t("إيقاف مؤقت", "Pause") : t("استئناف العرض", "Resume")}
          </Button>
        ) : null}
        {offer.status === "pending_approval" ? (
          <Button size="sm" variant="success" onClick={() => setRunning(true)}>{t("اعتماد العرض", "Approve offer")}</Button>
        ) : null}
        <Button size="sm" onClick={() => setTab("settings")}>{t("تعديل العرض", "Edit offer")}</Button>
      </>
    ),
    settings: null,
    products: <Button size="sm" onClick={() => setTargeting(true)}>{t("تعديل قواعد الاستهداف", "Edit targeting")}</Button>,
    coupons: (
      <Button asChild size="sm">
        <Link href={`${OFFERS_PATH}/coupons/new`}>{t("توليد أكواد جديدة", "Generate codes")}</Link>
      </Button>
    ),
    usage: (
      <Button size="sm" variant="outline" onClick={() => toast.info(t("التصدير يحتاج ربط الـ backend", "Export needs the backend"))}>
        <Download />
        {t("تصدير السجل", "Export log")}
      </Button>
    ),
    performance: canAccessModule(staff.role, "reports") ? (
      <Button asChild size="sm" variant="outline">
        <Link href="/admin/reports">{t("فتح في التقارير والتحليلات", "Open in reports")}</Link>
      </Button>
    ) : null,
    activity: null,
  }[tab];

  return (
    <Tabs value={tab} onValueChange={(value) => setTab(value as OfferTab)}>
      <RecordPage>
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <Button asChild size="xs" variant="outline">
                  <Link href={BACK_PATH}>{t("الرجوع لدليل العروض", "Back to offers")}</Link>
                </Button>
                <bdi className="font-mono text-xs text-muted-foreground">{offer.code}</bdi>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-primary">
                  {offer.title}
                  {tab === "overview" || tab === "settings" ? null : ` — ${currentLabel}`}
                </h1>
                <Badge variant={running ? "success" : offer.status === "scheduled" ? "info" : offer.status === "pending_approval" ? "warning" : "outline"}>
                  {offer.statusLabel}
                </Badge>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">{actions}</div>
          </div>
          <TabsList variant="line" className="w-full flex-wrap justify-start border-b border-border group-data-horizontal/tabs:h-auto">
            {tabs.map((item) => (
              <TabsTrigger key={item.id} value={item.id} className="h-9 flex-none px-3 text-xs font-semibold">
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value="overview" className="flex flex-col gap-4">
          <KpiCards
            className="xl:grid-cols-4"
            items={[
              {
                label: t("إجمالي الاسترداد الناجح", "Successful redemptions"),
                value: <bdi>{offer.usageCount.toLocaleString("en")} / {offer.usageLimit?.toLocaleString("en") ?? "∞"}</bdi>,
                hint: offer.usageLimit ? t(`${((offer.usageCount / offer.usageLimit) * 100).toFixed(1)}% من الحد الأقصى`, `${((offer.usageCount / offer.usageLimit) * 100).toFixed(1)}% of the limit`) : t("بدون حد أقصى", "No limit"),
              },
              {
                label: t("إجمالي الخصم الممنوح", "Total discount given"),
                value: money(offer.discountedTotal),
                hint: offer.usageCount ? t(`متوسط الخصم ${money(offer.discountedTotal / offer.usageCount)}/طلب`, `Average ${money(offer.discountedTotal / offer.usageCount)} per order`) : undefined,
              },
              {
                label: t("الفترة المتبقية", "Time left"),
                value: daysLeft > 0 ? t(`${daysLeft} يوم`, `${daysLeft} days`) : t("انتهى", "Ended"),
                hint: <bdi>{t("ينتهي ", "Ends ")}{rules.endsAt.replace("T", " ")}</bdi>,
              },
              { label: t("القنوات المفعلة", "Channels"), value: offer.channelLabel },
            ]}
          />
          <div className="grid items-start gap-4 lg:grid-cols-3">
            <Panel className="lg:col-span-2" title={t("ملخص العرض والسياسات", "Offer and policy summary")}>
              <div className="flex flex-col divide-y divide-border [&>div]:py-2">
                <Row label={t("النوع والقيمة", "Type and value")}>{offer.discountLabel}</Row>
                <Row label={t("الحد الأدنى للطلب", "Minimum order")}>{money(offer.minOrder)}</Row>
                <Row label={t("الفئة المستهدفة", "Target category")}>{offer.category}</Row>
                <Row label={t("سياسة الدمج", "Stacking")}>
                  {rules.stacking === "none" ? t("غير قابل للدمج مع كوبونات أخرى", "Cannot be combined") : t("قابل للدمج", "Can be combined")}
                </Row>
                <Row label={t("حالة الاعتماد", "Approval")}>
                  {offer.status === "pending_approval" || offer.status === "draft"
                    ? t("لم يعتمد بعد", "Not approved yet")
                    : detail.approvedBy
                      ? t(`معتمد بواسطة ${detail.approvedBy}`, `Approved by ${detail.approvedBy}`)
                      : t("معتمد", "Approved")}
                </Row>
              </div>
            </Panel>
            <Panel title={t("توزيع الاستخدام حسب القناة", "Usage by channel")}>
              {channelTotal ? (
                detail.channels.map((channel) => (
                  <div key={channel.label} className="flex flex-col gap-1 text-xs">
                    <div className="flex justify-between">
                      <span>{channel.label}</span>
                      <bdi>{channel.count} ({((channel.count / channelTotal) * 100).toFixed(1)}%)</bdi>
                    </div>
                    <Progress value={(channel.count / channelTotal) * 100} aria-label={channel.label} />
                  </div>
                ))
              ) : (
                <p className="text-xs text-muted-foreground">{t("لا يوجد استخدام بعد.", "No redemptions yet.")}</p>
              )}
            </Panel>
          </div>
        </TabsContent>

        <TabsContent value="settings">
          <OfferSettings offer={offer} rules={rules} onSave={patchOffer} />
        </TabsContent>

        <TabsContent value="products">
          {eligible.length ? (
            <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
              <Table className="[&_td]:whitespace-normal [&_th]:whitespace-normal">
                <TableHeader className="bg-background">
                  <TableRow>
                    <TableHead>{t("المنتج ورمز SKU", "Product and SKU")}</TableHead>
                    <TableHead>{t("الفئة / العلامة", "Category / brand")}</TableHead>
                    <TableHead>{t("السعر الأصلي", "Price")}</TableHead>
                    <TableHead>{t("السعر بعد العرض", "Offer price")}</TableHead>
                    <TableHead>{t("توفر المخزون (معلوماتي)", "Stock (info)")}</TableHead>
                    <TableHead>{t("الحالة في العرض", "In offer")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {eligible.map((product) => {
                    const stock = Object.values(product.stockByBranch).reduce((total, qty) => total + qty, 0);
                    const inOffer = included.includes(product);
                    return (
                      <TableRow key={product.id}>
                        <TableCell className="text-xs">
                          <p className="font-semibold">{product.name}</p>
                          <bdi className="font-mono text-muted-foreground">{product.sku}</bdi>
                        </TableCell>
                        <TableCell className="text-xs">{product.category} • {product.brand}</TableCell>
                        <TableCell className="text-xs">{money(product.salePrice)}</TableCell>
                        <TableCell className="text-xs font-bold text-primary">{inOffer ? money(priceAfter(product.salePrice)) : "—"}</TableCell>
                        <TableCell>
                          <Badge variant={stock === 0 ? "destructive" : stock < 20 ? "warning" : "success"}>
                            {stock === 0 ? t("نفد", "Out of stock") : t(`${stock} عبوة`, `${stock} units`)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={inOffer ? "info" : "outline"}>
                            {inOffer
                              ? t("مشمول", "Included")
                              : product.dispensing === "rx_required"
                                ? t("مستثنى (روشتة)", "Excluded (Rx)")
                                : t("مستثنى يدوياً", "Excluded")}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Card>
          ) : (
            <EmptyNote>{t(`لا توجد منتجات مسجلة في تصنيف "${offer.category}".`, `No products in "${offer.category}".`)}</EmptyNote>
          )}
        </TabsContent>

        <TabsContent value="coupons">
          {codes.length ? (
            <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
              <Table>
                <TableHeader className="bg-background">
                  <TableRow>
                    <TableHead>{t("كود الكوبون", "Code")}</TableHead>
                    <TableHead>{t("النوع", "Type")}</TableHead>
                    <TableHead>{t("الاستخدام / الحد", "Used / limit")}</TableHead>
                    <TableHead>{t("القناة", "Channel")}</TableHead>
                    <TableHead>{t("الحالة", "Status")}</TableHead>
                    <TableHead>{t("إجراء", "Action")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {codes.map((row) => (
                    <TableRow key={row.code}>
                      <TableCell className="font-mono font-bold">{row.code}</TableCell>
                      <TableCell className="text-xs">
                        {row.kind === "single" ? t("كود فردي مولد تلقائياً", "Single-use code") : t("كود عام متعدد الاستخدام", "Shared code")}
                      </TableCell>
                      <TableCell className="text-xs"><bdi>{row.used} / {row.limit}</bdi></TableCell>
                      <TableCell className="text-xs">{row.channel}</TableCell>
                      <TableCell>
                        <Badge variant={row.used >= row.limit ? "outline" : running ? "success" : "warning"}>
                          {row.used >= row.limit ? t("مستنفد", "Used up") : running ? t("نشط", "Active") : t("غير مفعل", "Not live")}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => {
                            navigator.clipboard
                              .writeText(row.code)
                              .then(() => toast.success(t("تم نسخ الكود", "Code copied")))
                              .catch(() => toast.error(t("تعذر النسخ، انسخ الكود يدوياً", "Could not copy, select the code")));
                          }}
                        >
                          {t("نسخ الكود", "Copy")}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          ) : (
            <EmptyNote>{t("لا توجد أكواد لهذا العرض بعد.", "No codes for this offer yet.")}</EmptyNote>
          )}
        </TabsContent>

        <TabsContent value="usage">
          {redemptions.length ? (
            <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
              <Table className="[&_td]:whitespace-normal [&_th]:whitespace-normal">
                <TableHeader className="bg-background">
                  <TableRow>
                    <TableHead>{t("التاريخ والوقت", "When")}</TableHead>
                    <TableHead>{t("الكود", "Code")}</TableHead>
                    <TableHead>{t("العميل (مقنع)", "Customer (masked)")}</TableHead>
                    <TableHead>{t("المرجع / القناة", "Reference")}</TableHead>
                    <TableHead>{t("الخصم", "Discount")}</TableHead>
                    <TableHead>{t("الحالة", "Status")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {redemptions.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell className="text-xs"><bdi>{entry.timestamp}</bdi></TableCell>
                      <TableCell className="font-mono text-xs">{entry.code}</TableCell>
                      <TableCell className="text-xs">{entry.customer}</TableCell>
                      <TableCell className="text-xs">{entry.ref}</TableCell>
                      <TableCell className="text-xs font-bold">{entry.discount}</TableCell>
                      <TableCell>
                        <Badge variant={entry.status === "redeemed" ? "success" : "destructive"}>{entry.statusLabel}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          ) : (
            <EmptyNote>{t("لا توجد عمليات استرداد بعد.", "No redemptions yet.")}</EmptyNote>
          )}
        </TabsContent>

        <TabsContent value="performance" className="flex flex-col gap-4">
          <KpiCards
            className="xl:grid-cols-4"
            items={[
              { label: t("إجمالي قيمة الطلبات المرتبطة", "Attributed order value"), value: money(offer.ordersValue) },
              { label: t("إجمالي الخصم الممنوح", "Total discount"), value: money(offer.discountedTotal) },
              { label: t("متوسط قيمة الطلب بالعرض", "Average order"), value: offer.usageCount ? money(offer.ordersValue / offer.usageCount) : "—" },
              { label: t("نسبة المحاولات المرفوضة", "Rejected attempts"), value: offer.usageCount ? `${detail.rejectedPct}%` : "—" },
            ]}
          />
          {detail.daily.length ? (
            <DailyChart data={detail.daily} isAr={isAr} />
          ) : (
            <EmptyNote>{t("لا توجد بيانات أداء بعد.", "No performance data yet.")}</EmptyNote>
          )}
        </TabsContent>

        <TabsContent value="activity">
          {activity.length ? (
            <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
              <Table className="[&_td]:whitespace-normal [&_th]:whitespace-normal">
                <TableHeader className="bg-background">
                  <TableRow>
                    <TableHead>{t("التاريخ والوقت", "When")}</TableHead>
                    <TableHead>{t("المستخدم", "User")}</TableHead>
                    <TableHead>{t("الإجراء", "Action")}</TableHead>
                    <TableHead>{t("التفاصيل", "Details")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activity.map((entry, index) => (
                    <TableRow key={`${entry.at}-${index}`}>
                      <TableCell className="text-xs"><bdi>{entry.at}</bdi></TableCell>
                      <TableCell className="text-xs">{entry.actor}</TableCell>
                      <TableCell><Badge variant="info">{entry.action}</Badge></TableCell>
                      <TableCell className="text-xs text-muted-foreground">{entry.detail}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          ) : (
            <EmptyNote>{t("لا يوجد نشاط مسجل.", "No activity yet.")}</EmptyNote>
          )}
        </TabsContent>

        <ConfirmDialog
          open={confirmPause}
          destructive
          title={t("إيقاف العرض مؤقتاً", "Pause offer")}
          description={t(`لن يُطبق ${offer.title} وأكواده على الطلبات الجديدة حتى الاستئناف.`, `${offer.title} and its codes stop applying until resumed.`)}
          confirmLabel={t("إيقاف العرض", "Pause offer")}
          onClose={() => setConfirmPause(false)}
          onConfirm={() => setRunning(false)}
        />

        {targeting ? (
          <TargetingDialog
            products={eligible.filter((product) => product.dispensing !== "rx_required")}
            excluded={excluded}
            onClose={() => setTargeting(false)}
            onSave={(next) => {
              patchOffer({ excluded: next }, t("تعديل قواعد الاستهداف", "Targeting updated"), t(`${next.length} منتج مستثنى يدوياً`, `${next.length} excluded`));
              toast.success(t("تم حفظ قواعد الاستهداف", "Targeting saved"));
            }}
          />
        ) : null}
      </RecordPage>
    </Tabs>
  );
}

function TargetingDialog({
  products,
  excluded,
  onClose,
  onSave,
}: {
  products: { id: string; name: string; sku: string }[];
  excluded: string[];
  onClose: () => void;
  onSave: (excluded: string[]) => void;
}) {
  const isAr = useLocale() === "ar";
  const t = (ar: string, en: string) => (isAr ? ar : en);
  const [draft, setDraft] = React.useState(excluded);
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("تعديل قواعد الاستهداف", "Edit targeting")}</DialogTitle>
          <DialogDescription>{t("ألغِ تحديد المنتج لاستثنائه من العرض.", "Untick a product to leave it out.")}</DialogDescription>
        </DialogHeader>
        <div className="flex max-h-72 flex-col gap-3 overflow-y-auto">
          {products.map((product) => (
            <div key={product.id} className="flex items-center gap-2">
              <Checkbox
                id={`target-${product.id}`}
                checked={!draft.includes(product.id)}
                onCheckedChange={(value) =>
                  setDraft((prev) => (value === true ? prev.filter((id) => id !== product.id) : [...prev, product.id]))
                }
              />
              <Label htmlFor={`target-${product.id}`} className="text-xs">{product.name}</Label>
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>{t("إلغاء", "Cancel")}</Button>
          <Button
            onClick={() => {
              onSave(draft);
              onClose();
            }}
          >
            {t("حفظ الاستهداف", "Save targeting")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const amount = z.string().trim().refine((value) => value === "" || Number(value) >= 0, "invalidNumber");
const positive = z.string().trim().min(1, "required").refine((value) => Number(value) > 0, "positiveNumber");

const settingsSchema = z
  .object({
    discountType: z.enum(["percentage", "fixed", "free_delivery", "bogo"]),
    value: amount,
    cap: amount,
    minOrder: amount,
    usageLimit: amount,
    perCustomer: positive,
    priority: positive,
    stacking: z.enum(["none", "stackable"]),
    startsAt: z.string().min(1, "required"),
    endsAt: z.string().min(1, "required"),
    web: z.boolean(),
    pos: z.boolean(),
  })
  .superRefine((data, ctx) => {
    const value = Number(data.value);
    if ((data.discountType === "percentage" || data.discountType === "fixed") && !(value > 0)) {
      ctx.addIssue({ code: "custom", path: ["value"], message: "positiveNumber" });
    }
    if (data.discountType === "percentage" && value > 100) {
      ctx.addIssue({ code: "custom", path: ["value"], message: "invalidNumber" });
    }
    if (data.endsAt <= data.startsAt) ctx.addIssue({ code: "custom", path: ["endsAt"], message: "endAfterStart" });
    if (!data.web && !data.pos) ctx.addIssue({ code: "custom", path: ["web"], message: "selectOne" });
  });

type SettingsValues = z.infer<typeof settingsSchema>;

function OfferSettings({
  offer,
  rules,
  onSave,
}: {
  offer: PromoOfferRecord;
  rules: OfferRules;
  onSave: (patch: Partial<PromoOfferRecord>, action: string, note: string) => void;
}) {
  const isAr = useLocale() === "ar";
  const t = (ar: string, en: string) => (isAr ? ar : en);
  const values: SettingsValues = {
    discountType: rules.discountType,
    value: String(rules.value || ""),
    cap: rules.cap === null ? "" : String(rules.cap),
    minOrder: String(offer.minOrder),
    usageLimit: offer.usageLimit === null ? "" : String(offer.usageLimit),
    perCustomer: String(rules.perCustomer),
    priority: String(rules.priority),
    stacking: rules.stacking,
    startsAt: rules.startsAt,
    endsAt: rules.endsAt,
    web: rules.web,
    pos: rules.pos,
  };
  const form = useForm<SettingsValues>({ resolver: zodResolver(settingsSchema), defaultValues: values });
  const { control } = form;
  const type = useWatch({ control, name: "discountType" });
  const priced = type === "percentage" || type === "fixed";

  const save = (next: SettingsValues) => {
    const limit = next.usageLimit ? Number(next.usageLimit) : null;
    if (limit !== null && limit < offer.usageCount) {
      form.setError("usageLimit", { message: "invalidNumber" });
      return;
    }
    const value = Number(next.value || 0);
    const cap = next.cap ? Number(next.cap) : null;
    const discountLabel =
      next.discountType === "percentage"
        ? `${value}%${cap ? ` (حد ${cap} EGP)` : ""}`
        : next.discountType === "fixed"
          ? `${value} EGP`
          : offer.discountLabel;
    onSave(
      {
        discountLabel,
        minOrder: Number(next.minOrder || 0),
        usageLimit: limit,
        channel: next.pos ? "web_and_pos" : "web_only",
        channelLabel: next.pos ? (next.web ? "الموقع + POS الجيش" : "POS الجيش") : "الموقع فقط",
        validRange: `${next.startsAt.slice(0, 10)} → ${next.endsAt.slice(0, 10)}`,
        rules: {
          discountType: next.discountType,
          value,
          cap,
          perCustomer: Number(next.perCustomer),
          priority: Number(next.priority),
          stacking: next.stacking,
          startsAt: next.startsAt,
          endsAt: next.endsAt,
          web: next.web,
          pos: next.pos,
        },
      },
      t("تعديل الإعدادات", "Settings updated"),
      discountLabel,
    );
    form.reset(next);
    toast.success(t("تم حفظ تعديلات العرض", "Offer saved"));
  };

  return (
    <form noValidate onSubmit={form.handleSubmit(save)} className="flex flex-col gap-4">
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Panel title={t("قواعد الخصم والحدود (قابلة للتعديل)", "Discount rules and limits")}>
          <div className="grid gap-3 sm:grid-cols-2">
            <SelectField
              control={control}
              name="discountType"
              label={t("نوع الخصم", "Discount type")}
              options={[
                { value: "percentage", label: t("نسبة مئوية (%)", "Percentage") },
                { value: "fixed", label: t("مبلغ ثابت (ج.م)", "Fixed amount") },
                { value: "free_delivery", label: t("توصيل مجاني", "Free delivery") },
                { value: "bogo", label: t("اشترِ 2 واحصل على 1", "Buy 2 get 1") },
              ]}
            />
            <TextField control={control} name="value" type="number" dir="ltr" disabled={!priced} label={t("القيمة", "Value")} />
            <TextField control={control} name="cap" type="number" dir="ltr" disabled={type !== "percentage"} label={t("سقف الخصم (ج.م)", "Cap (EGP)")} />
            <TextField control={control} name="minOrder" type="number" dir="ltr" label={t("الحد الأدنى للطلب (ج.م)", "Minimum order (EGP)")} />
            <TextField control={control} name="usageLimit" type="number" dir="ltr" label={t("الحد الكلي للاستخدام", "Total limit")} />
            <TextField control={control} name="perCustomer" type="number" dir="ltr" label={t("الحد لكل عميل", "Per customer")} />
          </div>
        </Panel>
        <Panel title={t("الجدولة والأولوية وسياسة الدمج", "Schedule, priority and stacking")}>
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField control={control} name="startsAt" type="datetime-local" dir="ltr" label={t("تاريخ البداية", "Starts")} />
            <TextField control={control} name="endsAt" type="datetime-local" dir="ltr" label={t("تاريخ الانتهاء", "Ends")} />
            <TextField control={control} name="priority" type="number" dir="ltr" label={t("الأولوية", "Priority")} />
            <SelectField
              control={control}
              name="stacking"
              label={t("سياسة الدمج", "Stacking")}
              options={[
                { value: "none", label: t("غير قابل للدمج", "Cannot be combined") },
                { value: "stackable", label: t("قابل للدمج", "Can be combined") },
              ]}
            />
          </div>
          <CheckboxField control={control} name="web" label={t("تطبيق الخصم على الموقع الإلكتروني", "Apply on the website")} />
          <CheckboxField control={control} name="pos" label={t("تطبيق الخصم في فروع POS المدعومة (شارع الجيش)", "Apply at supported POS branches")} />
        </Panel>
      </div>
      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={!form.formState.isDirty}>
          <Save />
          {t("حفظ التعديلات", "Save changes")}
        </Button>
      </div>
    </form>
  );
}

function DailyChart({ data, isAr }: { data: AdminOfferDetail["daily"]; isAr: boolean }) {
  const config = { count: { label: isAr ? "عمليات الاسترداد" : "Redemptions", color: "var(--primary)" } } satisfies ChartConfig;
  return (
    <Panel
      title={isAr ? "الاسترداد اليومي للعرض (آخر 7 أيام)" : "Daily redemptions (last 7 days)"}
      aside={<Badge variant="info">{isAr ? "استخدام فعلي بدون احتساب هامش ربح" : "Usage only, not margin"}</Badge>}
    >
      <ChartContainer config={config} className="h-56 w-full">
        <BarChart data={data} accessibilityLayer>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="day" tickLine={false} axisLine={false} reversed={isAr} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar dataKey="count" radius={[4, 4, 0, 0]}>
            {data.map((item, index) => (
              <Cell key={item.day} fill={index === data.length - 1 ? "var(--info)" : "var(--color-count)"} />
            ))}
          </Bar>
        </BarChart>
      </ChartContainer>
      <Table className="sr-only">
        <TableHeader>
          <TableRow>
            <TableHead>{isAr ? "اليوم" : "Day"}</TableHead>
            <TableHead>{config.count.label}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((item) => (
            <TableRow key={item.day}>
              <TableCell>{item.day}</TableCell>
              <TableCell>{item.count}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Panel>
  );
}
