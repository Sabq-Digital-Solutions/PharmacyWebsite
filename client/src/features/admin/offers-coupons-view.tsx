"use client";

import * as React from "react";
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  Clock,
  Eye,
  FlaskConical,
  History,
  Hourglass,
  Info,
  LayoutGrid,
  Percent,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Store,
  Tag,
  Target,
  Ticket,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { AdminTabBar, type AdminTabOption } from "@/features/admin/admin-tab-bar";
import { useAdmin } from "@/features/admin/admin-context";
import type { Locale } from "@/types/domain";

type OffersSubTab =
  | "overview"
  | "directory"
  | "coupons"
  | "targeting"
  | "scheduling"
  | "validation"
  | "usage"
  | "channels"
  | "performance"
  | "approvals";

type OfferDetailTab =
  | "overview"
  | "settings"
  | "products"
  | "coupons"
  | "usage"
  | "performance"
  | "activity";

interface PromoOfferRecord {
  id: string;
  code: string;
  title: string;
  discountLabel: string;
  channel: "web_only" | "web_and_pos";
  channelLabel: string;
  usageCount: number;
  usageLimit: number | null;
  status: "active" | "expiring" | "scheduled" | "pending_approval" | "expired";
  statusLabel: string;
  validRange: string;
  category: string;
  minOrder: number;
  discountedTotal: number;
  ordersValue: number;
}

const INITIAL_OFFERS: PromoOfferRecord[] = [
  {
    id: "off-1",
    code: "OFF-2026-014",
    title: "خصم العناية بالبشرة الشتوي",
    discountLabel: "15% (حد 200 EGP)",
    channel: "web_and_pos",
    channelLabel: "الموقع + POS الجيش",
    usageCount: 418,
    usageLimit: 1000,
    status: "active",
    statusLabel: "نشط",
    validRange: "2026-12-15 → 2027-01-15",
    category: "العناية بالبشرة",
    minOrder: 250,
    discountedTotal: 19840,
    ordersValue: 164200,
  },
  {
    id: "off-2",
    code: "WELCOME100",
    title: "كوبون أول طلب للعملاء الجدد",
    discountLabel: "100 EGP ثابت",
    channel: "web_only",
    channelLabel: "الموقع فقط",
    usageCount: 284,
    usageLimit: 500,
    status: "active",
    statusLabel: "نشط",
    validRange: "2026-11-01 → 2027-03-31",
    category: "كل المنتجات غير Rx",
    minOrder: 400,
    discountedTotal: 14200,
    ordersValue: 118500,
  },
  {
    id: "off-3",
    code: "OFF-2026-019",
    title: "شحن مجاني لطلبات السويس",
    discountLabel: "توصيل مجاني (> 450 EGP)",
    channel: "web_only",
    channelLabel: "الموقع فقط",
    usageCount: 612,
    usageLimit: null,
    status: "expiring",
    statusLabel: "ينتهي خلال 4 أيام",
    validRange: "2026-12-01 → 2026-12-31",
    category: "كل الطلبات (السويس)",
    minOrder: 450,
    discountedTotal: 9180,
    ordersValue: 96400,
  },
  {
    id: "off-4",
    code: "OFF-2026-022",
    title: "باقة الفيتامينات والمكملات 2+1",
    discountLabel: "اشترِ 2 واحصل على 1",
    channel: "web_and_pos",
    channelLabel: "الموقع + POS الجيش",
    usageCount: 0,
    usageLimit: 300,
    status: "scheduled",
    statusLabel: "مجدول (01 يناير)",
    validRange: "2027-01-01 → 2027-01-31",
    category: "الفيتامينات والمكملات",
    minOrder: 0,
    discountedTotal: 0,
    ordersValue: 0,
  },
  {
    id: "off-5",
    code: "OFF-2026-025",
    title: "حملة مستلزمات الأطفال الشهرية",
    discountLabel: "20% (حد 300 EGP)",
    channel: "web_only",
    channelLabel: "الموقع فقط",
    usageCount: 0,
    usageLimit: 400,
    status: "pending_approval",
    statusLabel: "بانتظار الاعتماد",
    validRange: "2027-01-05 → 2027-02-05",
    category: "الأم والطفل",
    minOrder: 300,
    discountedTotal: 0,
    ordersValue: 0,
  },
];

const REDEMPTION_LOGS = [
  {
    id: "red-1",
    timestamp: "2026-12-27 16:42",
    code: "WINTER15",
    customer: "أحمد م*** (010****4821)",
    ref: "طلب موقع #ORD-88412",
    channel: "الموقع",
    discount: "120.00 EGP",
    status: "redeemed" as const,
    statusLabel: "تم الاسترداد",
  },
  {
    id: "red-2",
    timestamp: "2026-12-27 16:18",
    code: "SUZ-POS-50",
    customer: "عميل فرع (012****9910)",
    ref: "POS شارع الجيش #INV-4410",
    channel: "POS",
    discount: "50.00 EGP",
    status: "redeemed" as const,
    statusLabel: "تم الاسترداد",
  },
  {
    id: "red-3",
    timestamp: "2026-12-27 15:55",
    code: "WELCOME100",
    customer: "سارة ع*** (011****3304)",
    ref: "طلب موقع #ORD-88405",
    channel: "الموقع",
    discount: "0.00 EGP",
    status: "rejected" as const,
    statusLabel: "مرفوض: مستخدم مسبقاً",
  },
  {
    id: "red-4",
    timestamp: "2026-12-27 14:22",
    code: "OFF-2026-019",
    customer: "محمود س*** (010****7129)",
    ref: "طلب موقع #ORD-88392",
    channel: "الموقع",
    discount: "25.00 EGP",
    status: "redeemed" as const,
    statusLabel: "تم الاسترداد",
  },
  {
    id: "red-5",
    timestamp: "2026-12-27 13:10",
    code: "VIP15",
    customer: "هند ط*** (015****2041)",
    ref: "طلب موقع #ORD-88380",
    channel: "الموقع",
    discount: "0.00 EGP",
    status: "rejected" as const,
    statusLabel: "مرفوض: تعارض مع عرض الشتاء",
  },
];

const SUEZ_POS_READINESS = [
  {
    code: "BR-SUZ-01",
    name: "فرع شارع الجيش (BR-SUZ-01)",
    sub: "مزامنة كوبونات POS مفعّلة",
    status: "نشط",
    variant: "success" as const,
    webReady: true,
    posReady: true,
  },
  {
    code: "BR-SUZ-02",
    name: "فرع حي الأربعين (BR-SUZ-02)",
    sub: "واجهة خصومات POS قيد الاختبار",
    status: "قيد التكامل",
    variant: "warning" as const,
    webReady: true,
    posReady: false,
  },
  {
    code: "BR-SUZ-03",
    name: "فرع مدينة فيصل (BR-SUZ-03)",
    sub: "ربط POS غير مهيأ للخصومات",
    status: "غير مهيأ",
    variant: "secondary" as const,
    webReady: true,
    posReady: false,
  },
  {
    code: "BR-SUZ-04",
    name: "فرع بورتوفيق (BR-SUZ-04)",
    sub: "نظام POS لا يدعم الكوبونات الخارجية",
    status: "غير مدعوم",
    variant: "destructive" as const,
    webReady: true,
    posReady: false,
  },
];

const PERF_CHART_CONFIG = {
  ordersValue: { label: "قيمة الطلبات (ج.م)", color: "var(--brand-navy)" },
  discountedTotal: { label: "الخصم الممنوح (ج.م)", color: "var(--brand-orange)" },
} satisfies ChartConfig;

