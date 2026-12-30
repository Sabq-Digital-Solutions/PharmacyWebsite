"use client";

import * as React from "react";
import {
  ArrowLeft,
  Building2,
  CreditCard,
  Globe,
  History,
  LogOut,
  Plug,
  Save,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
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
} from "@/components/ui/dialog";
import { useAdmin, useAdminState } from "@/features/admin/admin-context";
import { INTEGRATIONS } from "@/features/admin/settings/integrations-shared";
import type { Locale } from "@/types/domain";

type SettingsSubTab =
  | "overview"
  | "general"
  | "branches"
  | "orders"
  | "payments"
  | "integrations"
  | "security"
  | "audit";

interface ActiveSessionRow {
  id: string;
  user: string;
  role: string;
  device: string;
  location: string;
  lastActive: string;
  current: boolean;
}

const INITIAL_SESSIONS: ActiveSessionRow[] = [
  {
    id: "ses-1",
    user: "د. محمود عمران",
    role: "Owner",
    device: "Chrome 131 • Windows 11",
    location: "السويس — شارع الجيش",
    lastActive: "نشط الآن",
    current: true,
  },
  {
    id: "ses-2",
    user: "د. سارة المنشاوي",
    role: "Pharmacist",
    device: "Edge 131 • Windows 10",
    location: "السويس — حي الأربعين",
    lastActive: "منذ 4 دقائق",
    current: false,
  },
  {
    id: "ses-3",
    user: "أ. كريم حسن",
    role: "Inventory Staff",
    device: "Chrome • Android Tablet",
    location: "عتاقة — المخزن المركزي",
    lastActive: "منذ 18 دقيقة",
    current: false,
  },
];

