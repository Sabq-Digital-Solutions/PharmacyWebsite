"use client";

import * as React from "react";
import {
  AlertCircle,
  Bell,
  Boxes,
  CheckCheck,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  FileText,
  HardDrive,
  Info,
  Mail,
  MessageSquare,
  Radio,
  Settings2,
  Shield,
  Sliders,
} from "lucide-react";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAdmin } from "@/features/admin/admin-context";
import type { Locale } from "@/types/domain";

type NotifSubTab =
  | "overview"
  | "all"
  | "unread"
  | "action_required"
  | "rules"
  | "channels"
  | "templates"
  | "preferences"
  | "history";

interface OperationalNotif {
  id: string;
  code: string;
  tag: string;
  tagVariant: "destructive" | "warning" | "info" | "secondary";
  category: "orders" | "insurance" | "inventory" | "pos" | "content_security";
  title: string;
  body: string;
  branch: string;
  timeAgo: string;
  read: boolean;
  actionRequired: boolean;
  ctaLabel: string;
  href: string;
}

interface NotifRule {
  id: string;
  name: string;
  trigger: string;
  roles: string;
  channel: string;
  priority: "urgent" | "high" | "normal";
  enabled: boolean;
}

interface NotifTemplate {
  id: string;
  key: string;
  title: string;
  channel: string;
  subject: string;
  body: string;
}

const INITIAL_NOTIFS: OperationalNotif[] = [
  {
    id: "op-1",
    code: "ORD-2026-4189",
    tag: "عاجل • روشتة طبية",
    tagVariant: "destructive",
    category: "orders",
    title: "طلب جديد يحتوي على روشتة مرفوعة في السلة بانتظار مراجعة الصيدلي",
    body: "تم تسجيل الطلب قبل مراجعة الصيدلي – فرع السويس الرئيسي",
    branch: "فرع السويس الرئيسي",
    timeAgo: "منذ 6 دقائق",
    read: false,
    actionRequired: true,
    ctaLabel: "فتح في الطلبات",
    href: "/admin/orders",
  },
  {
    id: "op-2",
    code: "INS-8841",
    tag: "مراجعة تأمين يدوية",
    tagVariant: "warning",
    category: "insurance",
    title: "طلب موافقة تأمين طبي بانتظار المراجعة اليدوية",
    body: "شركة التأمين: مصر للتأمين الصحي • فرع الأربعين",
    branch: "فرع حي الأربعين",
    timeAgo: "منذ 19 دقيقة",
    read: false,
    actionRequired: true,
    ctaLabel: "فتح في التأمين",
    href: "/admin/customers",
  },
  {
    id: "op-3",
    code: "POS-ARB-02",
    tag: "تكامل POS",
    tagVariant: "destructive",
    category: "pos",
    title: "فشل استيراد ملف مبيعات نقاط البيع – فرع حي الأربعين",
    body: "مهلة اتصال API • يتطلب مراجعة سجل الاستيراد في وحدة POS",
    branch: "فرع حي الأربعين",
    timeAgo: "منذ ساعة",
    read: true,
    actionRequired: true,
    ctaLabel: "فتح في POS",
    href: "/admin/pos",
  },
  {
    id: "op-4",
    code: "TRF-2026-094",
    tag: "المخزون والتحويلات",
    tagVariant: "info",
    category: "inventory",
    title: "تنبيه انخفاض مخزون وتجميع طلب متعدد الفروع في فرع السويس الرئيسي",
    body: "يلزم إتمام التحويل من المخزن المركزي قبل شحن الطلب كشحنة واحدة",
    branch: "فرع السويس الرئيسي",
    timeAgo: "منذ ساعتين",
    read: false,
    actionRequired: true,
    ctaLabel: "فتح في المخزون",
    href: "/admin/inventory",
  },
  {
    id: "op-5",
    code: "OFF-2026-014",
    tag: "العروض والأمان",
    tagVariant: "secondary",
    category: "content_security",
    title: "تعارض أولوية محتمل بين عرض الشتاء وكوبون VIP15",
    body: "تم تطبيق قاعدة عدم الجمع التلقائي — راجع الإعدادات في وحدة العروض",
    branch: "جميع الفروع",
    timeAgo: "منذ 3 ساعات",
    read: false,
    actionRequired: true,
    ctaLabel: "فتح في العروض",
    href: "/admin/offers",
  },
  {
    id: "op-6",
    code: "EXP-25114",
    tag: "صلاحية التشغيلات",
    tagVariant: "warning",
    category: "inventory",
    title: "11 تشغيلة قريبة الانتهاء خلال 60 يوماً في فروع السويس",
    body: "مراجعة قائمة التشغيلات القريبة لتنسيق الصرف الأولي FEFO",
    branch: "فرع مدينة فيصل",
    timeAgo: "منذ 4 ساعات",
    read: false,
    actionRequired: true,
    ctaLabel: "فتح في المخزون",
    href: "/admin/inventory",
  },
];

