"use client";

import * as React from "react";
import {
  Bell,
  CheckCheck,
  FileEdit,
  Plus,
  Save,
  Settings,
  Tag,
} from "lucide-react";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAdmin } from "@/features/admin/admin-context";
import type { AdminOfferCoupon } from "@/types/admin";
import type { Locale } from "@/types/domain";

export function AdminOffersCouponsView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const { offersCoupons, addOfferCoupon, toggleOfferStatus } = useAdmin();
  const [discountType, setDiscountType] =
    React.useState<AdminOfferCoupon["discountType"]>("percentage");
  const [minOrder, setMinOrder] = React.useState("150");
  const [usageLimit, setUsageLimit] = React.useState("300");
  const [validUntil, setValidUntil] = React.useState("2027-03-31");

  const handleAddCoupon = () => {
    const value = Number(discount);
    if (!code.trim() || !title.trim() || !validUntil) {
      toast.error(isAr ? "الكود والعنوان وتاريخ الانتهاء مطلوبين" : "Code, title and expiry date are required");
      return;
    }
    if (!(value > 0) || (discountType === "percentage" && value > 100)) {
      toast.error(isAr ? "قيمة الخصم غير صحيحة" : "Invalid discount value");
      return;
    }
    if (!(Number(minOrder) >= 0) || !(Number(usageLimit) > 0)) {
      toast.error(isAr ? "الحد الأدنى وعدد مرات الاستخدام غير صحيحين" : "Invalid minimum order or usage limit");
      return;
    }
    if (offersCoupons.some((o) => o.code === code.trim())) {
      toast.error(isAr ? "كود الكوبون مستخدم بالفعل" : "Coupon code already exists");
      return;
    }
    addOfferCoupon({
      code: code.trim(),
      title: title.trim(),
      discountType,
      discountValue: value,
      minOrder: Number(minOrder),
      usageLimit: Number(usageLimit),
      validUntil,
      status: "active",
    });
    setCode("");
    setTitle("");
    toast.success(isAr ? "تم إنشاء الكوبون بنجاح" : "Coupon created");
  };
  const [code, setCode] = React.useState("");
  const [title, setTitle] = React.useState("");
  const [discount, setDiscount] = React.useState("15");

  return (
    <div className="mx-auto flex max-w-350 flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-primary">
          <Tag className="size-6 text-info" />
          <span>{isAr ? "العروض والكوبونات" : "Offers & Coupons"}</span>
        </h1>
        <p className="text-xs text-muted-foreground sm:text-sm">
          {isAr
            ? "إدارة الحملات الترويجية وأكواد الخصم الخاصة بمتجر صيدليات آل عمران داخل السويس."
            : "Manage promotional campaigns and discount codes for Al-Omran Suez storefront."}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0 lg:col-span-8">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{isAr ? "كود الخصم" : "Code"}</TableHead>
                <TableHead>{isAr ? "العرض" : "Campaign"}</TableHead>
                <TableHead>{isAr ? "القيمة" : "Discount"}</TableHead>
                <TableHead>{isAr ? "الاستخدام" : "Usage"}</TableHead>
                <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                <TableHead>{isAr ? "تفعيل" : "Toggle"}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {offersCoupons.map((o) => (
                <TableRow key={o.id}>
                  <TableCell className="font-mono text-xs font-bold text-primary">{o.code}</TableCell>
                  <TableCell className="text-xs font-semibold">{o.title}</TableCell>
                  <TableCell className="font-mono text-xs font-bold text-accent">
                    {o.discountType === "percentage" ? `${o.discountValue}%` : `${o.discountValue} EGP`}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {o.usageCount} / {o.usageLimit}
                  </TableCell>
                  <TableCell>
                    <Badge variant={o.status === "active" ? "success" : o.status === "scheduled" ? "info" : "outline"}>
                      {o.status === "active" ? (isAr ? "نشط" : "Active") : o.status === "scheduled" ? (isAr ? "مجدول" : "Scheduled") : isAr ? "منتهي" : "Expired"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={o.status === "active"}
                      onCheckedChange={() => {
                        toggleOfferStatus(o.id);
                        toast.success(isAr ? "تم تحديث حالة العرض" : "Offer status updated");
                      }}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>

        <Card className="gap-3 rounded-xl border border-border bg-card p-5 lg:col-span-4">
          <h2 className="text-base font-bold text-primary">
            {isAr ? "إنشاء كوبون خصم جديد" : "Create New Coupon"}
          </h2>
          <div className="flex flex-col gap-1.5">
            <Label>{isAr ? "كود الكوبون" : "Coupon Code"}</Label>
            <Input dir="ltr" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="ALOMRAN15" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>{isAr ? "عنوان العرض" : "Offer Title"}</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="خصم 15% على الطلب الأول" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>{isAr ? "نوع الخصم" : "Discount Type"}</Label>
            <Select
              value={discountType}
              onValueChange={(v) => setDiscountType(v as AdminOfferCoupon["discountType"])}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="percentage">{isAr ? "نسبة مئوية (%)" : "Percentage (%)"}</SelectItem>
                <SelectItem value="fixed">{isAr ? "مبلغ ثابت (ج.م)" : "Fixed amount (EGP)"}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>{isAr ? "قيمة الخصم" : "Discount Value"}</Label>
            <Input type="number" min={1} value={discount} onChange={(e) => setDiscount(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "الحد الأدنى للطلب" : "Minimum Order"}</Label>
              <Input type="number" min={0} value={minOrder} onChange={(e) => setMinOrder(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "حد الاستخدام" : "Usage Limit"}</Label>
              <Input type="number" min={1} value={usageLimit} onChange={(e) => setUsageLimit(e.target.value)} />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>{isAr ? "ساري حتى" : "Valid Until"}</Label>
            <Input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} />
          </div>
          <Button
            type="button"
            className="mt-1 gap-1.5"
            onClick={handleAddCoupon}
          >
            <Plus className="size-4" />
            <span>{isAr ? "إضافة الكوبون" : "Add Coupon"}</span>
          </Button>
        </Card>
      </div>
    </div>
  );
}

export function AdminContentManagementView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const [bannerText, setBannerText] = React.useState(
    "خدمة التوصيل متاحة داخل مدينة السويس — اطلب بالروشتة أو بالتأمين الطبي بسهولة."
  );
  const [heroTitle, setHeroTitle] = React.useState(
    "صحتك واحتياجاتك اليومية... في مكان واحد"
  );
  const [promoEnabled, setPromoEnabled] = React.useState(true);

  return (
    <div className="mx-auto flex max-w-350 flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-primary">
          <FileEdit className="size-6 text-info" />
          <span>{isAr ? "إدارة محتوى الموقع" : "Website Content Management"}</span>
        </h1>
        <p className="text-xs text-muted-foreground sm:text-sm">
          {isAr
            ? "تحديث شريط الإعلانات العلوي، بنرات الصفحة الرئيسية، والنصوص التعريفية للموقع."
            : "Update announcement bar, homepage hero banners, and storefront copy."}
        </p>
      </div>

      <Card className="max-w-2xl gap-4 rounded-xl border border-border bg-card p-6">
        <div className="flex flex-col gap-1.5">
          <Label>{isAr ? "نص الشريط الإعلاني العلوي" : "Top Announcement Bar"}</Label>
          <Input value={bannerText} onChange={(e) => setBannerText(e.target.value)} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>{isAr ? "العنوان الرئيسي في الصفحة الأولى" : "Homepage Hero Title"}</Label>
          <Textarea value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} />
        </div>
        <div className="flex items-center justify-between rounded-xl border border-border bg-background p-4">
          <div>
            <p className="text-sm font-bold text-primary">
              {isAr ? "إظهار بانر عروض العناية اليومية" : "Show Daily Care Promo Banner"}
            </p>
            <p className="text-xs text-muted-foreground">
              {isAr ? "التحكم في ظهور البانر الترويجي بمنتصف الصفحة الرئيسية" : "Toggle mid-page promotional banner"}
            </p>
          </div>
          <Switch checked={promoEnabled} onCheckedChange={setPromoEnabled} />
        </div>
        <Button
          type="button"
          className="w-fit gap-1.5"
          onClick={() => toast.success(isAr ? "تم حفظ ونشر تحديثات المحتوى" : "Content saved")}
        >
          <Save className="size-4" />
          <span>{isAr ? "حفظ التعديلات" : "Save Changes"}</span>
        </Button>
      </Card>
    </div>
  );
}

export function AdminNotificationsCenterView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAdmin();

  return (
    <div className="mx-auto flex max-w-350 flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-primary">
            <Bell className="size-6 text-info" />
            <span>{isAr ? "مركز الإشعارات والتنبيهات" : "Notifications Center"}</span>
          </h1>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {isAr
              ? "تنبيهات التشغيل الحرجة للوصفات الطبية والتأمين ونقص المخزون ومزامنة POS."
              : "Operational alerts for prescriptions, insurance, low stock, and POS sync."}
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={markAllNotificationsRead}>
          <CheckCheck className="size-4" />
          <span>{isAr ? "تحديد الكل كمقروء" : "Mark All Read"}</span>
        </Button>
      </div>

      <Card className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card p-0">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`flex flex-wrap items-center justify-between gap-3 p-4 ${
              !n.read ? "bg-info-soft/40" : ""
            }`}
          >
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-primary">{n.title}</span>
                {!n.read ? <Badge variant="accent">{isAr ? "جديد" : "New"}</Badge> : null}
              </div>
              <p className="text-xs text-muted-foreground">
                {n.body} • {n.timeAgo}
              </p>
            </div>
            <Button asChild variant="outline" size="xs" onClick={() => markNotificationRead(n.id)}>
              <Link href={n.href}>{isAr ? "الانتقال للوحدة" : "Open Module"}</Link>
            </Button>
          </div>
        ))}
      </Card>
    </div>
  );
}

export function AdminSettingsView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const [pharmacyName, setPharmacyName] = React.useState("صيدليات آل عمران — السويس");
  const [deliveryZone, setDeliveryZone] = React.useState("مدينة السويس فقط (أحياء الأربعين، فيصل، السويس، بورتوفيق)");
  const [autoPosSync, setAutoPosSync] = React.useState(true);
  const [strictRx, setStrictRx] = React.useState(true);

  return (
    <div className="mx-auto flex max-w-350 flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-primary">
          <Settings className="size-6 text-info" />
          <span>{isAr ? "إعدادات النظام المركزي" : "System Settings"}</span>
        </h1>
        <p className="text-xs text-muted-foreground sm:text-sm">
          {isAr
            ? "إعدادات نطاق التوصيل داخل السويس، سياسات مراجعة الصيدلي، ومزامنة نقاط البيع."
            : "Suez delivery zone rules, pharmacist verification policies, and POS sync defaults."}
        </p>
      </div>

      <Card className="max-w-2xl gap-4 rounded-xl border border-border bg-card p-6">
        <div className="flex flex-col gap-1.5">
          <Label>{isAr ? "اسم المؤسسة الصيدلانية" : "Pharmacy Organization Name"}</Label>
          <Input value={pharmacyName} onChange={(e) => setPharmacyName(e.target.value)} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>{isAr ? "نطاق التوصيل المعتمد" : "Authorized Delivery Zone"}</Label>
          <Input value={deliveryZone} onChange={(e) => setDeliveryZone(e.target.value)} />
        </div>
        <div className="flex items-center justify-between rounded-xl border border-border bg-background p-4">
          <div>
            <p className="text-sm font-bold text-primary">
              {isAr ? "تفعيل المزامنة التلقائية مع أنظمة POS" : "Enable Auto POS Sync"}
            </p>
            <p className="text-xs text-muted-foreground">
              {isAr ? "مزامنة دورية كل 15 دقيقة للفروع المتصلة بواجهة API" : "Sync every 15 min for API-connected branches"}
            </p>
          </div>
          <Switch checked={autoPosSync} onCheckedChange={setAutoPosSync} />
        </div>
        <div className="flex items-center justify-between rounded-xl border border-border bg-background p-4">
          <div>
            <p className="text-sm font-bold text-primary">
              {isAr ? "إلزام مراجعة الصيدلي لأدوية الروشتة" : "Strict Pharmacist Rx Approval"}
            </p>
            <p className="text-xs text-muted-foreground">
              {isAr ? "منع تجهيز أي طلب يحتوي على دواء Rx قبل اعتماد الصيدلي" : "Block fulfillment until pharmacist signs off"}
            </p>
          </div>
          <Switch checked={strictRx} onCheckedChange={setStrictRx} />
        </div>
        <Button
          type="button"
          className="w-fit gap-1.5"
          onClick={() => toast.success(isAr ? "تم حفظ إعدادات النظام" : "Settings saved")}
        >
          <Save className="size-4" />
          <span>{isAr ? "حفظ الإعدادات" : "Save Settings"}</span>
        </Button>
      </Card>
    </div>
  );
}