export function AdminOffersCouponsView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const { offersCoupons, addOfferCoupon, toggleOfferStatus, auditLog } =
    useAdmin();

  const [activeTab, setActiveTab] = React.useState<OffersSubTab>("overview");
  const [offers, setOffers] = React.useState<PromoOfferRecord[]>(INITIAL_OFFERS);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [channelFilter, setChannelFilter] = React.useState("all");
  const [usageSearch, setUsageSearch] = React.useState("");

  // 7-Tab Offer Details Modal (Figma 42:54762..42:56083)
  const [selectedOffer, setSelectedOffer] =
    React.useState<PromoOfferRecord | null>(null);
  const [detailTab, setDetailTab] = React.useState<OfferDetailTab>("overview");

  // Create Offer Dialog (Figma 42:54433)
  const [createOpen, setCreateOpen] = React.useState(false);
  const [oTitle, setOTitle] = React.useState("");
  const [oCode, setOCode] = React.useState("OFF-2026-028");
  const [oDiscount, setODiscount] = React.useState("15");
  const [oMinOrder, setOMinOrder] = React.useState("250");
  const [oChannel, setOChannel] = React.useState<"web_only" | "web_and_pos">(
    "web_only"
  );
  const [oCategory, setOCategory] = React.useState("العناية بالبشرة");

  // Bulk Generate Coupons Dialog (Figma 42:56477)
  const [generateOpen, setGenerateOpen] = React.useState(false);
  const [genPrefix, setGenPrefix] = React.useState("SUEZ-VIP-");
  const [genCount, setGenCount] = React.useState("25");
  const [genDiscount, setGenDiscount] = React.useState("10");

  // Validation Simulator State (Figma 42:57061)
  const [simCode, setSimCode] = React.useState("WINTER15");
  const [simChannel, setSimChannel] = React.useState("web");
  const [simBranch, setSimBranch] = React.useState("BR-SUZ-01");
  const [simCartTotal, setSimCartTotal] = React.useState("480");
  const [simCategory, setSimCategory] = React.useState("العناية بالبشرة");
  const [simResult, setSimResult] = React.useState<{
    valid: boolean;
    message: string;
    discount: string;
  } | null>(null);

  const pendingApprovalsCount = offers.filter(
    (o) => o.status === "pending_approval"
  ).length;

  const tabs: AdminTabOption<OffersSubTab>[] = [
    { id: "overview", label: isAr ? "نظرة عامة" : "Overview", icon: LayoutGrid },
    {
      id: "directory",
      label: isAr ? "دليل العروض" : "Offers Directory",
      icon: Tag,
    },
    {
      id: "coupons",
      label: isAr ? "أكواد الكوبونات" : "Coupons",
      icon: Ticket,
    },
    {
      id: "targeting",
      label: isAr ? "الاستهداف والأهلية" : "Targeting & Eligibility",
      icon: Target,
    },
    {
      id: "scheduling",
      label: isAr ? "الجدولة" : "Scheduling",
      icon: CalendarClock,
    },
    {
      id: "validation",
      label: isAr ? "التحقق والتعارض" : "Validation & Conflicts",
      icon: ShieldCheck,
    },
    {
      id: "usage",
      label: isAr ? "سجل الاستخدام" : "Usage & Redemptions",
      icon: History,
    },
    {
      id: "channels",
      label: isAr ? "الفروع والقنوات" : "Branches & Channels",
      icon: Store,
    },
    {
      id: "performance",
      label: isAr ? "الأداء" : "Performance",
      icon: BarChart3,
    },
    {
      id: "approvals",
      label: isAr ? "الاعتماد والتنبيهات" : "Approvals & Alerts",
      icon: ShieldAlert,
      badge: pendingApprovalsCount + 1,
      badgeVariant: "warning",
    },
  ];

  const detailTabs: AdminTabOption<OfferDetailTab>[] = [
    { id: "overview", label: isAr ? "نظرة عامة" : "Overview" },
    { id: "settings", label: isAr ? "إعدادات العرض" : "Settings" },
    { id: "products", label: isAr ? "المنتجات المؤهلة" : "Eligible Products" },
    { id: "coupons", label: isAr ? "أكواد الكوبونات" : "Coupon Codes" },
    { id: "usage", label: isAr ? "الاستخدام والاسترداد" : "Redemptions" },
    { id: "performance", label: isAr ? "الأداء" : "Performance" },
    { id: "activity", label: isAr ? "سجل النشاط" : "Activity" },
  ];

  const filteredOffers = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return offers.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (channelFilter !== "all" && o.channel !== channelFilter) return false;
      if (!q) return true;
      return (
        o.title.toLowerCase().includes(q) ||
        o.code.toLowerCase().includes(q) ||
        o.category.toLowerCase().includes(q)
      );
    });
  }, [offers, search, statusFilter, channelFilter]);

  const filteredRedemptions = React.useMemo(() => {
    const q = usageSearch.trim().toLowerCase();
    return REDEMPTION_LOGS.filter(
      (r) =>
        !q ||
        r.code.toLowerCase().includes(q) ||
        r.customer.toLowerCase().includes(q) ||
        r.ref.toLowerCase().includes(q)
    );
  }, [usageSearch]);

  const statusBadge = (o: PromoOfferRecord) => {
    const cls = "h-auto py-0.5 text-center text-[10px] leading-3.5 whitespace-normal";
    if (o.status === "active")
      return <Badge variant="success" className={cls}>{o.statusLabel}</Badge>;
    if (o.status === "expiring")
      return <Badge variant="warning" className={cls}>{o.statusLabel}</Badge>;
    if (o.status === "scheduled")
      return <Badge variant="info" className={cls}>{o.statusLabel}</Badge>;
    if (o.status === "pending_approval")
      return <Badge variant="warning" className={cls}>{o.statusLabel}</Badge>;
    return <Badge variant="outline" className={cls}>{o.statusLabel}</Badge>;
  };

  const runSimulator = () => {
    const amount = Number(simCartTotal) || 0;
    const code = simCode.trim().toUpperCase();
    if (simCategory === "أدوية بوصفة طبية (Rx)") {
      setSimResult({
        valid: false,
        message: isAr
          ? "غير مؤهل: أدوية الوصفات الطبية (Rx) مستثناة تلقائياً من العروض الترويجية."
          : "Ineligible: Prescription (Rx) items are automatically excluded.",
        discount: "0.00 EGP",
      });
      return;
    }
    if (simChannel === "pos" && simBranch !== "BR-SUZ-01") {
      setSimResult({
        valid: false,
        message: isAr
          ? `الفرع المختار (${simBranch}) غير مفعّل لمزامنة كوبونات POS حالياً.`
          : `Branch ${simBranch} does not have active POS coupon sync yet.`,
        discount: "0.00 EGP",
      });
      return;
    }
    if (code === "VIP15" && simCategory === "العناية بالبشرة") {
      setSimResult({
        valid: false,
        message: isAr
          ? "تعارض أولوية: لا يمكن الجمع بين كوبون VIP15 وعرض العناية بالبشرة الشتوي (OFF-2026-014)."
          : "Priority conflict: VIP15 cannot stack with OFF-2026-014.",
        discount: "0.00 EGP",
      });
      return;
    }
    if (amount < 250) {
      setSimResult({
        valid: false,
        message: isAr
          ? "لم يستوفِ الحد الأدنى للطلب (250 EGP)."
          : "Minimum order threshold (250 EGP) not met.",
        discount: "0.00 EGP",
      });
      return;
    }
    const calc = Math.min(Math.round(amount * 0.15), 200);
    setSimResult({
      valid: true,
      message: isAr
        ? `مؤهل للتطبيق بدون تعارضات على قناة ${simChannel === "web" ? "الموقع الإلكتروني" : "POS فرع شارع الجيش"}.`
        : "Eligible with zero conflicts.",
      discount: `${calc.toFixed(2)} EGP`,
    });
  };

  const approveOffer = (id: string) => {
    setOffers((prev) =>
      prev.map((o) =>
        o.id === id
          ? { ...o, status: "active", statusLabel: isAr ? "نشط" : "Active" }
          : o
      )
    );
    toast.success(
      isAr ? "تم اعتماد العرض وتفعيله بنجاح" : "Offer approved and activated"
    );
  };

  return (
    <div className="mx-auto flex max-w-350 flex-col gap-5">
      {/* Header matching new_offers.png 1:1 (stacked: breadcrumb, title+badge, subtitle, 3 buttons) */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>{isAr ? "الرئيسية" : "Home"}</span>
            <span>›</span>
            <span className="font-semibold text-primary">
              {isAr ? "العروض والكوبونات" : "Offers & Coupons"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl leading-8 font-bold text-primary">
              {isAr ? "إدارة العروض والكوبونات" : "Offers & Coupons Management"}
            </h1>
            <Badge variant="info">
              {isAr
                ? "سياسات قابلة للتخصيص • EGP"
                : "Configurable Policies • EGP"}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {isAr
              ? "المركز الموحد لإدارة الحملات الترويجية، أكواد الخصم، قواعد الأهلية والاستهداف، وتتبع الاستخدام عبر الموقع الإلكتروني وفروع السويس."
              : "Unified hub for promotional campaigns, coupon codes, eligibility rules, and usage across Website & Suez branches."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="default"
            size="sm"
            className="h-9 gap-1.5 px-4 font-semibold"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="size-4" />
            <span>{isAr ? "إنشاء عرض جديد" : "Create New Offer"}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 bg-card px-4"
            onClick={() => setGenerateOpen(true)}
          >
            <Ticket className="size-4" />
            <span>{isAr ? "توليد كوبونات" : "Generate Coupons"}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 bg-card px-4"
            onClick={() => setActiveTab("validation")}
          >
            <FlaskConical className="size-4" />
            <span>{isAr ? "محاكي التحقق" : "Validation Simulator"}</span>
          </Button>
        </div>
      </div>

      {/* Figma Underline Sub-Tab Bar */}
      <AdminTabBar tabs={tabs} value={activeTab} onChange={setActiveTab} />

      {/* Channel Readiness Info Banner matching new_offers.png */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-info-border bg-info-soft px-4 py-3 text-xs">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 size-4 shrink-0 text-info" />
          <div className="flex flex-col gap-0.5">
            <p className="font-bold text-primary">
              {isAr
                ? "حالة قنوات التطبيق: الموقع الإلكتروني نشط بالكامل • تكامل نقاط البيع POS مشروط بجاهزية كل فرع"
                : "Channel Status: Website 100% live • POS sync depends on branch readiness"}
            </p>
            <p className="leading-5 text-muted-foreground">
              {isAr
                ? "تُطبق العروض تلقائياً على الموقع الإلكتروني، بينما يعتمد تطبيقها في الفروع الفيزيائية على حالة تكامل نظام POS الخارجي (مدعوم في فرع شارع الجيش فقط، وقيد التكامل أو غير مهيأ في باقي الفروع)."
                : "Offers apply automatically on Website; physical POS redemption is live at Al-Geish branch only."}
            </p>
          </div>
        </div>
        <Button
          type="button"
          size="xs"
          variant="outline"
          className="shrink-0 gap-1.5 bg-card text-primary"
          onClick={() => setActiveTab("channels")}
        >
          <span>{isAr ? "مصفوفة الفروع والقنوات" : "Branch & Channel Matrix"}</span>
          <ArrowLeft className="size-3.5" />
        </Button>
      </div>

      {/* TAB 1: OVERVIEW (1:1 with new_offers.png) */}
      {activeTab === "overview" ? (
        <>
          {/* 5 KPI Cards matching new_offers.png */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <Card className="justify-between gap-2 rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{isAr ? "العروض النشطة حالياً" : "Active Offers"}</span>
                <Tag className="size-4 text-primary" />
              </div>
              <span className="font-mono text-2xl font-bold text-primary">12</span>
              <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                <Badge variant="success">{isAr ? "9 للموقع" : "9 Web"}</Badge>
                <Badge variant="info">{isAr ? "3 موقع + POS" : "3 Web+POS"}</Badge>
              </div>
            </Card>

            <Card className="justify-between gap-2 rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{isAr ? "مجدولة / بانتظار الاعتماد" : "Scheduled / Pending"}</span>
                <Clock className="size-4 text-info" />
              </div>
              <span className="font-mono text-2xl font-bold text-primary">6</span>
              <span className="text-[11px] text-muted-foreground">
                {isAr ? "4 مجدولة • 2 بانتظار موافقة المدير" : "4 scheduled • 2 pending"}
              </span>
            </Card>

            <Card className="justify-between gap-2 rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{isAr ? "تنتهي خلال 7 أيام" : "Expiring in 7d"}</span>
                <Hourglass className="size-4 text-warning" />
              </div>
              <span className="font-mono text-2xl font-bold text-primary">3</span>
              <span className="text-[11px] text-muted-foreground">
                {isAr ? "تتطلب مراجعة للتمديد أو الإيقاف" : "Review to extend or stop"}
              </span>
            </Card>

            <Card className="justify-between gap-2 rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{isAr ? "الاستخدام الناجح (30 يوماً)" : "Redemptions (30d)"}</span>
                <Ticket className="size-4 text-info" />
              </div>
              <span className="font-mono text-2xl font-bold text-primary">1,482</span>
              <span className="text-[11px] text-muted-foreground">
                {isAr ? "84 محاولة مرفوضة تم تسجيلها" : "84 rejected attempts logged"}
              </span>
            </Card>

            <Card className="justify-between gap-2 rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{isAr ? "إجمالي الخصم الممنوح" : "Total Discount"}</span>
                <Wallet className="size-4 text-primary" />
              </div>
              <span className="font-mono text-xl font-bold text-primary">
                48,620 EGP
              </span>
              <span className="text-[11px] text-muted-foreground">
                {isAr ? "على طلبات بقيمة 412,900 EGP" : "On 412,900 EGP orders"}
              </span>
            </Card>
          </div>

          {/* Main 2-Column Section matching new_offers.png */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            {/* Active & Scheduled Offers Table (8 cols on xl) */}
            <Card className="overflow-hidden rounded-xl border border-border bg-card p-0 xl:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
                <div>
                  <h2 className="text-base font-bold text-primary">
                    {isAr
                      ? "أبرز العروض النشطة والمجدولة"
                      : "Featured Active & Scheduled Offers"}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {isAr
                      ? "نظرة سريعة على الحملات الجارية مع حالة القناة والحدود الاستخدامية"
                      : "Quick view of running campaigns, channels, and usage limits"}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="link"
                  size="xs"
                  className="text-info"
                  onClick={() => setActiveTab("directory")}
                >
                  {isAr ? "عرض دليل العروض بالكامل" : "View All Offers"}
                </Button>
              </div>
              <div className="overflow-x-auto">
                <Table className="[&_td]:px-2 [&_td]:py-2.5 [&_td]:whitespace-normal [&_th]:px-2 [&_th]:whitespace-normal">
                  <TableHeader>
                    <TableRow>
                      <TableHead>{isAr ? "اسم العرض والرمز" : "Offer & Code"}</TableHead>
                      <TableHead>{isAr ? "نوع الخصم" : "Discount"}</TableHead>
                      <TableHead>{isAr ? "القناة" : "Channel"}</TableHead>
                      <TableHead>{isAr ? "الاستخدام / الحد" : "Usage / Cap"}</TableHead>
                      <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                      <TableHead>{isAr ? "الإجراء" : "Action"}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {offers.map((o) => (
                      <TableRow key={o.id}>
                        <TableCell className="min-w-28">
                          <p className="text-xs leading-4 font-bold text-primary">
                            {o.title}
                          </p>
                          <p className="font-mono text-[10px] text-muted-foreground">
                            {o.code}
                          </p>
                        </TableCell>
                        <TableCell className="text-[11px] leading-4 font-medium">
                          {o.discountLabel}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              o.channel === "web_and_pos" ? "info" : "secondary"
                            }
                            className="h-auto py-0.5 text-center text-[10px] leading-3.5 whitespace-normal"
                          >
                            {o.channelLabel}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-mono text-[11px]">
                          {o.usageCount} /{" "}
                          {o.usageLimit ? o.usageLimit.toLocaleString() : isAr ? "غير محدود" : "∞"}
                        </TableCell>
                        <TableCell>{statusBadge(o)}</TableCell>
                        <TableCell className="whitespace-nowrap">
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            onClick={() => {
                              setSelectedOffer(o);
                              setDetailTab("overview");
                            }}
                          >
                            {o.status === "pending_approval"
                              ? isAr
                                ? "مراجعة"
                                : "Review"
                              : isAr
                                ? "التفاصيل"
                                : "Details"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>

            {/* Right/End Sidebar: Suez POS Readiness + Operational Alerts (4 cols on xl) */}
            <div className="flex flex-col gap-4 xl:col-span-4">
              <Card className="gap-3 rounded-xl border border-border bg-card p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-primary">
                    {isAr
                      ? "جاهزية فروع السويس للعروض (POS)"
                      : "Suez Branches POS Readiness"}
                  </h2>
                  <Button
                    type="button"
                    variant="link"
                    size="xs"
                    className="h-auto p-0 text-info"
                    onClick={() => setActiveTab("channels")}
                  >
                    {isAr ? "التفاصيل" : "Details"}
                  </Button>
                </div>
                <div className="flex flex-col gap-2">
                  {SUEZ_POS_READINESS.map((b) => (
                    <div
                      key={b.code}
                      className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-primary">
                          {b.name}
                        </p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {b.sub}
                        </p>
                      </div>
                      <Badge variant={b.variant} className="shrink-0">
                        {b.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="gap-3 rounded-xl border border-border bg-card p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-primary">
                    {isAr ? "تنبيهات التشغيل والاعتماد" : "Operational Alerts"}
                  </h2>
                  <Button
                    type="button"
                    variant="link"
                    size="xs"
                    className="h-auto p-0 text-info"
                    onClick={() => setActiveTab("approvals")}
                  >
                    {isAr ? "الكل (4)" : "All (4)"}
                  </Button>
                </div>
                <div className="flex flex-col gap-2.5 text-xs">
                  <div className="flex items-start gap-2 rounded-xl border border-warning-border bg-warning-soft p-3">
                    <ShieldAlert className="mt-0.5 size-4 shrink-0 text-warning" />
                    <div>
                      <p className="font-bold text-primary">
                        {isAr ? "عرضان بانتظار اعتماد المدير" : "2 Offers Pending Approval"}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {isAr
                          ? "حملة مستلزمات الأطفال + خصم 25% للعملاء المميزين"
                          : "Baby care campaign + 25% VIP discount"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 rounded-xl border border-destructive-border bg-destructive-soft p-3">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" />
                    <div>
                      <p className="font-bold text-destructive">
                        {isAr
                          ? "تداخل محتمل في فئة العناية بالبشرة"
                          : "Potential Skincare Category Conflict"}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {isAr
                          ? "تعارض أولوية بين OFF-2026-014 وكوبون VIP15"
                          : "Priority overlap between OFF-2026-014 and VIP15"}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          {/* Bottom Full-Width Table: Recent Redemptions matching new_offers.png */}
          <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
              <div>
                <h2 className="text-base font-bold text-primary">
                  {isAr
                    ? "أحدث عمليات استخدام العروض والكوبونات"
                    : "Recent Offer & Coupon Redemptions"}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {isAr
                    ? "سجل مباشر لآخر محاولات الاسترداد الناجحة والمرفوضة عبر القنوات"
                    : "Live log of recent successful and rejected redemptions"}
                </p>
              </div>
              <Button
                type="button"
                variant="link"
                size="xs"
                className="text-info"
                onClick={() => setActiveTab("usage")}
              >
                {isAr ? "سجل الاستخدام الكامل" : "Full Usage Log"}
              </Button>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{isAr ? "التاريخ والوقت" : "Timestamp"}</TableHead>
                    <TableHead>{isAr ? "الكود / العرض" : "Code / Offer"}</TableHead>
                    <TableHead>{isAr ? "العميل (مقنّع)" : "Customer"}</TableHead>
                    <TableHead>{isAr ? "المرجع / القناة" : "Ref / Channel"}</TableHead>
                    <TableHead>{isAr ? "الخصم الممنوح" : "Discount"}</TableHead>
                    <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {REDEMPTION_LOGS.slice(0, 3).map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {r.timestamp}
                      </TableCell>
                      <TableCell className="font-mono text-xs font-bold text-primary">
                        {r.code}
                      </TableCell>
                      <TableCell className="text-xs">{r.customer}</TableCell>
                      <TableCell className="text-xs font-medium text-primary">
                        {r.ref}
                      </TableCell>
                      <TableCell className="font-mono text-xs font-bold text-primary">
                        {r.discount}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            r.status === "redeemed" ? "success" : "destructive"
                          }
                        >
                          {r.statusLabel}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </>
      ) : null}

      {/* TAB 2: OFFERS DIRECTORY */}
      {activeTab === "directory" ? (
        <div className="flex flex-col gap-4">
          <Card className="flex-row flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4">
            <div className="relative min-w-60 flex-1">
              <Search className="pointer-events-none absolute top-1/2 inset-s-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  isAr
                    ? "ابحث باسم العرض، الرمز، أو التصنيف..."
                    : "Search offer name, code, or category..."
                }
                className="ps-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{isAr ? "كل الحالات" : "All Statuses"}</SelectItem>
                <SelectItem value="active">{isAr ? "نشط" : "Active"}</SelectItem>
                <SelectItem value="expiring">{isAr ? "قارب على الانتهاء" : "Expiring"}</SelectItem>
                <SelectItem value="scheduled">{isAr ? "مجدول" : "Scheduled"}</SelectItem>
                <SelectItem value="pending_approval">{isAr ? "بانتظار الاعتماد" : "Pending"}</SelectItem>
              </SelectContent>
            </Select>
            <Select value={channelFilter} onValueChange={setChannelFilter}>
              <SelectTrigger className="w-44 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{isAr ? "كل القنوات" : "All Channels"}</SelectItem>
                <SelectItem value="web_only">{isAr ? "الموقع فقط" : "Website Only"}</SelectItem>
                <SelectItem value="web_and_pos">{isAr ? "الموقع + POS" : "Website + POS"}</SelectItem>
              </SelectContent>
            </Select>
          </Card>

          <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
            <div className="overflow-x-auto">
              <Table className="[&_td]:px-2.5 [&_th]:px-2.5">
                <TableHeader>
                  <TableRow>
                    <TableHead>{isAr ? "العرض" : "Offer"}</TableHead>
                    <TableHead>{isAr ? "التصنيف" : "Category"}</TableHead>
                    <TableHead>{isAr ? "الخصم" : "Discount"}</TableHead>
                    <TableHead>{isAr ? "الفترة" : "Period"}</TableHead>
                    <TableHead>{isAr ? "القناة" : "Channel"}</TableHead>
                    <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                    <TableHead>{isAr ? "إجراءات" : "Actions"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOffers.map((o) => (
                    <TableRow key={o.id}>
                      <TableCell className="whitespace-normal">
                        <p className="text-xs font-bold text-primary">{o.title}</p>
                        <p className="font-mono text-[10px] text-muted-foreground">
                          {o.code}
                        </p>
                      </TableCell>
                      <TableCell className="text-xs">{o.category}</TableCell>
                      <TableCell className="text-xs font-semibold">
                        {o.discountLabel}
                      </TableCell>
                      <TableCell className="max-w-28 font-mono text-[10px] leading-4 whitespace-normal text-muted-foreground">
                        {o.validRange}
                      </TableCell>
                      <TableCell>
                        <Badge variant="info">{o.channelLabel}</Badge>
                      </TableCell>
                      <TableCell>{statusBadge(o)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            onClick={() => {
                              setSelectedOffer(o);
                              setDetailTab("overview");
                            }}
                          >
                            <Eye className="size-3.5" />
                            <span>{isAr ? "تفاصيل" : "Details"}</span>
                          </Button>
                          {o.status === "pending_approval" ? (
                            <Button
                              type="button"
                              size="xs"
                              variant="success"
                              onClick={() => approveOffer(o.id)}
                            >
                              {isAr ? "اعتماد" : "Approve"}
                            </Button>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      ) : null}

      {/* TAB 3: COUPONS MANAGEMENT */}
      {activeTab === "coupons" ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
            <h2 className="text-sm font-bold text-primary">
              {isAr ? "إدارة أكواد الكوبونات الفعالة" : "Active Coupon Codes"}
            </h2>
            <Button
              type="button"
              size="xs"
              className="gap-1.5"
              onClick={() => setGenerateOpen(true)}
            >
              <Ticket className="size-3.5" />
              <span>{isAr ? "توليد دفعة كوبونات" : "Bulk Generate"}</span>
            </Button>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "كود الكوبون" : "Coupon Code"}</TableHead>
                  <TableHead>{isAr ? "العنوان" : "Campaign"}</TableHead>
                  <TableHead>{isAr ? "الخصم" : "Discount"}</TableHead>
                  <TableHead>{isAr ? "الحد الأدنى" : "Min Order"}</TableHead>
                  <TableHead>{isAr ? "الاستخدام" : "Usage"}</TableHead>
                  <TableHead>{isAr ? "الصلاحية" : "Valid Until"}</TableHead>
                  <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                  <TableHead>{isAr ? "تفعيل" : "Toggle"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {offersCoupons.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-mono text-xs font-bold text-primary">
                      {c.code}
                    </TableCell>
                    <TableCell className="text-xs font-semibold">
                      {c.title}
                    </TableCell>
                    <TableCell className="font-mono text-xs font-bold text-accent">
                      {c.discountType === "percentage"
                        ? `${c.discountValue}%`
                        : `${c.discountValue} EGP`}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {c.minOrder} EGP
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {c.usageCount} / {c.usageLimit}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {c.validUntil}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          c.status === "active"
                            ? "success"
                            : c.status === "scheduled"
                              ? "info"
                              : "outline"
                        }
                      >
                        {c.status === "active"
                          ? isAr
                            ? "نشط"
                            : "Active"
                          : c.status === "scheduled"
                            ? isAr
                              ? "مجدول"
                              : "Scheduled"
                            : isAr
                              ? "منتهي"
                              : "Expired"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={c.status === "active"}
                        onCheckedChange={() => {
                          toggleOfferStatus(c.id);
                          toast.success(
                            isAr ? "تم تحديث حالة الكوبون" : "Coupon status updated"
                          );
                        }}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      ) : null}

      {/* TAB 4: TARGETING & ELIGIBILITY */}
      {activeTab === "targeting" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card className="gap-3 rounded-xl border border-border bg-card p-5">
            <h2 className="text-sm font-bold text-primary">
              {isAr
                ? "قواعد الاستثناء الصيدلاني (إلزامية)"
                : "Mandatory Pharmaceutical Exclusions"}
            </h2>
            {[
              {
                title: isAr
                  ? "استثناء أدوية الوصفات الطبية (Rx) تلقائياً"
                  : "Auto-exclude Prescription (Rx) Medications",
                desc: isAr
                  ? "يُمنع تطبيق أي خصم ترويجي على الأصناف الخاضعة لرقابة الوصفة الطبية."
                  : "Promotional discounts cannot apply to Rx-regulated medicines.",
                locked: true,
              },
              {
                title: isAr
                  ? "استثناء طلبات التأمين الطبي المعتمدة"
                  : "Exclude Insurance-Covered Claims",
                desc: isAr
                  ? "لا يمكن الجمع بين نسبة تحمل التأمين وأكواد الخصم الترويجية."
                  : "Cannot stack insurance coverage with promotional codes.",
                locked: true,
              },
            ].map((rule) => (
              <div
                key={rule.title}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-3.5"
              >
                <div>
                  <p className="text-xs font-bold text-primary">{rule.title}</p>
                  <p className="text-[11px] text-muted-foreground">{rule.desc}</p>
                </div>
                <Badge variant="success">
                  {isAr ? "مفعل إلزامياً" : "Enforced"}
                </Badge>
              </div>
            ))}
          </Card>

          <Card className="gap-3 rounded-xl border border-border bg-card p-5">
            <h2 className="text-sm font-bold text-primary">
              {isAr ? "شرائح العملاء المستهدفة" : "Targeted Customer Segments"}
            </h2>
            {[
              [isAr ? "عملاء أول طلب (المسجلين الجدد)" : "First-Order Registered", "214 عميل", "WELCOME100"],
              [isAr ? "عملاء أحياء السويس النشطون" : "Active Suez Customers", "3,190 عميل", "OFF-2026-019"],
              [isAr ? "عملاء العناية بالبشرة المتكررون" : "Skincare Repeat Buyers", "640 عميل", "OFF-2026-014"],
            ].map(([seg, cnt, code]) => (
              <div
                key={seg}
                className="flex items-center justify-between rounded-xl border border-border bg-background px-3.5 py-3 text-xs"
              >
                <div>
                  <p className="font-bold text-primary">{seg}</p>
                  <span className="text-[11px] text-muted-foreground">{cnt}</span>
                </div>
                <Badge variant="info" className="font-mono">
                  {code}
                </Badge>
              </div>
            ))}
          </Card>
        </div>
      ) : null}

      {/* TAB 5: SCHEDULING & LIFECYCLE */}
      {activeTab === "scheduling" ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-sm font-bold text-primary">
              {isAr
                ? "الجدول الزمني ودورة حياة الحملات الترويجية"
                : "Campaign Schedule & Lifecycle"}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "الحملة" : "Campaign"}</TableHead>
                  <TableHead>{isAr ? "فترة السريان" : "Active Window"}</TableHead>
                  <TableHead>{isAr ? "نسبة الاستهلاك" : "Burn Rate"}</TableHead>
                  <TableHead>{isAr ? "الحالة" : "Stage"}</TableHead>
                  <TableHead>{isAr ? "إجراء" : "Action"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {offers.map((o) => {
                  const pct = o.usageLimit
                    ? Math.round((o.usageCount / o.usageLimit) * 100)
                    : 45;
                  return (
                    <TableRow key={o.id}>
                      <TableCell>
                        <p className="text-xs font-bold text-primary">{o.title}</p>
                        <p className="font-mono text-[10px] text-muted-foreground">
                          {o.code}
                        </p>
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {o.validRange}
                      </TableCell>
                      <TableCell className="w-44">
                        <div className="flex items-center gap-2">
                          <Progress value={pct} className="h-2 flex-1" />
                          <span className="font-mono text-[11px]">{pct}%</span>
                        </div>
                      </TableCell>
                      <TableCell>{statusBadge(o)}</TableCell>
                      <TableCell>
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          onClick={() =>
                            toast.success(
                              isAr
                                ? `تم تمديد صلاحية ${o.code} لمدة 14 يوماً`
                                : `Extended ${o.code} by 14 days`
                            )
                          }
                        >
                          {isAr ? "تمديد 14 يوم" : "Extend 14d"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </Card>
      ) : null}

      {/* TAB 6: VALIDATION SIMULATOR & CONFLICTS */}
      {activeTab === "validation" ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Card className="gap-4 rounded-xl border border-border bg-card p-5 lg:col-span-7">
            <div className="flex items-center gap-2">
              <FlaskConical className="size-5 text-info" />
              <h2 className="text-base font-bold text-primary">
                {isAr
                  ? "محاكي التحقق من أهلية الكوبونات وتعارض العروض"
                  : "Coupon & Offer Conflict Simulator"}
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label>{isAr ? "الكود أو رمز العرض" : "Code"}</Label>
                <Input
                  dir="ltr"
                  value={simCode}
                  onChange={(e) => setSimCode(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>{isAr ? "قيمة السلة (ج.م)" : "Cart Total (EGP)"}</Label>
                <Input
                  type="number"
                  value={simCartTotal}
                  onChange={(e) => setSimCartTotal(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>{isAr ? "قناة البيع" : "Channel"}</Label>
                <Select value={simChannel} onValueChange={setSimChannel}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="web">{isAr ? "الموقع الإلكتروني" : "Website"}</SelectItem>
                    <SelectItem value="pos">{isAr ? "نقاط البيع POS" : "Branch POS"}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>{isAr ? "الفرع" : "Branch"}</Label>
                <Select value={simBranch} onValueChange={setSimBranch}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SUEZ_POS_READINESS.map((b) => (
                      <SelectItem key={b.code} value={b.code}>
                        {b.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label>{isAr ? "فئة المنتجات في السلة" : "Cart Category"}</Label>
                <Select value={simCategory} onValueChange={setSimCategory}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="العناية بالبشرة">العناية بالبشرة</SelectItem>
                    <SelectItem value="الفيتامينات والمكملات">الفيتامينات والمكملات</SelectItem>
                    <SelectItem value="أدوية بوصفة طبية (Rx)">أدوية بوصفة طبية (Rx)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button type="button" onClick={runSimulator} className="w-fit gap-1.5">
              <FlaskConical className="size-4" />
              <span>{isAr ? "تشغيل المحاكاة" : "Run Simulation"}</span>
            </Button>

            {simResult ? (
              <div
                className={`rounded-xl border p-4 text-xs ${
                  simResult.valid
                    ? "border-success/30 bg-success-soft text-primary"
                    : "border-destructive-border bg-destructive-soft text-destructive"
                }`}
              >
                <p className="font-bold">
                  {simResult.valid
                    ? isAr
                      ? `مقبول — قيمة الخصم المتوقعة: ${simResult.discount}`
                      : `Eligible — Discount: ${simResult.discount}`
                    : isAr
                      ? "مرفوض في المحاكاة"
                      : "Rejected"}
                </p>
                <p className="mt-1">{simResult.message}</p>
              </div>
            ) : null}
          </Card>

          <Card className="gap-3 rounded-xl border border-border bg-card p-5 lg:col-span-5">
            <h2 className="text-sm font-bold text-primary">
              {isAr ? "التعارضات المكتشفة حالياً" : "Detected Active Conflicts"}
            </h2>
            <div className="flex flex-col gap-2.5 text-xs">
              <div className="rounded-xl border border-destructive-border bg-destructive-soft p-3.5">
                <p className="font-bold text-destructive">
                  OFF-2026-014 ↔ VIP15
                </p>
                <p className="mt-1 text-muted-foreground">
                  {isAr
                    ? "كلاهما يستهدف فئة العناية بالبشرة في نفس الفترة. القاعدة الحالية تطبّق الخصم الأعلى فقط (لا جمع بين العروض)."
                    : "Both target Skincare in the same date window. Non-stackable rule applies highest discount only."}
                </p>
              </div>
              <div className="rounded-xl border border-info-border bg-info-soft p-3.5">
                <p className="font-bold text-primary">
                  {isAr ? "سياسة الجمع بين العروض (Stacking)" : "Stacking Policy"}
                </p>
                <p className="mt-1 text-muted-foreground">
                  {isAr
                    ? "يُسمح بدمج عرض الشحن المجاني (OFF-2026-019) مع كوبون خصم واحد فقط."
                    : "Free shipping can combine with at most one percentage/fixed coupon."}
                </p>
              </div>
            </div>
          </Card>
        </div>
      ) : null}

      {/* TAB 7: USAGE & REDEMPTIONS */}
      {activeTab === "usage" ? (
        <div className="flex flex-col gap-4">
          <Card className="flex-row flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4">
            <div className="relative min-w-60 flex-1">
              <Search className="pointer-events-none absolute top-1/2 inset-s-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={usageSearch}
                onChange={(e) => setUsageSearch(e.target.value)}
                placeholder={
                  isAr
                    ? "ابحث بكود الكوبون، رقم الطلب، أو رقم العميل..."
                    : "Search code, order #, or customer..."
                }
                className="ps-9"
              />
            </div>
          </Card>
          <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{isAr ? "الوقت" : "Time"}</TableHead>
                    <TableHead>{isAr ? "الكود" : "Code"}</TableHead>
                    <TableHead>{isAr ? "العميل" : "Customer"}</TableHead>
                    <TableHead>{isAr ? "القناة والمرجع" : "Channel / Ref"}</TableHead>
                    <TableHead>{isAr ? "الخصم" : "Discount"}</TableHead>
                    <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRedemptions.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {r.timestamp}
                      </TableCell>
                      <TableCell className="font-mono text-xs font-bold text-primary">
                        {r.code}
                      </TableCell>
                      <TableCell className="text-xs">{r.customer}</TableCell>
                      <TableCell className="text-xs">{r.ref}</TableCell>
                      <TableCell className="font-mono text-xs font-bold">
                        {r.discount}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            r.status === "redeemed" ? "success" : "destructive"
                          }
                        >
                          {r.statusLabel}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>
      ) : null}

      {/* TAB 8: BRANCHES & CHANNELS MATRIX */}
      {activeTab === "channels" ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-sm font-bold text-primary">
              {isAr
                ? "مصفوفة جاهزية فروع السويس وقنوات التطبيق"
                : "Suez Branch & Channel Readiness Matrix"}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "الفرع" : "Branch"}</TableHead>
                  <TableHead>{isAr ? "الموقع الإلكتروني" : "Website"}</TableHead>
                  <TableHead>{isAr ? "نقاط البيع POS" : "POS Coupons"}</TableHead>
                  <TableHead>{isAr ? "ملاحظة التكامل" : "Integration Note"}</TableHead>
                  <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {SUEZ_POS_READINESS.map((b) => (
                  <TableRow key={b.code}>
                    <TableCell className="text-xs font-bold text-primary">
                      {b.name}
                    </TableCell>
                    <TableCell>
                      <Badge variant="success">
                        {isAr ? "مدعوم بالكامل" : "Supported"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={b.posReady ? "success" : "outline"}>
                        {b.posReady
                          ? isAr
                            ? "متزامن"
                            : "Synced"
                          : isAr
                            ? "غير متاح"
                            : "Unavailable"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {b.sub}
                    </TableCell>
                    <TableCell>
                      <Badge variant={b.variant}>{b.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      ) : null}

      {/* TAB 9: OFFERS PERFORMANCE */}
      {activeTab === "performance" ? (
        <Card className="gap-4 rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2">
            <TrendingUp className="size-4.5 text-info" />
            <h2 className="text-sm font-bold text-primary">
              {isAr
                ? "مقارنة حجم الطلبات مقابل الخصومات الممنوحة لكل حملة"
                : "Campaign Order Volume vs Discount Granted"}
            </h2>
          </div>
          <ChartContainer config={PERF_CHART_CONFIG} className="h-64 w-full">
            <BarChart
              data={offers.filter((o) => o.ordersValue > 0).map((o) => ({
                name: o.code,
                ordersValue: o.ordersValue,
                discountedTotal: o.discountedTotal,
              }))}
            >
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="name" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar
                dataKey="ordersValue"
                fill="var(--brand-navy)"
                radius={[6, 6, 0, 0]}
              />
              <Bar
                dataKey="discountedTotal"
                fill="var(--brand-orange)"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        </Card>
      ) : null}

      {/* TAB 10: APPROVALS & ALERTS */}
      {activeTab === "approvals" ? (
        <div className="flex flex-col gap-3">
          {offers
            .filter((o) => o.status === "pending_approval")
            .map((o) => (
              <Card
                key={o.id}
                className="flex-col justify-between gap-3 rounded-xl border border-warning-border bg-warning-soft/50 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant="warning">
                      {isAr ? "بانتظار اعتماد المدير" : "Pending Approval"}
                    </Badge>
                    <span className="font-mono text-xs text-muted-foreground">
                      {o.code}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-primary">{o.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {o.discountLabel} • {o.category} • {o.validRange}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    type="button"
                    size="xs"
                    variant="success"
                    className="gap-1"
                    onClick={() => approveOffer(o.id)}
                  >
                    <CheckCircle2 className="size-3.5" />
                    <span>{isAr ? "اعتماد وتفعيل" : "Approve"}</span>
                  </Button>
                </div>
              </Card>
            ))}
          {offers.filter((o) => o.status === "pending_approval").length === 0 ? (
            <Card className="items-center gap-2 rounded-xl border border-border bg-card p-8 text-center">
              <CheckCircle2 className="size-8 text-success" />
              <p className="text-sm font-bold text-primary">
                {isAr
                  ? "لا توجد عروض معلقة بانتظار الاعتماد حالياً"
                  : "All offers are reviewed and approved"}
              </p>
            </Card>
          ) : null}
        </div>
      ) : null}

      {/* 7-TAB OFFER DETAILS MODAL (Figma 42:54762..42:56083) */}
      <Dialog
        open={Boolean(selectedOffer)}
        onOpenChange={(open) => {
          if (!open) setSelectedOffer(null);
        }}
      >
        <DialogContent className="max-w-3xl">
          {selectedOffer ? (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center justify-between gap-2 pe-6">
                  <div>
                    <DialogTitle className="text-lg font-bold text-primary">
                      {selectedOffer.title}
                    </DialogTitle>
                    <p className="font-mono text-xs text-muted-foreground">
                      {selectedOffer.code} • {selectedOffer.validRange}
                    </p>
                  </div>
                  {statusBadge(selectedOffer)}
                </div>
              </DialogHeader>

              <AdminTabBar
                tabs={detailTabs}
                value={detailTab}
                onChange={setDetailTab}
              />

              <div className="max-h-88 overflow-y-auto py-2 text-xs">
                {detailTab === "overview" ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <Card className="gap-1 p-3">
                      <span className="text-muted-foreground">
                        {isAr ? "نوع الخصم" : "Discount"}
                      </span>
                      <span className="font-bold text-primary">
                        {selectedOffer.discountLabel}
                      </span>
                    </Card>
                    <Card className="gap-1 p-3">
                      <span className="text-muted-foreground">
                        {isAr ? "القناة" : "Channel"}
                      </span>
                      <span className="font-bold text-info">
                        {selectedOffer.channelLabel}
                      </span>
                    </Card>
                    <Card className="gap-1 p-3">
                      <span className="text-muted-foreground">
                        {isAr ? "الاستخدام" : "Usage"}
                      </span>
                      <span className="font-mono font-bold text-primary">
                        {selectedOffer.usageCount} /{" "}
                        {selectedOffer.usageLimit ?? "∞"}
                      </span>
                    </Card>
                    <Card className="gap-1 p-3">
                      <span className="text-muted-foreground">
                        {isAr ? "إجمالي الخصم" : "Total Discount"}
                      </span>
                      <span className="font-mono font-bold text-accent">
                        {selectedOffer.discountedTotal.toLocaleString()} EGP
                      </span>
                    </Card>
                  </div>
                ) : null}

                {detailTab === "settings" ? (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg border border-border p-3">
                      <span className="text-muted-foreground">
                        {isAr ? "الحد الأدنى للطلب" : "Min Order"}
                      </span>
                      <p className="mt-1 font-mono font-bold text-primary">
                        {selectedOffer.minOrder} EGP
                      </p>
                    </div>
                    <div className="rounded-lg border border-border p-3">
                      <span className="text-muted-foreground">
                        {isAr ? "التصنيف المؤهل" : "Eligible Category"}
                      </span>
                      <p className="mt-1 font-bold text-primary">
                        {selectedOffer.category}
                      </p>
                    </div>
                  </div>
                ) : null}

                {detailTab === "products" ? (
                  <p className="rounded-lg border border-border p-3.5 text-muted-foreground">
                    {isAr
                      ? `جميع أصناف "${selectedOffer.category}" غير المصنفة كأدوية روشتة (Rx) مؤهلة تلقائياً لهذا العرض.`
                      : `All non-Rx items in "${selectedOffer.category}" are eligible.`}
                  </p>
                ) : null}

                {detailTab === "coupons" ? (
                  <div className="flex items-center justify-between rounded-lg border border-border p-3.5">
                    <span className="font-mono font-bold text-primary">
                      {selectedOffer.code}
                    </span>
                    <Badge variant="success">
                      {isAr ? "تطبيق تلقائي / كود" : "Auto / Code"}
                    </Badge>
                  </div>
                ) : null}

                {detailTab === "usage" ? (
                  <div className="flex flex-col gap-2">
                    {REDEMPTION_LOGS.slice(0, 3).map((r) => (
                      <div
                        key={r.id}
                        className="flex justify-between rounded-lg border border-border px-3 py-2"
                      >
                        <span className="font-medium text-primary">
                          {r.customer} • {r.ref}
                        </span>
                        <span className="font-mono font-bold text-primary">
                          {r.discount}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : null}

                {detailTab === "performance" ? (
                  <div className="grid grid-cols-2 gap-3">
                    <Card className="gap-1 p-3.5">
                      <span className="text-muted-foreground">
                        {isAr ? "إجمالي الطلبات المرتبطة" : "Attributed Orders"}
                      </span>
                      <span className="font-mono text-lg font-bold text-primary">
                        {selectedOffer.ordersValue.toLocaleString()} EGP
                      </span>
                    </Card>
                    <Card className="gap-1 p-3.5">
                      <span className="text-muted-foreground">
                        {isAr ? "نسبة الخصم من الطلبات" : "Discount Ratio"}
                      </span>
                      <span className="font-mono text-lg font-bold text-info">
                        {selectedOffer.ordersValue > 0
                          ? (
                              (selectedOffer.discountedTotal /
                                selectedOffer.ordersValue) *
                              100
                            ).toFixed(1)
                          : "0.0"}
                        %
                      </span>
                    </Card>
                  </div>
                ) : null}

                {detailTab === "activity" ? (
                  <div className="flex flex-col gap-2">
                    {auditLog.slice(0, 3).map((a) => (
                      <div
                        key={a.id}
                        className="flex justify-between rounded-lg border border-border px-3 py-2"
                      >
                        <span className="font-medium text-primary">
                          {a.action} ({a.actor})
                        </span>
                        <span className="font-mono text-muted-foreground">
                          {a.timestamp}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>

              <DialogFooter>
                {selectedOffer.status === "pending_approval" ? (
                  <Button
                    variant="success"
                    onClick={() => {
                      approveOffer(selectedOffer.id);
                      setSelectedOffer(null);
                    }}
                  >
                    {isAr ? "اعتماد العرض" : "Approve Offer"}
                  </Button>
                ) : null}
                <Button
                  variant="outline"
                  onClick={() => setSelectedOffer(null)}
                >
                  {isAr ? "إغلاق" : "Close"}
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Create Offer Dialog (Figma 42:54433) */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {isAr ? "إنشاء عرض ترويجي جديد" : "Create New Promotional Offer"}
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3 py-2">
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "اسم الحملة / العرض" : "Offer Title"}</Label>
              <Input
                value={oTitle}
                onChange={(e) => setOTitle(e.target.value)}
                placeholder="خصم 15% على مستحضرات العناية"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>{isAr ? "رمز العرض / الكود" : "Code"}</Label>
                <Input
                  dir="ltr"
                  value={oCode}
                  onChange={(e) => setOCode(e.target.value.toUpperCase())}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>{isAr ? "نسبة الخصم (%)" : "Discount (%)"}</Label>
                <Input
                  type="number"
                  value={oDiscount}
                  onChange={(e) => setODiscount(e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>{isAr ? "الحد الأدنى (ج.م)" : "Min Order (EGP)"}</Label>
                <Input
                  type="number"
                  value={oMinOrder}
                  onChange={(e) => setOMinOrder(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>{isAr ? "قناة التطبيق" : "Channel"}</Label>
                <Select
                  value={oChannel}
                  onValueChange={(v) =>
                    setOChannel(v as "web_only" | "web_and_pos")
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="web_only">
                      {isAr ? "الموقع فقط" : "Website Only"}
                    </SelectItem>
                    <SelectItem value="web_and_pos">
                      {isAr ? "الموقع + POS الجيش" : "Website + POS"}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "التصنيف المستهدف" : "Target Category"}</Label>
              <Input
                value={oCategory}
                onChange={(e) => setOCategory(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              {isAr ? "إلغاء" : "Cancel"}
            </Button>
            <Button
              onClick={() => {
                if (!oTitle.trim() || !oCode.trim()) return;
                const val = Math.min(Math.max(Number(oDiscount) || 10, 1), 100);
                setOffers((prev) => [
                  {
                    id: `off-${Date.now()}`,
                    code: oCode.trim(),
                    title: oTitle.trim(),
                    discountLabel: `${val}%`,
                    channel: oChannel,
                    channelLabel:
                      oChannel === "web_and_pos"
                        ? "الموقع + POS الجيش"
                        : "الموقع فقط",
                    usageCount: 0,
                    usageLimit: 500,
                    status: "pending_approval",
                    statusLabel: "بانتظار الاعتماد",
                    validRange: "2027-01-01 → 2027-02-01",
                    category: oCategory,
                    minOrder: Number(oMinOrder) || 0,
                    discountedTotal: 0,
                    ordersValue: 0,
                  },
                  ...prev,
                ]);
                addOfferCoupon({
                  code: oCode.trim(),
                  title: oTitle.trim(),
                  discountType: "percentage",
                  discountValue: val,
                  minOrder: Number(oMinOrder) || 0,
                  usageLimit: 500,
                  validUntil: "2027-02-01",
                  status: "active",
                });
                setCreateOpen(false);
                setOTitle("");
                toast.success(
                  isAr
                    ? "تم إنشاء العرض الترويجي بنجاح"
                    : "Promotional offer created"
                );
              }}
            >
              {isAr ? "حفظ العرض" : "Save Offer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Generate Coupons Dialog (Figma 42:56477) */}
      <Dialog open={generateOpen} onOpenChange={setGenerateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {isAr ? "توليد واستيراد دفعة كوبونات" : "Generate Coupon Batch"}
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3 py-2">
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "بادئة الكود (Prefix)" : "Code Prefix"}</Label>
              <Input
                dir="ltr"
                value={genPrefix}
                onChange={(e) => setGenPrefix(e.target.value.toUpperCase())}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>{isAr ? "عدد الأكواد" : "Count"}</Label>
                <Input
                  type="number"
                  value={genCount}
                  onChange={(e) => setGenCount(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>{isAr ? "نسبة الخصم (%)" : "Discount (%)"}</Label>
                <Input
                  type="number"
                  value={genDiscount}
                  onChange={(e) => setGenDiscount(e.target.value)}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setGenerateOpen(false)}>
              {isAr ? "إلغاء" : "Cancel"}
            </Button>
            <Button
              onClick={() => {
                const code = `${genPrefix || "SUZ-"}${Math.floor(100 + Math.random() * 899)}`;
                addOfferCoupon({
                  code,
                  title: isAr
                    ? `دفعة كوبونات (${genCount} كود)`
                    : `Coupon Batch (${genCount})`,
                  discountType: "percentage",
                  discountValue: Math.min(Number(genDiscount) || 10, 100),
                  minOrder: 200,
                  usageLimit: Number(genCount) || 25,
                  validUntil: "2027-03-31",
                  status: "active",
                });
                setGenerateOpen(false);
                setActiveTab("coupons");
                toast.success(
                  isAr
                    ? `تم توليد ${genCount} كوبون بنجاح (مثال: ${code})`
                    : `Generated ${genCount} coupons`
                );
              }}
            >
              <Percent className="size-4" />
              <span>{isAr ? "توليد الأكواد" : "Generate"}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