const INITIAL_RULES: NotifRule[] = [
  {
    id: "r-1",
    name: "تنبيه طلبات الوصفات الطبية (Rx)",
    trigger: "عند تسجيل طلب يحتوي على دواء بوصفة طبية",
    roles: "Pharmacist, Manager, Owner",
    channel: "لوحة التحكم الداخلية",
    priority: "urgent",
    enabled: true,
  },
  {
    id: "r-2",
    name: "تنبيه مطالبات التأمين الجديدة",
    trigger: "عند رفع بطاقة تأمين ومستندات جديدة",
    roles: "Customer Service, Manager, Owner",
    channel: "لوحة التحكم الداخلية",
    priority: "high",
    enabled: true,
  },
  {
    id: "r-3",
    name: "فشل مزامنة أنظمة نقاط البيع (POS)",
    trigger: "عند انتهاء مهلة API أو وجود سجلات فاشلة",
    roles: "Manager, Owner",
    channel: "لوحة التحكم الداخلية",
    priority: "urgent",
    enabled: true,
  },
  {
    id: "r-4",
    name: "انخفاض المخزون تحت الحد الأدنى",
    trigger: "عند وصول الكمية المتاحة لأقل من الحد الأدنى التشغيلي",
    roles: "Inventory Staff, Manager",
    channel: "لوحة التحكم الداخلية",
    priority: "high",
    enabled: true,
  },
  {
    id: "r-5",
    name: "تعارض العروض والكوبونات",
    trigger: "عند تداخل فترتين ترويجيتين لنفس التصنيف",
    roles: "Owner",
    channel: "لوحة التحكم الداخلية",
    priority: "normal",
    enabled: true,
  },
];

const INITIAL_TEMPLATES: NotifTemplate[] = [
  {
    id: "tpl-1",
    key: "rx_review_alert",
    title: "تنبيه مراجعة روشتة للصيدلي",
    channel: "إشعار داخلي",
    subject: "طلب روشتة جديد #{{order_number}}",
    body: "يرجى مراجعة الوصفة الطبية المرفوعة للطلب #{{order_number}} في فرع {{branch_name}} قبل بدء التجهيز.",
  },
  {
    id: "tpl-2",
    key: "insurance_review_alert",
    title: "تنبيه مراجعة مطالبة تأمين طبي",
    channel: "إشعار داخلي",
    subject: "مطالبة تأمين {{claim_ref}} — {{provider}}",
    body: "وردت مطالبة تأمين جديدة لعميل {{customer_name}} ببطاقة رقم {{card_number}} وتتطلب المراجعة اليدوية.",
  },
  {
    id: "tpl-3",
    key: "pos_sync_failure",
    title: "تنبيه تعثر مزامنة POS",
    channel: "إشعار داخلي",
    subject: "فشل مزامنة POS — {{branch_name}}",
    body: "تعثر استيراد الدفعة {{batch_code}} بسبب {{error_reason}}. يرجى التحقق من سجل الأخطاء.",
  },
];

const CHANNELS = [
  {
    id: "in_app",
    name: "إشعارات لوحة التحكم الداخلية",
    desc: "تنبيهات فورية داخل الجرس العلوي ومركز الإشعارات حسب الدور الوظيفي.",
    connected: true,
    status: "متصل ومفعّل",
  },
  {
    id: "email",
    name: "البريد الإلكتروني (SMTP)",
    desc: "إرسال ملخصات يومية وتنبيهات الأمان الحرجة للمديرين.",
    connected: false,
    status: "غير متصل (مرحلة لاحقة)",
  },
  {
    id: "sms",
    name: "الرسائل القصيرة (SMS)",
    desc: "تنبيهات الطوارئ للطلبات المستعجلة ورموز التحقق.",
    connected: false,
    status: "غير متصل (مرحلة لاحقة)",
  },
  {
    id: "whatsapp",
    name: "واتساب للأعمال (WhatsApp Business)",
    desc: "تحديثات متابعة العملاء وطلبات استكمال مستندات التأمين.",
    connected: false,
    status: "غير متصل (مرحلة لاحقة)",
  },
  {
    id: "webhook",
    name: "ربط Webhook خارجي",
    desc: "إرسال أحداث التشغيل لأنظمة المراقبة الخارجية.",
    connected: false,
    status: "غير متصل",
  },
];