export function AdminSettingsView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const { auditLog } = useAdmin();

  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = React.useState<SettingsSubTab>(() =>
    searchParams.get("tab") === "integrations" ? "integrations" : "overview",
  );

  // General Settings
  const [orgName, setOrgName] = useAdminState("settings.orgName", "صيدليات آل عمران — السويس");
  const [orgPhone, setOrgPhone] = useAdminState("settings.orgPhone", "19011");
  const [defaultLang, setDefaultLang] = useAdminState("settings.defaultLang", "ar");
  const [currency, setCurrency] = useAdminState("settings.currency", "EGP");

  // Branch & Organization
  const [warehouseCode, setWarehouseCode] = useAdminState("settings.warehouseCode", "WH-SUZ-00");
  const [autoFallback, setAutoFallback] = useAdminState("settings.autoFallback", true);

  // Orders & Delivery
  const [suezOnly, setSuezOnly] = useAdminState("settings.suezOnly", true);
  const [singleShipment, setSingleShipment] = useAdminState("settings.singleShipment", true);
  const [strictRx, setStrictRx] = useAdminState("settings.strictRx", true);
  const [freeShippingMin, setFreeShippingMin] = useAdminState("settings.freeShippingMin", "450");

  // Payments
  const [codEnabled, setCodEnabled] = useAdminState("settings.codEnabled", true);
  const [visaEnabled, setVisaEnabled] = useAdminState("settings.visaEnabled", true);

  // Security & Sessions
  const [sessionTimeout, setSessionTimeout] = useAdminState("settings.sessionTimeout", "60");
  const [optional2fa, setOptional2fa] = useAdminState("settings.optional2fa", false);
  const [sessions, setSessions] =
    useAdminState<ActiveSessionRow[]>("settings.sessions", INITIAL_SESSIONS);

  const pillTabs: { id: SettingsSubTab; label: string }[] = [
    { id: "overview", label: isAr ? "نظرة عامة" : "Overview" },
    { id: "general", label: isAr ? "الإعدادات العامة" : "General" },
    { id: "branches", label: isAr ? "الفروع والمؤسسة" : "Branches & Org" },
    { id: "orders", label: isAr ? "الطلبات والتوصيل" : "Orders & Delivery" },
    { id: "payments", label: isAr ? "الدفع" : "Payments" },
    { id: "integrations", label: isAr ? "التكاملات" : "Integrations" },
    { id: "security", label: isAr ? "الأمان والجلسات" : "Security & Sessions" },
    { id: "audit", label: isAr ? "سجل التغييرات" : "Audit Log" },
  ];

  const overviewCards: {
    id: SettingsSubTab;
    title: string;
    badge: string;
    badgeVariant: "success" | "info" | "warning" | "secondary";
    desc: string;
    cta: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: "general",
      title: isAr ? "الإعدادات العامة" : "General Settings",
      badge: isAr ? "مكتمل" : "Complete",
      badgeVariant: "success",
      desc: isAr
        ? "اسم المؤسسة، الشعار المعتمد، اللغة العربية (RTL)، والعملة الرسمية (ج.م)."
        : "Organization name, official logo, Arabic RTL, and EGP currency.",
      cta: isAr ? "فتح الإعدادات العامة" : "Open General Settings",
      icon: Globe,
    },
    {
      id: "branches",
      title: isAr ? "الفروع والمؤسسة" : "Branches & Organization",
      badge: isAr ? "السويس" : "Suez",
      badgeVariant: "info",
      desc: isAr
        ? "سياسات الربط بين فروع السويس والمخزن المركزي دون تكرار شاشة إدارة الفروع."
        : "Linking policies across Suez branches and Central Warehouse.",
      cta: isAr ? "فتح إعدادات الفروع" : "Open Branch Settings",
      icon: Building2,
    },
    {
      id: "orders",
      title: isAr ? "الطلبات والتوصيل" : "Orders & Delivery",
      badge: isAr ? "بنود قيد التحديد" : "Configurable",
      badgeVariant: "warning",
      desc: isAr
        ? "نطاق التوصيل (السويس فقط)، رفع الروشتة في السلة، وتوحيد الشحنة في فرع واحد."
        : "Suez-only delivery, Rx upload in cart, single consolidated shipment.",
      cta: isAr ? "فتح إعدادات الطلبات" : "Open Order Settings",
      icon: Truck,
    },
    {
      id: "payments",
      title: isAr ? "إعدادات الدفع" : "Payment Settings",
      badge: isAr ? "طريقتان" : "2 Methods",
      badgeVariant: "info",
      desc: isAr
        ? "الدفع عند الاستلام وبطاقات Visa فقط، بالعملة المحلية (ج.م)."
        : "Cash on Delivery and Visa cards only, in EGP.",
      cta: isAr ? "فتح إعدادات الدفع" : "Open Payment Settings",
      icon: CreditCard,
    },
    {
      id: "integrations",
      title: isAr ? "نظرة عامة على التكاملات" : "Integrations Overview",
      badge: isAr ? "قيد التهيئة" : "Configuring",
      badgeVariant: "warning",
      desc: isAr
        ? "حالة الربط مع نقاط البيع POS، التأمين الطبي، وقنوات الإشعارات الخارجية."
        : "Status of POS sync, Medical Insurance, and external notification channels.",
      cta: isAr ? "فتح التكاملات" : "Open Integrations",
      icon: Plug,
    },
    {
      id: "security",
      title: isAr ? "الأمان والجلسات" : "Security & Sessions",
      badge: isAr ? "RBAC مفعّل" : "RBAC Active",
      badgeVariant: "info",
      desc: isAr
        ? "سياسات كلمات المرور، مهلة الجلسات، وإدارة الجلسات النشطة للموظفين."
        : "Password policies, session timeout, and active staff sessions.",
      cta: isAr ? "فتح إعدادات الأمان" : "Open Security Settings",
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="mx-auto flex max-w-350 flex-col gap-5">
      {/* Header matching new_settings.png 1:1 */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>{isAr ? "الرئيسية" : "Home"}</span>
            <span>/</span>
            <span className="font-semibold text-primary">
              {isAr ? "إعدادات النظام" : "System Settings"}
            </span>
          </div>
          <h1 className="text-2xl leading-8 font-bold text-primary">
            {isAr ? "إعدادات النظام التشغيلية" : "Operational System Settings"}
          </h1>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {isAr
              ? "مركز التحكم بالإعدادات العامة للمؤسسة، قواعد الطلبات والتوصيل داخل السويس، الدفع، التكاملات، والأمان."
              : "Control center for organization defaults, Suez delivery rules, payments, integrations, and security."}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 bg-card px-4"
            onClick={() => setActiveTab("audit")}
          >
            <History className="size-4" />
            <span>{isAr ? "سجل تغييرات الإعدادات" : "Settings Audit Log"}</span>
          </Button>
        </div>
      </div>

      {/* Pill Tabs matching new_settings.png 1:1 */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        {pillTabs.map((t) => (
          <Button
            key={t.id}
            type="button"
            size="sm"
            variant={activeTab === t.id ? "default" : "outline"}
            className={activeTab === t.id ? "" : "bg-card"}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </Button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW (1:1 3x2 Grid matching new_settings.png) */}
      {activeTab === "overview" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {overviewCards.map((c) => {
            const Icon = c.icon;
            return (
              <Card
                key={c.id}
                className="justify-between gap-4 rounded-xl border border-border bg-card p-5 transition-colors hover:border-info"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Icon className="size-4 text-info" />
                      <h2 className="text-base font-bold text-primary">
                        {c.title}
                      </h2>
                    </div>
                    <Badge variant={c.badgeVariant}>{c.badge}</Badge>
                  </div>
                  <p className="text-xs leading-5 text-muted-foreground">
                    {c.desc}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="link"
                  size="xs"
                  onClick={() => setActiveTab(c.id)}
                  className="h-auto w-fit gap-1.5 p-0 text-xs font-bold text-primary"
                >
                  <span>{c.cta}</span>
                  <ArrowLeft className="size-3.5" />
                </Button>
              </Card>
            );
          })}
        </div>
      ) : null}

      {/* TAB 2: GENERAL SETTINGS */}
      {activeTab === "general" ? (
        <Card className="max-w-2xl gap-4 rounded-xl border border-border bg-card p-6">
          <h2 className="text-base font-bold text-primary">
            {isAr ? "الإعدادات العامة للمؤسسة" : "General Organization Settings"}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "اسم المؤسسة الصيدلانية" : "Organization Name"}</Label>
              <Input
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "الخط الساخن الموحد" : "Hotline"}</Label>
              <Input
                dir="ltr"
                value={orgPhone}
                onChange={(e) => setOrgPhone(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "اللغة الافتراضية" : "Default Language"}</Label>
              <Select value={defaultLang} onValueChange={setDefaultLang}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ar">العربية (RTL — افتراضي)</SelectItem>
                  <SelectItem value="en">English (LTR)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "العملة الرسمية" : "Official Currency"}</Label>
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="EGP">جنيه مصري (EGP)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button
            type="button"
            className="w-fit gap-1.5"
            onClick={() =>
              toast.success(
                isAr ? "تم حفظ الإعدادات العامة" : "General settings saved"
              )
            }
          >
            <Save className="size-4" />
            <span>{isAr ? "حفظ الإعدادات" : "Save Settings"}</span>
          </Button>
        </Card>
      ) : null}

      {/* TAB 3: BRANCH & ORGANIZATION SETTINGS */}
      {activeTab === "branches" ? (
        <Card className="max-w-2xl gap-4 rounded-xl border border-border bg-card p-6">
          <h2 className="text-base font-bold text-primary">
            {isAr
              ? "سياسات الفروع والمخزن المركزي (السويس)"
              : "Suez Branches & Warehouse Policies"}
          </h2>
          <div className="flex flex-col gap-1.5">
            <Label>{isAr ? "كود المخزن المركزي المعتمد" : "Central Warehouse Code"}</Label>
            <Input
              dir="ltr"
              value={warehouseCode}
              onChange={(e) => setWarehouseCode(e.target.value)}
            />
          </div>
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-4">
            <div>
              <p className="text-xs font-bold text-primary">
                {isAr
                  ? "تحويل تلقائي لأقرب فرع نشط عند نفاد الصنف"
                  : "Auto-route to nearest active Suez branch"}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {isAr
                  ? "تخصيص الطلبات لأقل عدد فروع ممكن قبل تجميع الشحنة"
                  : "Minimize multi-branch splits before consolidation"}
              </p>
            </div>
            <Switch checked={autoFallback} onCheckedChange={setAutoFallback} />
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              className="gap-1.5"
              onClick={() =>
                toast.success(
                  isAr ? "تم حفظ سياسات الفروع" : "Branch policies saved"
                )
              }
            >
              <Save className="size-4" />
              <span>{isAr ? "حفظ السياسات" : "Save"}</span>
            </Button>
            <Button asChild variant="outline">
              <Link href="/admin/branches">
                {isAr ? "فتح وحدة إدارة الفروع" : "Open Branches Module"}
              </Link>
            </Button>
          </div>
        </Card>
      ) : null}

      {/* TAB 4: ORDER & DELIVERY SETTINGS */}
      {activeTab === "orders" ? (
        <Card className="max-w-2xl gap-4 rounded-xl border border-border bg-card p-6">
          <h2 className="text-base font-bold text-primary">
            {isAr
              ? "إعدادات الطلبات والتوصيل داخل السويس"
              : "Orders & Suez Delivery Rules"}
          </h2>
          {[
            {
              title: isAr
                ? "قصر التوصيل على أحياء مدينة السويس فقط"
                : "Restrict delivery to Suez City districts",
              desc: isAr
                ? "الأربعين، فيصل، حي السويس، بورتوفيق، والملاحة"
                : "Al-Arbaeen, Faisal, Al-Suez, Port Tawfik, Al-Mallaha",
              val: suezOnly,
              set: setSuezOnly,
            },
            {
              title: isAr
                ? "توحيد الطلبات متعددة الفروع في شحنة واحدة مكتملة"
                : "Consolidate multi-branch orders into single shipment",
              desc: isAr
                ? "لا يُشحن الطلب للعميل إلا بعد اكتمال جميع أصنافه"
                : "Hold dispatch until all items arrive at consolidation branch",
              val: singleShipment,
              set: setSingleShipment,
            },
            {
              title: isAr
                ? "إلزام مراجعة الصيدلي لأدوية الوصفات (Rx)"
                : "Mandatory Pharmacist Review for Rx items",
              desc: isAr
                ? "حظر انتقال الطلب للتجهيز قبل اعتماد الصيدلي للروشتة"
                : "Block picking until pharmacist approves prescription",
              val: strictRx,
              set: setStrictRx,
            },
          ].map((item) => (
            <div
              key={item.title}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-4"
            >
              <div>
                <p className="text-xs font-bold text-primary">{item.title}</p>
                <p className="text-[11px] text-muted-foreground">{item.desc}</p>
              </div>
              <Switch checked={item.val} onCheckedChange={item.set} />
            </div>
          ))}
          <div className="flex flex-col gap-1.5">
            <Label>
              {isAr ? "حد التوصيل المجاني (ج.م)" : "Free Delivery Threshold (EGP)"}
            </Label>
            <Input
              type="number"
              value={freeShippingMin}
              onChange={(e) => setFreeShippingMin(e.target.value)}
              className="max-w-xs"
            />
          </div>
          <Button
            type="button"
            className="w-fit gap-1.5"
            onClick={() =>
              toast.success(
                isAr ? "تم حفظ إعدادات الطلبات والتوصيل" : "Order settings saved"
              )
            }
          >
            <Save className="size-4" />
            <span>{isAr ? "حفظ الإعدادات" : "Save"}</span>
          </Button>
        </Card>
      ) : null}

      {/* TAB 5: PAYMENT SETTINGS */}
      {activeTab === "payments" ? (
        <Card className="max-w-2xl gap-4 rounded-xl border border-border bg-card p-6">
          <h2 className="text-base font-bold text-primary">
            {isAr ? "طرق الدفع المعتمدة (ج.م)" : "Accepted Payment Methods (EGP)"}
          </h2>
          <div className="flex items-center justify-between rounded-xl border border-border bg-background p-4">
            <div>
              <p className="text-xs font-bold text-primary">
                {isAr ? "الدفع عند الاستلام (Cash on Delivery)" : "Cash on Delivery"}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {isAr ? "متاح لجميع أحياء مدينة السويس" : "Available across Suez"}
              </p>
            </div>
            <Switch checked={codEnabled} onCheckedChange={setCodEnabled} />
          </div>
          <div className="flex items-center justify-between rounded-xl border border-border bg-background p-4">
            <div>
              <p className="text-xs font-bold text-primary">
                {isAr ? "بطاقات Visa / Mastercard" : "Visa / Mastercard"}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {isAr
                  ? "تُربط عبر بوابة دفع معتمدة دون تخزين بيانات البطاقة محلياً"
                  : "Processed via external PCI gateway (no local card storage)"}
              </p>
            </div>
            <Switch checked={visaEnabled} onCheckedChange={setVisaEnabled} />
          </div>
          <Button
            type="button"
            className="w-fit gap-1.5"
            onClick={() =>
              toast.success(isAr ? "تم حفظ إعدادات الدفع" : "Payment settings saved")
            }
          >
            <Save className="size-4" />
            <span>{isAr ? "حفظ" : "Save"}</span>
          </Button>
        </Card>
      ) : null}

      {/* TAB 6: INTEGRATIONS OVERVIEW */}
      {activeTab === "integrations" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {INTEGRATIONS.map((integ) => (
            <Card
              key={integ.id}
              className="justify-between gap-3 rounded-xl border border-border bg-card p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-primary">{isAr ? integ.name.ar : integ.name.en}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {isAr ? integ.desc.ar : integ.desc.en}
                  </p>
                </div>
                <Badge variant={integ.variant}>{isAr ? integ.status.ar : integ.status.en}</Badge>
              </div>
              <div className="flex justify-end border-t border-border pt-3">
                <Button asChild size="xs" variant="outline">
                  <Link href={`/admin/settings/integrations/${integ.id}`}>
                    {isAr ? "تفاصيل وإعدادات الربط" : "Configure"}
                  </Link>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : null}

      {/* TAB 7: SECURITY, SESSIONS & AUTH PORTAL LINKS */}
      {activeTab === "security" ? (
        <div className="flex flex-col gap-4">
          <Card className="gap-4 rounded-xl border border-border bg-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-primary">
                {isAr
                  ? "سياسات الأمان والجلسات (RBAC)"
                  : "Security & Session Policies"}
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <Button asChild size="xs" variant="outline">
                  <Link href="/admin-auth/login">
                    {isAr ? "بوابة دخول الموظفين" : "Staff Login Portal"}
                  </Link>
                </Button>
                <Button asChild size="xs" variant="outline">
                  <Link href="/admin-auth/session-expired">
                    {isAr ? "معاينة انتهاء الجلسة" : "Session Expired Screen"}
                  </Link>
                </Button>
                <Button asChild size="xs" variant="outline">
                  <Link href="/admin-auth/account-locked">
                    {isAr ? "معاينة قفل الحساب" : "Account Locked Screen"}
                  </Link>
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label>
                  {isAr
                    ? "مهلة انتهاء الجلسة تلقائياً (دقيقة)"
                    : "Idle Session Timeout (min)"}
                </Label>
                <Input
                  type="number"
                  value={sessionTimeout}
                  onChange={(e) => setSessionTimeout(e.target.value)}
                />
              </div>
              <div className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3">
                <div>
                  <p className="text-xs font-bold text-primary">
                    {isAr
                      ? "التحقق الإضافي من الهوية (2FA / OTP)"
                      : "Optional 2FA Verification"}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {isAr
                      ? "طلب رمز تحقق إضافي للعمليات الحساسة"
                      : "Require extra verification code"}
                  </p>
                </div>
                <Switch
                  checked={optional2fa}
                  onCheckedChange={setOptional2fa}
                />
              </div>
            </div>
          </Card>

          <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
            <div className="border-b border-border px-5 py-4">
              <h3 className="text-sm font-bold text-primary">
                {isAr ? "الجلسات النشطة للموظفين" : "Active Staff Sessions"}
              </h3>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{isAr ? "الموظف" : "Staff"}</TableHead>
                    <TableHead>{isAr ? "الدور" : "Role"}</TableHead>
                    <TableHead>{isAr ? "الجهاز" : "Device"}</TableHead>
                    <TableHead>{isAr ? "الموقع" : "Location"}</TableHead>
                    <TableHead>{isAr ? "آخر نشاط" : "Last Active"}</TableHead>
                    <TableHead>{isAr ? "إجراء" : "Action"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sessions.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell className="text-xs font-bold text-primary">
                        {s.user}
                      </TableCell>
                      <TableCell>
                        <Badge variant="info">{s.role}</Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {s.device}
                      </TableCell>
                      <TableCell className="text-xs">{s.location}</TableCell>
                      <TableCell className="text-xs">{s.lastActive}</TableCell>
                      <TableCell>
                        {s.current ? (
                          <Badge variant="success">
                            {isAr ? "جلستك الحالية" : "Current"}
                          </Badge>
                        ) : (
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            className="gap-1 text-destructive hover:bg-destructive-soft"
                            onClick={() => {
                              setSessions((prev) =>
                                prev.filter((x) => x.id !== s.id)
                              );
                              toast.success(
                                isAr
                                  ? `تم إنهاء جلسة ${s.user}`
                                  : `Terminated session for ${s.user}`
                              );
                            }}
                          >
                            <LogOut className="size-3" />
                            <span>{isAr ? "إنهاء الجلسة" : "Revoke"}</span>
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      ) : null}

      {/* TAB 8: SETTINGS AUDIT LOG */}
      {activeTab === "audit" ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-sm font-bold text-primary">
              {isAr ? "سجل تغييرات إعدادات النظام" : "System Settings Audit Log"}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "الوقت" : "Timestamp"}</TableHead>
                  <TableHead>{isAr ? "المستخدم" : "Actor"}</TableHead>
                  <TableHead>{isAr ? "الوحدة" : "Module"}</TableHead>
                  <TableHead>{isAr ? "التغيير" : "Action"}</TableHead>
                  <TableHead>{isAr ? "المرجع" : "Target"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {auditLog.map((l) => (
                  <TableRow key={l.id}>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {l.timestamp}
                    </TableCell>
                    <TableCell className="text-xs font-bold text-primary">
                      {l.actor}
                    </TableCell>
                    <TableCell className="text-xs">{l.module}</TableCell>
                    <TableCell className="text-xs">{l.action}</TableCell>
                    <TableCell className="font-mono text-xs text-info">
                      {l.target}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