export function AdminNotificationsCenterView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const { markAllNotificationsRead } = useAdmin();

  const [activeTab, setActiveTab] = React.useState<NotifSubTab>("overview");
  const [notifs, setNotifs] = React.useState<OperationalNotif[]>(INITIAL_NOTIFS);
  const [categoryFilter, setCategoryFilter] = React.useState<string>("all");
  const [rules, setRules] = React.useState<NotifRule[]>(INITIAL_RULES);
  const [templates, setTemplates] =
    React.useState<NotifTemplate[]>(INITIAL_TEMPLATES);

  // Dialogs
  const [detailNotif, setDetailNotif] =
    React.useState<OperationalNotif | null>(null);
  const [editingRule, setEditingRule] = React.useState<NotifRule | null>(null);
  const [editingTpl, setEditingTpl] = React.useState<NotifTemplate | null>(
    null
  );
  const [tplSubject, setTplSubject] = React.useState("");
  const [tplBody, setTplBody] = React.useState("");
  const [configChannel, setConfigChannel] = React.useState<string | null>(null);

  // Personal Preferences
  const [prefSound, setPrefSound] = React.useState(true);
  const [prefUrgentOnly, setPrefUrgentOnly] = React.useState(false);
  const [prefDigest, setPrefDigest] = React.useState(true);

  const unreadCount = notifs.filter((n) => !n.read).length;
  const actionCount = notifs.filter((n) => n.actionRequired).length;

  const filteredNotifs = React.useMemo(() => {
    return notifs.filter((n) => {
      if (activeTab === "unread" && n.read) return false;
      if (activeTab === "action_required" && !n.actionRequired) return false;
      if (categoryFilter !== "all" && n.category !== categoryFilter) return false;
      return true;
    });
  }, [notifs, activeTab, categoryFilter]);

  const markRead = (id: string) => {
    setNotifs((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const handleMarkAll = () => {
    setNotifs((prev) => prev.map((n) => ({ ...n, read: true })));
    markAllNotificationsRead();
    toast.success(
      isAr ? "تم تحديد جميع الإشعارات كمقروءة" : "All notifications marked read"
    );
  };

  const categoryIcon = (cat: OperationalNotif["category"]) => {
    if (cat === "orders") return ClipboardCheck;
    if (cat === "insurance") return Shield;
    if (cat === "pos") return HardDrive;
    if (cat === "inventory") return Boxes;
    return Bell;
  };

  const pillTabs: { id: NotifSubTab; label: string }[] = [
    { id: "overview", label: isAr ? "نظرة عامة" : "Overview" },
    { id: "all", label: isAr ? `جميع الإشعارات (${notifs.length + 8})` : `All (${notifs.length + 8})` },
    { id: "unread", label: isAr ? `غير مقروءة (${unreadCount})` : `Unread (${unreadCount})` },
    { id: "action_required", label: isAr ? `تتطلب إجراء (${actionCount})` : `Action Required (${actionCount})` },
    { id: "rules", label: isAr ? "قواعد التنبيه" : "Rules" },
    { id: "channels", label: isAr ? "القنوات" : "Channels" },
    { id: "templates", label: isAr ? "القوالب" : "Templates" },
    { id: "preferences", label: isAr ? "التفضيلات الشخصية" : "Preferences" },
    { id: "history", label: isAr ? "السجل والتوصيل" : "Delivery Log" },
  ];

  const renderNotifCard = (n: OperationalNotif) => {
    const Icon = categoryIcon(n.category);
    return (
      <div
        key={n.id}
        className={`flex flex-col justify-between gap-3 rounded-xl border p-4 sm:flex-row sm:items-center ${
          !n.read ? "border-info-border bg-info-soft/25" : "border-border bg-background"
        }`}
      >
        <div className="flex items-start gap-3">
          <span
            className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg ${
              n.tagVariant === "destructive"
                ? "bg-destructive-soft text-destructive"
                : n.tagVariant === "warning"
                  ? "bg-warning-soft text-warning"
                  : "bg-info-soft text-info"
            }`}
          >
            <Icon className="size-4.5" />
          </span>
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant={n.tagVariant}>{n.tag}</Badge>
              <span className="font-mono text-[11px] text-muted-foreground">
                {n.code}
              </span>
              {!n.read ? (
                <Badge variant="warning" className="text-[10px]">
                  {isAr ? "غير مقروء" : "Unread"}
                </Badge>
              ) : (
                <Badge variant="outline" className="text-[10px]">
                  {isAr ? "مقروء • لم يُعالج" : "Read"}
                </Badge>
              )}
            </div>
            <p className="text-xs font-bold text-primary sm:text-sm">
              {n.title}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {n.body} • {n.timeAgo}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            size="xs"
            variant="outline"
            className="bg-card"
            onClick={() => {
              markRead(n.id);
              setDetailNotif(n);
            }}
          >
            {isAr ? "التفاصيل" : "Details"}
          </Button>
          <Button
            asChild
            size="xs"
            variant="default"
            onClick={() => markRead(n.id)}
          >
            <Link href={n.href}>{n.ctaLabel}</Link>
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto flex max-w-350 flex-col gap-5">
      {/* Header matching new_notifications.png 1:1 */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>{isAr ? "الرئيسية" : "Home"}</span>
            <span>/</span>
            <span className="font-semibold text-primary">
              {isAr ? "مركز الإشعارات" : "Notifications Center"}
            </span>
          </div>
          <h1 className="text-2xl leading-8 font-bold text-primary">
            {isAr
              ? "مركز الإشعارات والتنبيهات التشغيلية"
              : "Operational Notifications Center"}
          </h1>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {isAr
              ? "متابعة التنبيهات التشغيلية الواردة من الطلبات، الروشتات، التأمين، المخزون، ونقاط البيع في لوحة التحكم."
              : "Monitor operational alerts from orders, prescriptions, insurance, inventory, and POS."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="default"
            size="sm"
            className="h-9 gap-1.5 px-4 font-semibold"
            onClick={() => setActiveTab("rules")}
          >
            <Sliders className="size-4" />
            <span>{isAr ? "إدارة القواعد" : "Manage Rules"}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 bg-card px-4"
            onClick={() => setActiveTab("preferences")}
          >
            <Settings2 className="size-4" />
            <span>{isAr ? "تفضيلات الإشعارات" : "Preferences"}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 bg-card px-4"
            onClick={handleMarkAll}
          >
            <CheckCheck className="size-4" />
            <span>{isAr ? "تحديد الكل كمقروء" : "Mark All Read"}</span>
          </Button>
        </div>
      </div>

      {/* Pill Sub-Tabs matching new_notifications.png */}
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

      {/* Internal-Only Notice Banner matching new_notifications.png */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-info-border bg-info-soft px-4 py-3 text-xs">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 size-4 shrink-0 text-info" />
          <p className="leading-5 text-primary">
            <strong>
              {isAr
                ? "تعمل حالياً إشعارات لوحة التحكم الداخلية فقط."
                : "Internal dashboard notifications only."}
            </strong>{" "}
            {isAr
              ? "قراءة الإشعار لا تُنهي المهمة التشغيلية المرتبطة به؛ يجب الانتقال للسجل الأصلي ومعالجته في وحدته المختصة."
              : "Marking an alert read does not resolve the underlying task; open the source module to act."}
          </p>
        </div>
        <Button
          type="button"
          variant="link"
          size="xs"
          className="shrink-0 font-semibold text-info"
          onClick={() => setActiveTab("channels")}
        >
          {isAr ? "حالة القنوات الخارجية" : "External Channels Status"}
        </Button>
      </div>

      {/* TAB 1: OVERVIEW (1:1 with new_notifications.png) */}
      {activeTab === "overview" ? (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              {
                label: isAr ? "إشعارات غير مقروءة" : "Unread Alerts",
                val: String(unreadCount),
                sub: isAr ? "من إجمالي 14 إشعاراً نشطاً اليوم" : "Of 14 active today",
                icon: Mail,
                iconCls: "bg-warning-soft text-warning",
              },
              {
                label: isAr ? "تتطلب إجراءً فورياً" : "Action Required",
                val: String(actionCount),
                sub: isAr
                  ? "روشتات، تأمين، وأعطال مزامنة POS"
                  : "Rx, Insurance & POS",
                icon: AlertCircle,
                iconCls: "bg-destructive-soft text-destructive",
              },
              {
                label: isAr ? "قواعد التنبيه المفعّلة" : "Active Rules",
                val: "9",
                sub: isAr
                  ? "مربوطة بأدوار الصلاحيات المعتمدة"
                  : "Scoped to RBAC roles",
                icon: Sliders,
                iconCls: "bg-success-soft text-success",
              },
              {
                label: isAr ? "القنوات المتصلة" : "Connected Channels",
                val: "1 / 5",
                sub: isAr
                  ? "لوحة التحكم فقط (الخارجية غير متصلة)"
                  : "In-app only",
                icon: Radio,
                iconCls: "bg-info-soft text-info",
              },
            ].map((k) => {
              const Icon = k.icon;
              return (
                <Card
                  key={k.label}
                  className="gap-2 rounded-xl border border-border bg-card p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted-foreground">
                      {k.label}
                    </span>
                    <span
                      className={`flex size-8 items-center justify-center rounded-lg ${k.iconCls}`}
                    >
                      <Icon className="size-4" />
                    </span>
                  </div>
                  <span dir="ltr" className="w-fit font-mono text-2xl font-bold text-primary">
                    {k.val}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {k.sub}
                  </span>
                </Card>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Latest Action-Required Alerts (8 cols) */}
            <Card className="gap-4 rounded-xl border border-border bg-card p-5 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-primary">
                    {isAr
                      ? "أحدث الإشعارات التي تتطلب إجراءً"
                      : "Latest Action-Required Notifications"}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {isAr
                      ? "روابط مباشرة إلى السجلات الأصلية دون تكرار شاشات التشغيل"
                      : "Direct deep links to source records"}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="link"
                  size="xs"
                  className="text-info"
                  onClick={() => setActiveTab("action_required")}
                >
                  {isAr ? `عرض الكل (${actionCount})` : `View All (${actionCount})`}
                </Button>
              </div>
              <div className="flex flex-col gap-3">
                {notifs.slice(0, 4).map(renderNotifCard)}
              </div>
            </Card>

            {/* Sidebar: Category Breakdown + Delivery Channels Status (4 cols) */}
            <div className="flex flex-col gap-4 lg:col-span-4">
              <Card className="gap-3 rounded-xl border border-border bg-card p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-primary">
                    {isAr ? "التوزيع حسب الفئة" : "By Category"}
                  </h2>
                  <Button
                    type="button"
                    variant="link"
                    size="xs"
                    className="h-auto p-0 text-info"
                    onClick={() => {
                      setCategoryFilter("all");
                      setActiveTab("all");
                    }}
                  >
                    {isAr ? "تصفية الفئات" : "Filter"}
                  </Button>
                </div>
                <div className="flex flex-col gap-2 text-xs">
                  {[
                    { id: "orders", label: isAr ? "الطلبات والروشتات" : "Orders & Rx", count: 4 },
                    { id: "insurance", label: isAr ? "التأمين الطبي والعملاء" : "Insurance & Customers", count: 2 },
                    { id: "inventory", label: isAr ? "المخزون والتحويلات" : "Inventory & Transfers", count: 3 },
                    { id: "pos", label: isAr ? "تكامل نقاط البيع POS" : "POS Integration", count: 2 },
                    { id: "content_security", label: isAr ? "المحتوى والعروض والأمان" : "CMS, Offers & Security", count: 3 },
                  ].map((cat) => (
                    <Button
                      key={cat.id}
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setCategoryFilter(cat.id);
                        setActiveTab("all");
                      }}
                      className="h-auto justify-between rounded-lg border border-border/60 px-3 py-2 text-xs hover:bg-secondary/60"
                    >
                      <span className="font-medium text-primary">
                        {cat.label}
                      </span>
                      <span className="font-mono font-bold text-primary">
                        {cat.count}
                      </span>
                    </Button>
                  ))}
                </div>
              </Card>

              <Card className="gap-3 rounded-xl border border-border bg-card p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-primary">
                    {isAr ? "حالة قنوات التوصيل" : "Delivery Channels"}
                  </h2>
                  <Button
                    type="button"
                    variant="link"
                    size="xs"
                    className="h-auto p-0 text-info"
                    onClick={() => setActiveTab("channels")}
                  >
                    {isAr ? "إدارة القنوات" : "Manage"}
                  </Button>
                </div>
                <div className="flex flex-col gap-2 text-xs">
                  <div className="flex items-center justify-between rounded-xl border border-border bg-background px-3 py-2.5">
                    <span className="font-bold text-primary">
                      {isAr ? "إشعارات لوحة التحكم" : "In-App Dashboard"}
                    </span>
                    <Badge variant="success">
                      {isAr ? "متصل ومفعّل" : "Active"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-border bg-background px-3 py-2.5">
                    <span className="font-medium text-muted-foreground">
                      {isAr ? "البريد الإلكتروني / SMS / واتساب" : "Email / SMS / WhatsApp"}
                    </span>
                    <Badge variant="warning">
                      {isAr ? "غير متصل" : "Disconnected"}
                    </Badge>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </>
      ) : null}

      {/* TABS 2, 3, 4: ALL / UNREAD / ACTION REQUIRED */}
      {activeTab === "all" ||
      activeTab === "unread" ||
      activeTab === "action_required" ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "all", label: isAr ? "كل الفئات" : "All Categories" },
              { id: "orders", label: isAr ? "الطلبات والروشتات" : "Orders & Rx" },
              { id: "insurance", label: isAr ? "التأمين والعملاء" : "Insurance" },
              { id: "inventory", label: isAr ? "المخزون" : "Inventory" },
              { id: "pos", label: isAr ? "POS" : "POS" },
              { id: "content_security", label: isAr ? "العروض والأمان" : "Offers & Security" },
            ].map((c) => (
              <Button
                key={c.id}
                type="button"
                size="xs"
                variant={categoryFilter === c.id ? "default" : "outline"}
                onClick={() => setCategoryFilter(c.id)}
              >
                {c.label}
              </Button>
            ))}
          </div>

          <Card className="gap-3 rounded-xl border border-border bg-card p-5">
            {filteredNotifs.length > 0 ? (
              filteredNotifs.map(renderNotifCard)
            ) : (
              <div className="flex flex-col items-center gap-2 py-8 text-center">
                <CheckCircle2 className="size-8 text-success" />
                <p className="text-sm font-bold text-primary">
                  {isAr
                    ? "لا توجد إشعارات مطابقة للتصفية الحالية"
                    : "No notifications match this filter"}
                </p>
              </div>
            )}
          </Card>
        </div>
      ) : null}

      {/* TAB 5: NOTIFICATION RULES */}
      {activeTab === "rules" ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-sm font-bold text-primary">
              {isAr
                ? "إدارة قواعد توجيه الإشعارات حسب الدور"
                : "Role-Based Notification Routing Rules"}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "القاعدة" : "Rule"}</TableHead>
                  <TableHead>{isAr ? "شرط التفعيل" : "Trigger"}</TableHead>
                  <TableHead>{isAr ? "الأدوار المستلمة" : "Target Roles"}</TableHead>
                  <TableHead>{isAr ? "الأولوية" : "Priority"}</TableHead>
                  <TableHead>{isAr ? "مفعّل" : "Enabled"}</TableHead>
                  <TableHead>{isAr ? "تعديل" : "Edit"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rules.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="text-xs font-bold text-primary">
                      {r.name}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {r.trigger}
                    </TableCell>
                    <TableCell className="font-mono text-[11px] text-info">
                      {r.roles}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          r.priority === "urgent"
                            ? "destructive"
                            : r.priority === "high"
                              ? "warning"
                              : "secondary"
                        }
                      >
                        {r.priority === "urgent"
                          ? isAr
                            ? "عاجل"
                            : "Urgent"
                          : r.priority === "high"
                            ? isAr
                              ? "مرتفع"
                              : "High"
                            : isAr
                              ? "عادي"
                              : "Normal"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={r.enabled}
                        onCheckedChange={(checked) => {
                          setRules((prev) =>
                            prev.map((x) =>
                              x.id === r.id ? { ...x, enabled: checked } : x
                            )
                          );
                          toast.success(
                            isAr ? "تم تحديث حالة القاعدة" : "Rule updated"
                          );
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        onClick={() => setEditingRule(r)}
                      >
                        {isAr ? "تعديل" : "Edit"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      ) : null}

      {/* TAB 6: CHANNELS */}
      {activeTab === "channels" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {CHANNELS.map((ch) => (
            <Card
              key={ch.id}
              className="justify-between gap-3 rounded-xl border border-border bg-card p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-primary">{ch.name}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {ch.desc}
                  </p>
                </div>
                <Badge variant={ch.connected ? "success" : "warning"}>
                  {ch.status}
                </Badge>
              </div>
              <div className="flex justify-end border-t border-border pt-3">
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={() => setConfigChannel(ch.name)}
                >
                  {isAr ? "إعدادات القناة" : "Configure Channel"}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : null}

      {/* TAB 7: TEMPLATES */}
      {activeTab === "templates" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {templates.map((tpl) => (
            <Card
              key={tpl.id}
              className="justify-between gap-3 rounded-xl border border-border bg-card p-5"
            >
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <Badge variant="info">{tpl.channel}</Badge>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {tpl.key}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-primary">{tpl.title}</h3>
                <p className="rounded-lg border border-border bg-background p-2.5 text-xs leading-5 text-muted-foreground">
                  {tpl.body.split(/(\{\{[^}]+\}\})/g).map((part, idx) =>
                    part.startsWith("{{") ? (
                      <bdi
                        key={idx}
                        dir="ltr"
                        className="mx-0.5 inline-block rounded bg-secondary px-1 font-mono text-[11px] text-primary"
                      >
                        {part}
                      </bdi>
                    ) : (
                      <React.Fragment key={idx}>{part}</React.Fragment>
                    )
                  )}
                </p>
              </div>
              <Button
                type="button"
                size="xs"
                variant="outline"
                className="w-fit gap-1"
                onClick={() => {
                  setEditingTpl(tpl);
                  setTplSubject(tpl.subject);
                  setTplBody(tpl.body);
                }}
              >
                <FileText className="size-3.5" />
                <span>{isAr ? "تحرير ومعاينة القالب" : "Edit & Preview"}</span>
              </Button>
            </Card>
          ))}
        </div>
      ) : null}

      {/* TAB 8: PERSONAL PREFERENCES */}
      {activeTab === "preferences" ? (
        <Card className="max-w-2xl gap-4 rounded-xl border border-border bg-card p-6">
          <h2 className="text-base font-bold text-primary">
            {isAr
              ? "تفضيلات الإشعارات الشخصية لحسابك"
              : "Personal Notification Preferences"}
          </h2>
          {[
            {
              title: isAr
                ? "تنبيه صوتي عند وصول وصفة طبية عاجلة"
                : "Sound alert for urgent Rx orders",
              desc: isAr
                ? "تشغيل إشارة تنبيه خفيفة داخل المتصفح للطلبات العاجلة"
                : "Play subtle browser chime on urgent Rx",
              val: prefSound,
              set: setPrefSound,
            },
            {
              title: isAr
                ? "عرض التنبيهات التي تتطلب إجراءً فقط في الجرس العلوي"
                : "Show action-required alerts only in topbar",
              desc: isAr
                ? "إخفاء الإشعارات الإخبارية من القائمة المنسدلة العلوية"
                : "Hide informational alerts from topbar dropdown",
              val: prefUrgentOnly,
              set: setPrefUrgentOnly,
            },
            {
              title: isAr
                ? "ملخص يومي لحالة الفروع ومزامنة POS"
                : "Daily Suez branches & POS summary",
              desc: isAr
                ? "ملخص مسائي الساعة 9:00 م بحالة التنبيهات المفتوحة"
                : "9:00 PM summary of open operational alerts",
              val: prefDigest,
              set: setPrefDigest,
            },
          ].map((p) => (
            <div
              key={p.title}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-4"
            >
              <div>
                <p className="text-xs font-bold text-primary">{p.title}</p>
                <p className="text-[11px] text-muted-foreground">{p.desc}</p>
              </div>
              <Switch checked={p.val} onCheckedChange={p.set} />
            </div>
          ))}
          <Button
            type="button"
            className="w-fit"
            onClick={() =>
              toast.success(
                isAr ? "تم حفظ تفضيلات الإشعارات" : "Preferences saved"
              )
            }
          >
            {isAr ? "حفظ التفضيلات" : "Save Preferences"}
          </Button>
        </Card>
      ) : null}

      {/* TAB 9: DELIVERY HISTORY */}
      {activeTab === "history" ? (
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-sm font-bold text-primary">
              {isAr
                ? "سجل توصيل الإشعارات التشغيلية"
                : "Notification Delivery History"}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "المرجع" : "Ref"}</TableHead>
                  <TableHead>{isAr ? "العنوان" : "Title"}</TableHead>
                  <TableHead>{isAr ? "القناة" : "Channel"}</TableHead>
                  <TableHead>{isAr ? "الفرع" : "Branch"}</TableHead>
                  <TableHead>{isAr ? "الحالة" : "Delivery"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {notifs.map((n) => (
                  <TableRow key={n.id}>
                    <TableCell className="font-mono text-xs font-bold text-primary">
                      {n.code}
                    </TableCell>
                    <TableCell className="text-xs">{n.title}</TableCell>
                    <TableCell>
                      <Badge variant="info">
                        {isAr ? "لوحة التحكم" : "In-App"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs">{n.branch}</TableCell>
                    <TableCell>
                      <Badge variant="success">
                        {isAr ? "تم التسليم" : "Delivered"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      ) : null}

      {/* Notification Details Modal */}
      <Dialog
        open={Boolean(detailNotif)}
        onOpenChange={(open) => {
          if (!open) setDetailNotif(null);
        }}
      >
        <DialogContent className="max-w-lg">
          {detailNotif ? (
            <>
              <DialogHeader>
                <DialogTitle className="text-base font-bold text-primary">
                  {detailNotif.title}
                </DialogTitle>
              </DialogHeader>
              <div className="flex flex-col gap-3 py-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={detailNotif.tagVariant}>
                    {detailNotif.tag}
                  </Badge>
                  <Badge variant="outline" className="font-mono">
                    {detailNotif.code}
                  </Badge>
                  <span className="text-muted-foreground">
                    {detailNotif.branch} • {detailNotif.timeAgo}
                  </span>
                </div>
                <p className="rounded-xl border border-border bg-background p-3.5 leading-5 text-primary">
                  {detailNotif.body}
                </p>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDetailNotif(null)}>
                  {isAr ? "إغلاق" : "Close"}
                </Button>
                <Button asChild onClick={() => setDetailNotif(null)}>
                  <Link href={detailNotif.href}>{detailNotif.ctaLabel}</Link>
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Rule Editor Modal */}
      <Dialog
        open={Boolean(editingRule)}
        onOpenChange={(open) => {
          if (!open) setEditingRule(null);
        }}
      >
        <DialogContent className="max-w-md">
          {editingRule ? (
            <>
              <DialogHeader>
                <DialogTitle>{editingRule.name}</DialogTitle>
              </DialogHeader>
              <div className="flex flex-col gap-3 py-2 text-xs">
                <div className="flex flex-col gap-1.5">
                  <Label>{isAr ? "شرط التفعيل" : "Trigger"}</Label>
                  <Input defaultValue={editingRule.trigger} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label>{isAr ? "الأدوار المستلمة" : "Target Roles"}</Label>
                  <Input dir="ltr" defaultValue={editingRule.roles} />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setEditingRule(null)}>
                  {isAr ? "إلغاء" : "Cancel"}
                </Button>
                <Button
                  onClick={() => {
                    setEditingRule(null);
                    toast.success(
                      isAr ? "تم حفظ تعديلات القاعدة" : "Rule saved"
                    );
                  }}
                >
                  {isAr ? "حفظ القاعدة" : "Save"}
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Template Editor & Preview Modal */}
      <Dialog
        open={Boolean(editingTpl)}
        onOpenChange={(open) => {
          if (!open) setEditingTpl(null);
        }}
      >
        <DialogContent className="max-w-lg">
          {editingTpl ? (
            <>
              <DialogHeader>
                <DialogTitle>{editingTpl.title}</DialogTitle>
              </DialogHeader>
              <div className="flex flex-col gap-3 py-2 text-xs">
                <div className="flex flex-col gap-1.5">
                  <Label>{isAr ? "العنوان" : "Subject"}</Label>
                  <Input
                    value={tplSubject}
                    onChange={(e) => setTplSubject(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label>{isAr ? "نص القالب" : "Body"}</Label>
                  <Textarea
                    rows={3}
                    value={tplBody}
                    onChange={(e) => setTplBody(e.target.value)}
                  />
                </div>
                <div className="rounded-xl border border-info-border bg-info-soft p-3">
                  <div className="mb-1 flex items-center gap-1.5 font-bold text-primary">
                    <Eye className="size-3.5 text-info" />
                    <span>{isAr ? "معاينة حية" : "Live Preview"}</span>
                  </div>
                  <p className="font-semibold text-primary">
                    {tplSubject.replace("{{order_number}}", "ORD-2026-4189")}
                  </p>
                  <p className="mt-0.5 text-muted-foreground">
                    {tplBody
                      .replace("{{order_number}}", "ORD-2026-4189")
                      .replace("{{branch_name}}", "فرع شارع الجيش")}
                  </p>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setEditingTpl(null)}>
                  {isAr ? "إلغاء" : "Cancel"}
                </Button>
                <Button
                  onClick={() => {
                    setTemplates((prev) =>
                      prev.map((x) =>
                        x.id === editingTpl.id
                          ? { ...x, subject: tplSubject, body: tplBody }
                          : x
                      )
                    );
                    setEditingTpl(null);
                    toast.success(isAr ? "تم تحديث القالب" : "Template saved");
                  }}
                >
                  {isAr ? "حفظ القالب" : "Save"}
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Channel Config Modal */}
      <Dialog
        open={Boolean(configChannel)}
        onOpenChange={(open) => {
          if (!open) setConfigChannel(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <MessageSquare className="size-4 text-info" />
              <span>{configChannel}</span>
            </DialogTitle>
          </DialogHeader>
          <p className="text-xs leading-5 text-muted-foreground">
            {isAr
              ? "إعدادات الربط بالقنوات الخارجية (SMTP / SMS / WhatsApp) ستُفعّل فور ربط الخادم الخلفي (Node.js + MySQL). حالياً تعمل الإشعارات الداخلية للوحة التحكم بكامل طاقتها."
              : "External channel credentials will activate upon Node.js backend integration."}
          </p>
          <DialogFooter>
            <Button onClick={() => setConfigChannel(null)}>
              {isAr ? "موافق" : "OK"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
