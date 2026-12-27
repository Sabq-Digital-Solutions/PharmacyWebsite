"use client";

import * as React from "react";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  FileText,
  FileWarning,
  LayoutGrid,
  Link2,
  MapPin,
  MessageSquarePlus,
  Phone,
  Plus,
  Search,
  Shield,
  ShoppingBag,
  UserCheck,
  UserPlus,
  Users,
  XCircle,
} from "lucide-react";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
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
import { AdminTabBar, type AdminTabOption } from "@/features/admin/admin-tab-bar";
import { useAdmin } from "@/features/admin/admin-context";
import { SEED_INSURANCE_PARTNERS, SEED_SUEZ_DISTRICTS } from "@/data/seed";
import type {
  AdminCustomer,
  AdminInsuranceClaim,
  AdminInsuranceStatus,
} from "@/types/admin";
import type { Locale } from "@/types/domain";

type CustomersSubTab =
  | "overview"
  | "directory"
  | "guests"
  | "insurance"
  | "followup"
  | "reports";

type ProfileModalTab =
  | "overview"
  | "personal"
  | "addresses"
  | "orders"
  | "insurance"
  | "activity"
  | "notes";

interface FollowUpTask {
  id: string;
  customerName: string;
  customerPhone: string;
  reason: string;
  channel: string;
  assignee: string;
  dueLabel: string;
  status: "open" | "in_progress" | "done";
  priority: "high" | "normal";
}

const INITIAL_FOLLOWUPS: FollowUpTask[] = [
  {
    id: "FU-201",
    customerName: "أحمد عبد الله محمود",
    customerPhone: "01012345678",
    reason: "تأكيد عنوان التوصيل التفصيلي في حي فيصل — السويس",
    channel: "مكالمة هاتفية",
    assignee: "إيمان خالد",
    dueLabel: "اليوم • 03:00 م",
    status: "open",
    priority: "high",
  },
  {
    id: "FU-202",
    customerName: "منى السيد إبراهيم",
    customerPhone: "01223456789",
    reason: "طلب إعادة رفع صورة واضحة لوجه بطاقة التأمين (NextCare)",
    channel: "واتساب الصيدلية",
    assignee: "إيمان خالد",
    dueLabel: "اليوم • 04:30 م",
    status: "in_progress",
    priority: "high",
  },
  {
    id: "FU-203",
    customerName: "خالد محمد حسن (زائر)",
    customerPhone: "01198765432",
    reason: "مراجعة تطابق رقم الجوال مع حساب مسجل سابق قبل الربط",
    channel: "مراجعة داخلية",
    assignee: "د. سارة المنشاوي",
    dueLabel: "اليوم • 06:00 م",
    status: "open",
    priority: "normal",
  },
  {
    id: "FU-204",
    customerName: "سلمى طارق فؤاد",
    customerPhone: "01066554433",
    reason: "استفسار حول توفر بديل مكافئ لبخاخ الحساسية",
    channel: "مكالمة صيدلي",
    assignee: "د. محمد حسن",
    dueLabel: "أمس • مكتمل",
    status: "done",
    priority: "normal",
  },
];

export function AdminCustomersInsuranceView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const {
    customers,
    orders,
    insuranceClaims,
    addCustomer,
    users,
    linkGuestCustomer,
    updateInsuranceStatus,
  } = useAdmin();

  const [activeTab, setActiveTab] = React.useState<CustomersSubTab>("overview");
  const [periodFilter, setPeriodFilter] = React.useState("30d");
  const [typeFilter, setTypeFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [search, setSearch] = React.useState("");
  const [claimStatusFilter, setClaimStatusFilter] = React.useState("all");

  // Modals
  const [addOpen, setAddOpen] = React.useState(false);
  const [cName, setCName] = React.useState("");
  const [cPhone, setCPhone] = React.useState("");
  const [cEmail, setCEmail] = React.useState("");
  const [cDistrict, setCDistrict] = React.useState("حي فيصل — السويس");
  const [cProvider, setCProvider] = React.useState("none");

  // 7-Tab Customer Profile Modal (matching Figma 28:31522..28:32892)
  const [selectedCustomer, setSelectedCustomer] =
    React.useState<AdminCustomer | null>(null);
  const [profileTab, setProfileTab] =
    React.useState<ProfileModalTab>("overview");
  const [internalNotes, setInternalNotes] = React.useState<
    Record<string, string[]>
  >({
    "CUS-001": [
      "يفضل التوصيل المسائي بعد الساعة 6 مساءً في حي فيصل.",
      "بطاقة أكسا سارية حتى نهاية العام.",
    ],
  });
  const [draftNote, setDraftNote] = React.useState("");

  // Insurance Claim Review Modal (matching Figma 28:34848..28:36252)
  const [selectedClaim, setSelectedClaim] =
    React.useState<AdminInsuranceClaim | null>(null);
  const [claimFeedbackNote, setClaimFeedbackNote] = React.useState("");

  // Follow-up queue state
  const [followUps, setFollowUps] =
    React.useState<FollowUpTask[]>(INITIAL_FOLLOWUPS);
  const [followUpFilter, setFollowUpFilter] = React.useState("all");
  const [newFollowUpOpen, setNewFollowUpOpen] = React.useState(false);
  const [fuCustomer, setFuCustomer] = React.useState("");
  const [fuPhone, setFuPhone] = React.useState("");
  const [fuReason, setFuReason] = React.useState("");
  const [fuChannel, setFuChannel] = React.useState("مكالمة هاتفية");
  const [fuPriority, setFuPriority] = React.useState<FollowUpTask["priority"]>("normal");
  const [fuAssignee, setFuAssignee] = React.useState("إيمان خالد");

  const handleSaveCustomer = () => {
    const phone = cPhone.trim();
    const email = cEmail.trim();
    if (!cName.trim() || !/^01[0125][0-9]{8}$/.test(phone)) {
      toast.error(isAr ? "أدخل الاسم ورقم موبايل مصري صحيح" : "Enter a name and a valid Egyptian mobile");
      return;
    }
    if (email && !/^\S+@\S+\.\S+$/.test(email)) {
      toast.error(isAr ? "البريد الإلكتروني غير صحيح" : "Invalid email");
      return;
    }
    if (customers.some((c) => c.phone === phone)) {
      toast.error(isAr ? "رقم الموبايل مسجل لعميل آخر" : "Phone already belongs to another customer");
      return;
    }
    addCustomer({
      name: cName.trim(),
      phone,
      email: email || "—",
      district: cDistrict,
      type: "registered",
      hasInsurance: cProvider !== "none",
      insuranceProvider: cProvider === "none" ? undefined : cProvider,
      status: "active",
    });
    setAddOpen(false);
    setCName("");
    setCPhone("");
    setCEmail("");
    setCProvider("none");
    toast.success(isAr ? "تمت إضافة العميل بنجاح" : "Customer added");
  };

  const handleSaveFollowUp = () => {
    if (!fuCustomer.trim() || !fuReason.trim() || !/^01[0125][0-9]{8}$/.test(fuPhone.trim())) {
      toast.error(isAr ? "أدخل اسم العميل ورقم موبايل صحيح وسبب المتابعة" : "Enter customer, valid mobile and reason");
      return;
    }
    setFollowUps((prev) => [
      {
        id: `FU-${205 + prev.length}`,
        customerName: fuCustomer.trim(),
        customerPhone: fuPhone.trim(),
        reason: fuReason.trim(),
        channel: fuChannel,
        assignee: fuAssignee,
        dueLabel: fuPriority === "high" ? "اليوم • عاجل" : "خلال 3 أيام",
        status: "open",
        priority: fuPriority,
      },
      ...prev,
    ]);
    setNewFollowUpOpen(false);
    setFuCustomer("");
    setFuPhone("");
    setFuReason("");
    toast.success(isAr ? "تمت إضافة مهمة المتابعة" : "Follow-up task added");
  };

  const handleClaimDecision = (status: AdminInsuranceStatus) => {
    if (!selectedClaim) return;
    const note = claimFeedbackNote.trim();
    if (status !== "approved" && !note) {
      toast.error(isAr ? "اكتب سبب الرفض أو المستند المطلوب" : "Write the reason or the missing document");
      return;
    }
    updateInsuranceStatus(selectedClaim.id, status, note || undefined);
    setSelectedClaim(null);
    if (status === "approved") toast.success(isAr ? "تمت الموافقة على التأمين" : "Approved");
    else if (status === "rejected") toast.error(isAr ? "تم رفض الطلب" : "Claim rejected");
    else toast.info(isAr ? "تم إرسال طلب استكمال البيانات للعميل" : "Requested more info");
  };

  const pendingClaimsCount = insuranceClaims.filter(
    (c) => c.status === "pending_review" || c.status === "under_review"
  ).length;
  const needsInfoCount = insuranceClaims.filter(
    (c) => c.status === "needs_info"
  ).length;

  const tabs: AdminTabOption<CustomersSubTab>[] = [
    { id: "overview", label: isAr ? "نظرة عامة" : "Overview", icon: LayoutGrid },
    {
      id: "directory",
      label: isAr ? "دليل العملاء" : "Customers Directory",
      icon: Users,
    },
    {
      id: "guests",
      label: isAr ? "العملاء الزوار" : "Guest Customers",
      icon: UserCheck,
    },
    {
      id: "insurance",
      label: isAr ? "طلبات التأمين" : "Insurance Claims",
      icon: Shield,
      badge: Math.max(9, pendingClaimsCount),
      badgeVariant: "warning",
    },
    {
      id: "followup",
      label: isAr ? "متابعة العملاء" : "Customer Follow-Up",
      icon: ClipboardList,
    },
    {
      id: "reports",
      label: isAr ? "التقارير" : "Reports",
      icon: BarChart3,
    },
  ];

  const profileTabs: AdminTabOption<ProfileModalTab>[] = [
    { id: "overview", label: isAr ? "نظرة عامة" : "Overview" },
    { id: "personal", label: isAr ? "البيانات الشخصية" : "Personal Info" },
    { id: "addresses", label: isAr ? "العناوين" : "Addresses" },
    { id: "orders", label: isAr ? "سجل الطلبات" : "Orders" },
    { id: "insurance", label: isAr ? "طلبات التأمين" : "Insurance" },
    { id: "activity", label: isAr ? "سجل النشاط" : "Activity" },
    { id: "notes", label: isAr ? "الملاحظات الداخلية" : "Internal Notes" },
  ];

  const filteredCustomers = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (activeTab === "guests" && c.type !== "guest") return false;
      if (activeTab === "directory" && typeFilter !== "all" && c.type !== typeFilter) {
        return false;
      }
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q)
      );
    });
  }, [customers, search, activeTab, typeFilter, statusFilter]);

  const filteredClaims = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return insuranceClaims.filter((cl) => {
      const matchStatus =
        claimStatusFilter === "all" || cl.status === claimStatusFilter;
      const matchSearch =
        !q ||
        cl.customerName.toLowerCase().includes(q) ||
        cl.reference.toLowerCase().includes(q) ||
        cl.provider.toLowerCase().includes(q) ||
        cl.cardNumber.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [insuranceClaims, claimStatusFilter, search]);

  const filteredFollowUps = React.useMemo(() => {
    return followUps.filter(
      (f) => followUpFilter === "all" || f.status === followUpFilter
    );
  }, [followUps, followUpFilter]);

  const claimBadge = (s: AdminInsuranceStatus) => {
    if (s === "approved")
      return <Badge variant="success">{isAr ? "تمت الموافقة" : "Approved"}</Badge>;
    if (s === "rejected")
      return <Badge variant="destructive">{isAr ? "تم الرفض" : "Rejected"}</Badge>;
    if (s === "needs_info")
      return (
        <Badge variant="warning">
          {isAr ? "بانتظار استكمال البيانات" : "Needs Info"}
        </Badge>
      );
    if (s === "under_review")
      return (
        <Badge variant="info">{isAr ? "قيد المراجعة حاليًا" : "Under Review"}</Badge>
      );
    return (
      <Badge variant="warning">
        {isAr ? "بانتظار المراجعة" : "Pending Review"}
      </Badge>
    );
  };

  const openCustomerProfile = (customer: AdminCustomer) => {
    setSelectedCustomer(customer);
    setProfileTab("overview");
  };

  const customerOrders = React.useMemo(() => {
    if (!selectedCustomer) return [];
    return orders.filter(
      (o) =>
        o.customerPhone === selectedCustomer.phone ||
        o.customerName === selectedCustomer.name
    );
  }, [orders, selectedCustomer]);

  const customerClaims = React.useMemo(() => {
    if (!selectedCustomer) return [];
    return insuranceClaims.filter(
      (cl) =>
        cl.customerPhone === selectedCustomer.phone ||
        cl.customerName === selectedCustomer.name
    );
  }, [insuranceClaims, selectedCustomer]);

  return (
    <div className="mx-auto flex max-w-350 flex-col gap-5">
      {/* Header matching dash_customers.png */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>{isAr ? "الرئيسية" : "Home"}</span>
            <span>›</span>
            <span className="font-semibold text-primary">
              {isAr ? "إدارة العملاء" : "Customers Management"}
            </span>
          </div>
          <h1 className="text-2xl leading-8 font-bold text-primary">
            {isAr ? "إدارة العملاء" : "Customers & Insurance"}
          </h1>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {isAr
              ? "نظرة شاملة على حسابات العملاء المسجلين، سجلات الطلبات للزوار (Guest)، وطلبات التأمين الطبي قيد المراجعة اليدوية."
              : "Overview of registered customer accounts, guest order records, and manual insurance reviews."}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 gap-1.5 bg-card px-4"
            onClick={() =>
              toast.success(
                isAr ? "تم تصدير بيانات العملاء (CSV)" : "Customers exported"
              )
            }
          >
            <Download className="size-4" />
            <span>{isAr ? "تصدير بيانات العملاء" : "Export Customers"}</span>
          </Button>
          <Button
            type="button"
            variant="default"
            size="sm"
            className="h-9 gap-1.5 px-4 font-semibold"
            onClick={() => setAddOpen(true)}
          >
            <UserPlus className="size-4" />
            <span>{isAr ? "إضافة عميل" : "Add Customer"}</span>
          </Button>
        </div>
      </div>

      {/* Global View Filter Bar matching dash_customers.png */}
      <Card className="flex-row flex-wrap items-center gap-3 rounded-xl border border-border bg-card px-4 py-3">
        <span className="text-xs font-semibold text-muted-foreground">
          {isAr ? "تصفية العرض:" : "Filter view:"}
        </span>
        <Select value={periodFilter} onValueChange={setPeriodFilter}>
          <SelectTrigger className="h-8 w-36 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">{isAr ? "آخر 7 أيام" : "Last 7 days"}</SelectItem>
            <SelectItem value="30d">{isAr ? "آخر 30 يوم" : "Last 30 days"}</SelectItem>
            <SelectItem value="90d">{isAr ? "آخر 90 يوم" : "Last 90 days"}</SelectItem>
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="h-8 w-48 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">
              {isAr ? "جميع الأنواع (مسجل / زائر)" : "All types (Reg / Guest)"}
            </SelectItem>
            <SelectItem value="registered">
              {isAr ? "العملاء المسجلون فقط" : "Registered only"}
            </SelectItem>
            <SelectItem value="guest">
              {isAr ? "العملاء الزوار فقط" : "Guests only"}
            </SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="h-8 w-36 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{isAr ? "جميع الحالات" : "All statuses"}</SelectItem>
            <SelectItem value="active">{isAr ? "نشط" : "Active"}</SelectItem>
            <SelectItem value="inactive">{isAr ? "غير نشط" : "Inactive"}</SelectItem>
          </SelectContent>
        </Select>
      </Card>

      {/* Figma 6-Tab Underline Bar */}
      <AdminTabBar tabs={tabs} value={activeTab} onChange={setActiveTab} />

      {/* TAB 1: OVERVIEW */}
      {activeTab === "overview" ? (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              {
                label: isAr ? "إجمالي العملاء المسجلين" : "Registered Customers",
                val: "3,842",
                sub: isAr
                  ? "حسابات مسجلة بالموقع (لا تشمل الزوار)"
                  : "Excludes guest orders",
                cls: "bg-card text-primary",
              },
              {
                label: isAr ? "العملاء النشطون" : "Active Customers",
                val: "3,190",
                sub: isAr ? "83.0% من إجمالي المسجلين" : "83.0% of registered",
                cls: "bg-card text-success",
              },
              {
                label: isAr ? "العملاء الجدد خلال الفترة" : "New Customers",
                val: "214",
                sub: isAr ? "+14% مقارنة بالشهر الماضي" : "+14% vs last month",
                cls: "bg-card text-primary",
              },
              {
                label: isAr ? "عملاء لديهم طلبات سابقة" : "Ordering Customers",
                val: "2,615",
                sub: isAr
                  ? "طلبات موقع إلكتروني مكتملة أو نشطة"
                  : "Completed or active",
                cls: "bg-card text-primary",
              },
              {
                label: isAr ? "عملاء لديهم طلبات تأمين" : "Insurance Customers",
                val: "418",
                sub: isAr ? "مراجعة يدوية عبر خدمة العملاء" : "Manual CS review",
                cls: "bg-card text-info",
              },
              {
                label: isAr
                  ? "طلبات التأمين بانتظار المراجعة"
                  : "Pending Claims",
                val: String(Math.max(9, pendingClaimsCount)),
                sub: isAr ? "يتطلب بدء المراجعة اليدوية" : "Requires manual review",
                cls: "bg-card text-warning",
              },
              {
                label: isAr
                  ? "طلبات التأمين التي تحتاج استكمال بيانات"
                  : "Needs Info",
                val: String(Math.max(5, needsInfoCount)),
                sub: isAr ? "مستندات ناقصة أو غير واضحة" : "Missing docs",
                cls: "bg-card text-destructive",
              },
              {
                label: isAr ? "سجلات طلبات الزوار (Guest)" : "Guest Records",
                val: "764",
                sub: isAr
                  ? "منفصلة تمامًا عن الحسابات المسجلة"
                  : "Separate from accounts",
                cls: "border-info-border bg-info-soft text-primary",
              },
            ].map((k) => (
              <Card key={k.label} className={`gap-1 rounded-xl border p-4 ${k.cls}`}>
                <span className="text-xs font-medium text-muted-foreground">
                  {k.label}
                </span>
                <span className="font-mono text-2xl font-bold">{k.val}</span>
                <span className="text-[11px] text-muted-foreground">{k.sub}</span>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="flex flex-col gap-4 lg:col-span-8">
              <Card className="gap-4 rounded-xl border border-border bg-card p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-primary">
                    {isAr
                      ? "التسجيلات الجديدة ومقارنة العملاء المسجلين مقابل الزوار"
                      : "Registered vs Guest Orders"}
                  </h2>
                  <span className="text-xs text-muted-foreground">
                    {isAr ? "آخر 30 يوم (طلبات الموقع)" : "Last 30 days"}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-3 rounded-xl border border-border bg-background p-4">
                    <p className="text-xs font-bold text-primary">
                      {isAr
                        ? "توزيع طلبات الموقع حسب نوع العميل"
                        : "Orders by Customer Type"}
                    </p>
                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between text-xs">
                        <span>{isAr ? "عملاء مسجلون (Registered)" : "Registered"}</span>
                        <span className="font-mono font-bold text-primary">
                          74.0% (1,056)
                        </span>
                      </div>
                      <Progress value={74} className="h-2" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between text-xs">
                        <span>{isAr ? "عملاء زوار (Guest Checkout)" : "Guest"}</span>
                        <span className="font-mono font-bold text-info">
                          26.0% (372)
                        </span>
                      </div>
                      <Progress value={26} className="h-2" />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 rounded-xl border border-border bg-background p-4 text-xs">
                    <p className="font-bold text-primary">
                      {isAr
                        ? "توزيع العملاء حسب نشاط الطلبات"
                        : "Customer Order Activity"}
                    </p>
                    {[
                      [isAr ? "طلب واحد خلال الفترة" : "1 order", "1,120"],
                      [isAr ? "2 – 4 طلبات متكررة" : "2–4 orders", "980"],
                      [isAr ? "5 طلبات فأكثر" : "5+ orders", "515"],
                      [isAr ? "مسجلون بدون طلبات بعد" : "No orders yet", "1,227"],
                    ].map(([lbl, val]) => (
                      <div
                        key={lbl}
                        className="flex justify-between border-b border-border/60 py-1 last:border-0"
                      >
                        <span className="text-muted-foreground">{lbl}</span>
                        <span className="font-mono font-bold text-primary">
                          {val} {isAr ? "عميل" : ""}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              <Card className="gap-3 rounded-xl border border-border bg-card p-5">
                <h2 className="text-sm font-bold text-primary">
                  {isAr
                    ? "اتجاه تسجيل العملاء وطلبات التأمين (أسبوعيًا)"
                    : "Weekly Registrations & Insurance Claims"}
                </h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { w: isAr ? "الأسبوع 1" : "Week 1", reg: 48, ins: 22 },
                    { w: isAr ? "الأسبوع 2" : "Week 2", reg: 53, ins: 29 },
                    { w: isAr ? "الأسبوع 3" : "Week 3", reg: 51, ins: 24 },
                    { w: isAr ? "الأسبوع 4" : "Week 4", reg: 62, ins: 31 },
                  ].map((item) => (
                    <div
                      key={item.w}
                      className="rounded-xl border border-border bg-background p-3 text-center"
                    >
                      <span className="text-[11px] text-muted-foreground">
                        {item.w}
                      </span>
                      <p className="font-mono text-base font-bold text-primary">
                        {item.reg} {isAr ? "مسجل" : "reg"}
                      </p>
                      <span className="text-[11px] text-info">
                        {item.ins} {isAr ? "طلب تأمين" : "claims"}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Operational Alerts Sidebar matching dash_customers.png (5 items) */}
            <Card className="gap-3 rounded-xl border border-border bg-card p-5 lg:col-span-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-primary">
                  {isAr ? "التنبيهات التشغيلية" : "Operational Alerts"}
                </h2>
                <Badge variant="warning">6 {isAr ? "تنبيهات" : "alerts"}</Badge>
              </div>
              <div className="flex flex-col gap-2.5">
                {[
                  {
                    title: isAr
                      ? "طلبات تأمين جديدة بانتظار المراجعة"
                      : "New insurance claims pending",
                    sub: isAr
                      ? "9 طلبات تتطلب مراجعة خدمة العملاء"
                      : "9 claims awaiting CS review",
                    count: 9,
                    variant: "warning" as const,
                    tab: "insurance" as const,
                  },
                  {
                    title: isAr
                      ? "طلبات تأمين بانتظار استكمال البيانات"
                      : "Claims missing documents",
                    sub: isAr
                      ? "مستندات ناقصة أو غير واضحة"
                      : "Incomplete or unclear uploads",
                    count: 5,
                    variant: "destructive" as const,
                    tab: "insurance" as const,
                  },
                  {
                    title: isAr
                      ? "طلبات تأمين قيد المراجعة حاليًا"
                      : "Claims currently under review",
                    sub: isAr
                      ? "مسندة لموظفي خدمة العملاء"
                      : "Assigned to CS reviewers",
                    count: 4,
                    variant: "info" as const,
                    tab: "insurance" as const,
                  },
                  {
                    title: isAr
                      ? "سجلات عملاء مكررة محتملة للمراجعة"
                      : "Potential duplicate records",
                    sub: isAr
                      ? "تطابق رقم جوال بدون دمج تلقائي"
                      : "Phone match — manual check",
                    count: 3,
                    variant: "warning" as const,
                    tab: "guests" as const,
                  },
                  {
                    title: isAr ? "مهام متابعة عملاء مفتوحة" : "Open follow-ups",
                    sub: isAr
                      ? "تأكيد عنوان توصيل بالسويس واستفسارات"
                      : "Delivery address & Rx follow-ups",
                    count: followUps.filter((f) => f.status !== "done").length + 4,
                    variant: "secondary" as const,
                    tab: "followup" as const,
                  },
                ].map((a) => (
                  <Button
                    key={a.title}
                    type="button"
                    variant="outline"
                    onClick={() => setActiveTab(a.tab)}
                    className="h-auto items-start justify-between gap-2 rounded-xl px-3.5 py-3 text-start whitespace-normal"
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs leading-4 font-bold text-primary">
                        {a.title}
                      </span>
                      <span className="text-[11px] font-normal text-muted-foreground">
                        {a.sub}
                      </span>
                    </div>
                    <Badge variant={a.variant} className="shrink-0 font-mono">
                      {a.count}
                    </Badge>
                  </Button>
                ))}
              </div>
            </Card>
          </div>
        </>
      ) : null}

      {/* TAB 2 & 3: CUSTOMERS DIRECTORY / GUESTS */}
      {activeTab === "directory" || activeTab === "guests" ? (
        <>
          {activeTab === "guests" ? (
            <Card className="flex flex-col justify-between gap-3 rounded-xl border border-warning-border bg-warning-soft p-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 size-5 shrink-0 text-warning" />
                <div>
                  <p className="text-xs font-bold text-primary">
                    {isAr
                      ? "سجلات العملاء الزوار منفصلة تمامًا — 3 سجلات مكررة محتملة للمراجعة"
                      : "Guest records stay isolated — 3 potential phone duplicates to review"}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {isAr
                      ? "لا يتم دمج سجلات الزوار تلقائيًا مع الحسابات المسجلة؛ راجع تطابق رقم الجوال قبل الربط اليدوي."
                      : "No auto-merge is applied; confirm phone ownership before linking to a registered account."}
                  </p>
                </div>
              </div>
              <Badge variant="warning" className="shrink-0">
                {isAr ? "ربط يدوي فقط" : "Manual Link Only"}
              </Badge>
            </Card>
          ) : null}

          <Card className="rounded-xl border border-border bg-card p-4">
            <div className="relative max-w-md">
              <Search className="pointer-events-none absolute top-1/2 inset-s-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  isAr
                    ? "ابحث باسم العميل، رقم الجوال، البريد، أو الحي..."
                    : "Search customer name, phone, email, or district..."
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
                    <TableHead>{isAr ? "اسم العميل" : "Customer"}</TableHead>
                    <TableHead>{isAr ? "الموبايل" : "Phone"}</TableHead>
                    <TableHead>{isAr ? "الحي (السويس)" : "District"}</TableHead>
                    <TableHead>{isAr ? "النوع" : "Type"}</TableHead>
                    <TableHead>
                      {isAr ? "الطلبات / الإجمالي" : "Orders / Spent"}
                    </TableHead>
                    <TableHead>{isAr ? "التأمين" : "Insurance"}</TableHead>
                    <TableHead>{isAr ? "إجراءات" : "Actions"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCustomers.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell>
                        <Button
                          type="button"
                          variant="link"
                          size="xs"
                          className="h-auto p-0 font-bold text-primary"
                          onClick={() => openCustomerProfile(c)}
                        >
                          {c.name}
                        </Button>
                        <p className="text-[11px] text-muted-foreground">
                          {c.email}
                        </p>
                      </TableCell>
                      <TableCell className="font-mono text-xs">{c.phone}</TableCell>
                      <TableCell className="text-xs">{c.district}</TableCell>
                      <TableCell>
                        <Badge
                          variant={c.type === "registered" ? "success" : "info"}
                        >
                          {c.type === "registered"
                            ? isAr
                              ? "مسجل"
                              : "Registered"
                            : isAr
                              ? "زائر"
                              : "Guest"}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs font-bold">
                        {c.ordersCount} ({c.totalSpent.toLocaleString()} EGP)
                      </TableCell>
                      <TableCell className="text-xs">
                        {c.insuranceProvider ? (
                          <Badge variant="outline">{c.insuranceProvider}</Badge>
                        ) : (
                          "—"
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            className="gap-1"
                            onClick={() => openCustomerProfile(c)}
                          >
                            <Eye className="size-3.5" />
                            <span>{isAr ? "الملف" : "Profile"}</span>
                          </Button>
                          {c.type === "guest" ? (
                            <Button
                              type="button"
                              size="xs"
                              variant="default"
                              className="gap-1"
                              onClick={() => {
                                linkGuestCustomer(c.id);
                                toast.success(
                                  isAr
                                    ? "تم ربط الزائر بحساب مسجل"
                                    : "Guest linked to registered account"
                                );
                              }}
                            >
                              <Link2 className="size-3.5" />
                              <span>{isAr ? "ربط بحساب" : "Link"}</span>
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
        </>
      ) : null}

      {/* TAB 4: INSURANCE CLAIMS REVIEW WORKSPACE */}
      {activeTab === "insurance" ? (
        <div className="flex flex-col gap-4">
          <Card className="flex-row flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
            <div className="relative min-w-60 flex-1">
              <Search className="pointer-events-none absolute top-1/2 inset-s-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  isAr
                    ? "ابحث برقم المرجع، العميل، شركة التأمين، أو رقم البطاقة..."
                    : "Search reference, customer, provider, or card..."
                }
                className="ps-9"
              />
            </div>
            <Select value={claimStatusFilter} onValueChange={setClaimStatusFilter}>
              <SelectTrigger className="w-48 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  {isAr ? "جميع حالات المراجعة" : "All Claim Statuses"}
                </SelectItem>
                <SelectItem value="pending_review">
                  {isAr ? "بانتظار المراجعة" : "Pending Review"}
                </SelectItem>
                <SelectItem value="under_review">
                  {isAr ? "قيد المراجعة" : "Under Review"}
                </SelectItem>
                <SelectItem value="needs_info">
                  {isAr ? "بانتظار استكمال البيانات" : "Needs Info"}
                </SelectItem>
                <SelectItem value="approved">
                  {isAr ? "تمت الموافقة" : "Approved"}
                </SelectItem>
                <SelectItem value="rejected">
                  {isAr ? "تم الرفض" : "Rejected"}
                </SelectItem>
              </SelectContent>
            </Select>
          </Card>

          <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-2">
                <Shield className="size-5 text-info" />
                <h2 className="text-base font-bold text-primary">
                  {isAr
                    ? "مساحة مراجعة طلبات التأمين الطبي"
                    : "Insurance Claims Review Workspace"}
                </h2>
              </div>
              <Badge variant="info">
                {filteredClaims.length} {isAr ? "طلبات" : "claims"}
              </Badge>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{isAr ? "المرجع" : "Ref"}</TableHead>
                    <TableHead>{isAr ? "العميل" : "Customer"}</TableHead>
                    <TableHead>
                      {isAr ? "جهة التأمين / البطاقة" : "Provider / Card"}
                    </TableHead>
                    <TableHead>{isAr ? "الطلب المرتبط" : "Linked Order"}</TableHead>
                    <TableHead>{isAr ? "المستندات" : "Docs"}</TableHead>
                    <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                    <TableHead>{isAr ? "قرار المراجعة" : "Review Action"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredClaims.map((cl) => (
                    <TableRow key={cl.id}>
                      <TableCell className="font-mono text-xs font-bold text-primary">
                        {cl.reference}
                      </TableCell>
                      <TableCell>
                        <p className="text-xs font-bold">{cl.customerName}</p>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {cl.customerPhone}
                        </p>
                      </TableCell>
                      <TableCell>
                        <p className="text-xs font-semibold text-primary">
                          {cl.provider}
                        </p>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {cl.cardNumber}
                        </p>
                      </TableCell>
                      <TableCell className="font-mono text-xs font-semibold text-info">
                        #{cl.linkedOrderNumber}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {cl.documentsCount} {isAr ? "ملفات" : "files"}
                        </Badge>
                      </TableCell>
                      <TableCell>{claimBadge(cl.status)}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap items-center gap-1">
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            onClick={() => {
                              setSelectedClaim(cl);
                              setClaimFeedbackNote("");
                            }}
                          >
                            <Eye className="size-3.5" />
                            <span>{isAr ? "مراجعة" : "Inspect"}</span>
                          </Button>
                          <Button
                            type="button"
                            size="xs"
                            variant="success"
                            onClick={() => {
                              updateInsuranceStatus(cl.id, "approved");
                              toast.success(
                                isAr
                                  ? "تمت الموافقة على طلب التأمين"
                                  : "Claim approved"
                              );
                            }}
                          >
                            <CheckCircle2 className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            onClick={() => {
                              setSelectedClaim(cl);
                              setClaimFeedbackNote("");
                            }}
                          >
                            <FileWarning className="size-3.5 text-warning" />
                          </Button>
                          <Button
                            type="button"
                            size="xs"
                            variant="ghost"
                            className="text-destructive hover:bg-destructive-soft"
                            onClick={() => {
                              setSelectedClaim(cl);
                              setClaimFeedbackNote("");
                            }}
                          >
                            <XCircle className="size-3.5" />
                          </Button>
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

      {/* TAB 5: CUSTOMER FOLLOW-UP QUEUE (Figma missing tab!) */}
      {activeTab === "followup" ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: "all", label: isAr ? "الكل" : "All" },
                  { id: "open", label: isAr ? "مفتوحة" : "Open" },
                  { id: "in_progress", label: isAr ? "قيد التنفيذ" : "In Progress" },
                  { id: "done", label: isAr ? "مكتملة" : "Completed" },
                ] as const
              ).map((f) => (
                <Button
                  key={f.id}
                  type="button"
                  size="xs"
                  variant={followUpFilter === f.id ? "default" : "outline"}
                  onClick={() => setFollowUpFilter(f.id)}
                >
                  {f.label}
                </Button>
              ))}
            </div>
            <Button
              type="button"
              size="sm"
              className="gap-1.5"
              onClick={() => setNewFollowUpOpen(true)}
            >
              <Plus className="size-4" />
              <span>{isAr ? "إضافة مهمة متابعة" : "Add Follow-Up Task"}</span>
            </Button>
          </div>

          <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{isAr ? "رقم المهمة" : "Task ID"}</TableHead>
                    <TableHead>{isAr ? "العميل" : "Customer"}</TableHead>
                    <TableHead>{isAr ? "سبب المتابعة" : "Reason"}</TableHead>
                    <TableHead>{isAr ? "القناة" : "Channel"}</TableHead>
                    <TableHead>{isAr ? "المسؤول" : "Assignee"}</TableHead>
                    <TableHead>{isAr ? "الموعد" : "Due"}</TableHead>
                    <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                    <TableHead>{isAr ? "إجراء" : "Action"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredFollowUps.map((task) => (
                    <TableRow key={task.id}>
                      <TableCell className="font-mono text-xs font-bold text-primary">
                        {task.id}
                      </TableCell>
                      <TableCell>
                        <p className="text-xs font-bold text-primary">
                          {task.customerName}
                        </p>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {task.customerPhone}
                        </p>
                      </TableCell>
                      <TableCell className="max-w-xs text-xs">
                        {task.reason}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{task.channel}</Badge>
                      </TableCell>
                      <TableCell className="text-xs">{task.assignee}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {task.dueLabel}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            task.status === "done"
                              ? "success"
                              : task.status === "in_progress"
                                ? "info"
                                : task.priority === "high"
                                  ? "warning"
                                  : "secondary"
                          }
                        >
                          {task.status === "done"
                            ? isAr
                              ? "مكتملة"
                              : "Done"
                            : task.status === "in_progress"
                              ? isAr
                                ? "قيد المتابعة"
                                : "In Progress"
                              : isAr
                                ? "مفتوحة"
                                : "Open"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {task.status !== "done" ? (
                          <Button
                            type="button"
                            size="xs"
                            variant="success"
                            onClick={() => {
                              setFollowUps((prev) =>
                                prev.map((x) =>
                                  x.id === task.id ? { ...x, status: "done" } : x
                                )
                              );
                              toast.success(
                                isAr ? "تم إغلاق مهمة المتابعة" : "Follow-up completed"
                              );
                            }}
                          >
                            <CheckCircle2 className="size-3.5" />
                            <span>{isAr ? "إتمام" : "Complete"}</span>
                          </Button>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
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

      {/* TAB 6: CUSTOMERS & INSURANCE REPORTS (Figma missing tab!) */}
      {activeTab === "reports" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            {
              title: isAr
                ? "تقرير نشاط طلبات العملاء (المسجلين مقابل الزوار)"
                : "Customer Order Activity Report",
              desc: isAr
                ? "تحليل معدل تكرار الطلبات، العملاء الجدد، وتحويل الزوار لحسابات مسجلة خلال 30 يومًا."
                : "Repeat purchase rate, new signups, and guest-to-account linking.",
              metrics: [
                { l: isAr ? "نسبة المسجلين" : "Registered", v: "74.0%" },
                { l: isAr ? "معدل التكرار" : "Repeat Rate", v: "41.8%" },
                { l: isAr ? "متوسط السلة" : "Avg Basket", v: "348 EGP" },
              ],
            },
            {
              title: isAr
                ? "تقرير حالات مراجعة طلبات التأمين الطبي"
                : "Insurance Review Statuses Report",
              desc: isAr
                ? "توزيع طلبات التأمين حسب شركة التأمين (أكسا، ميتلايف، نيكست كير، تعاقدات البترول بالسويس)."
                : "Claims breakdown across AXA, MetLife, NextCare, and Suez petroleum contracts.",
              metrics: [
                { l: isAr ? "موافقة" : "Approved", v: "68%" },
                { l: isAr ? "استكمال بيانات" : "Needs Info", v: "18%" },
                { l: isAr ? "متوسط المراجعة" : "Avg SLA", v: "22 min" },
              ],
            },
            {
              title: isAr
                ? "تقرير التحقق من مستندات التأمين والروشتات"
                : "Document Verification Report",
              desc: isAr
                ? "نسب وضوح البطاقات والروشتات المرفوعة وأكثر أسباب طلب إعادة الرفع."
                : "Card/prescription legibility pass rates and common rejection reasons.",
              metrics: [
                { l: isAr ? "مستندات مقبولة" : "Valid Docs", v: "84.5%" },
                { l: isAr ? "إعادة رفع" : "Re-upload", v: "11.2%" },
                { l: isAr ? "منتهية الصلاحية" : "Expired", v: "4.3%" },
              ],
            },
            {
              title: isAr
                ? "تقرير توزيع العملاء حسب أحياء السويس"
                : "Suez Districts Customer Distribution",
              desc: isAr
                ? "أعلى أحياء السويس طلبًا: حي السويس، حي الأربعين، حي فيصل، بورتوفيق، وعتاقة."
                : "Top ordering neighborhoods across Suez Governorate.",
              metrics: [
                { l: isAr ? "حي السويس" : "Al-Suez", v: "34%" },
                { l: isAr ? "حي الأربعين" : "Al-Arbaeen", v: "29%" },
                { l: isAr ? "حي فيصل" : "Faisal", v: "24%" },
              ],
            },
          ].map((rep) => (
            <Card
              key={rep.title}
              className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5"
            >
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2 text-primary">
                  <FileText className="size-4 text-info" />
                  <h3 className="text-sm font-bold">{rep.title}</h3>
                </div>
                <p className="text-xs leading-5 text-muted-foreground">
                  {rep.desc}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2 rounded-xl border border-border bg-background p-3 text-center">
                {rep.metrics.map((m) => (
                  <div key={m.l}>
                    <p className="text-[11px] text-muted-foreground">{m.l}</p>
                    <p className="font-mono text-sm font-bold text-primary">
                      {m.v}
                    </p>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  className="gap-1"
                  onClick={() =>
                    toast.success(
                      isAr
                        ? `تم تصدير ${rep.title} بصيغة Excel`
                        : "Report exported to Excel"
                    )
                  }
                >
                  <Download className="size-3.5" />
                  <span>{isAr ? "تصدير Excel" : "Export Excel"}</span>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : null}

      {/* 7-TAB CUSTOMER PROFILE MODAL (Figma 28:31522..28:32892) */}
      <Dialog
        open={Boolean(selectedCustomer)}
        onOpenChange={(open) => {
          if (!open) setSelectedCustomer(null);
        }}
      >
        <DialogContent className="max-w-3xl">
          {selectedCustomer ? (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center justify-between gap-2 pe-6">
                  <div>
                    <DialogTitle className="text-lg font-bold text-primary">
                      {selectedCustomer.name}
                    </DialogTitle>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {selectedCustomer.phone} • {selectedCustomer.district}
                    </p>
                  </div>
                  <Badge
                    variant={
                      selectedCustomer.type === "registered" ? "success" : "info"
                    }
                  >
                    {selectedCustomer.type === "registered"
                      ? isAr
                        ? "عميل مسجل"
                        : "Registered"
                      : isAr
                        ? "عميل زائر (Guest)"
                        : "Guest"}
                  </Badge>
                </div>
              </DialogHeader>

              <AdminTabBar
                tabs={profileTabs}
                value={profileTab}
                onChange={setProfileTab}
              />

              <div className="max-h-96 overflow-y-auto py-2">
                {profileTab === "overview" ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <Card className="gap-1 p-3">
                      <span className="text-[11px] text-muted-foreground">
                        {isAr ? "عدد الطلبات" : "Orders"}
                      </span>
                      <span className="font-mono text-xl font-bold text-primary">
                        {selectedCustomer.ordersCount}
                      </span>
                    </Card>
                    <Card className="gap-1 p-3">
                      <span className="text-[11px] text-muted-foreground">
                        {isAr ? "إجمالي المشتريات" : "Total Spent"}
                      </span>
                      <span className="font-mono text-xl font-bold text-primary">
                        {selectedCustomer.totalSpent.toLocaleString()} EGP
                      </span>
                    </Card>
                    <Card className="gap-1 p-3">
                      <span className="text-[11px] text-muted-foreground">
                        {isAr ? "جهة التأمين" : "Insurance"}
                      </span>
                      <span className="text-sm font-bold text-info">
                        {selectedCustomer.insuranceProvider ??
                          (isAr ? "غير مسجل" : "None")}
                      </span>
                    </Card>
                    <Card className="gap-1 p-3">
                      <span className="text-[11px] text-muted-foreground">
                        {isAr ? "آخر طلب" : "Last Order"}
                      </span>
                      <span className="text-xs font-semibold text-primary">
                        {selectedCustomer.lastOrderAt}
                      </span>
                    </Card>
                  </div>
                ) : null}

                {profileTab === "personal" ? (
                  <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                    <div className="rounded-lg border border-border p-3">
                      <span className="text-muted-foreground">
                        {isAr ? "رقم الموبايل" : "Phone"}
                      </span>
                      <p className="mt-1 flex items-center gap-1.5 font-mono font-bold text-primary">
                        <Phone className="size-3.5 text-info" />
                        {selectedCustomer.phone}
                      </p>
                    </div>
                    <div className="rounded-lg border border-border p-3">
                      <span className="text-muted-foreground">
                        {isAr ? "البريد الإلكتروني" : "Email"}
                      </span>
                      <p className="mt-1 font-bold text-primary">
                        {selectedCustomer.email}
                      </p>
                    </div>
                    <div className="rounded-lg border border-border p-3">
                      <span className="text-muted-foreground">
                        {isAr ? "تاريخ الانضمام" : "Joined"}
                      </span>
                      <p className="mt-1 font-bold text-primary">
                        {selectedCustomer.joinedAt}
                      </p>
                    </div>
                    <div className="rounded-lg border border-border p-3">
                      <span className="text-muted-foreground">
                        {isAr ? "حالة الحساب" : "Status"}
                      </span>
                      <p className="mt-1 font-bold text-success">
                        {selectedCustomer.status === "active"
                          ? isAr
                            ? "نشط"
                            : "Active"
                          : isAr
                            ? "غير نشط"
                            : "Inactive"}
                      </p>
                    </div>
                  </div>
                ) : null}

                {profileTab === "addresses" ? (
                  <div className="flex flex-col gap-2.5">
                    <Card className="flex-row items-start justify-between gap-3 p-3.5">
                      <div className="flex items-start gap-2.5">
                        <MapPin className="mt-0.5 size-4 text-info" />
                        <div>
                          <p className="text-xs font-bold text-primary">
                            {isAr ? "العنوان الافتراضي — المنزل" : "Default Address"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {selectedCustomer.district} — برج الأندلس، الدور 4،
                            شقة 12
                          </p>
                        </div>
                      </div>
                      <Badge variant="success">{isAr ? "افتراضي" : "Default"}</Badge>
                    </Card>
                  </div>
                ) : null}

                {profileTab === "orders" ? (
                  <div className="flex flex-col gap-2">
                    {customerOrders.length > 0 ? (
                      customerOrders.map((o) => (
                        <Card
                          key={o.id}
                          className="flex flex-row items-center justify-between p-3 text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <ShoppingBag className="size-4 text-info" />
                            <div>
                              <p className="font-mono font-bold text-primary">
                                #{o.orderNumber}
                              </p>
                              <p className="text-[11px] text-muted-foreground">
                                {o.branchName} • {o.createdAt}
                              </p>
                            </div>
                          </div>
                          <span className="font-mono font-bold text-primary">
                            {o.total.toLocaleString()} EGP
                          </span>
                        </Card>
                      ))
                    ) : (
                      <p className="py-6 text-center text-xs text-muted-foreground">
                        {isAr
                          ? "لا توجد طلبات حديثة مطابقة لهذا السجل في العرض الحالي."
                          : "No recent matching orders in this view."}
                      </p>
                    )}
                  </div>
                ) : null}

                {profileTab === "insurance" ? (
                  <div className="flex flex-col gap-2">
                    {customerClaims.length > 0 ? (
                      customerClaims.map((cl) => (
                        <Card
                          key={cl.id}
                          className="flex flex-row items-center justify-between p-3 text-xs"
                        >
                          <div>
                            <p className="font-bold text-primary">
                              {cl.reference} — {cl.provider}
                            </p>
                            <p className="font-mono text-[11px] text-muted-foreground">
                              {cl.cardNumber} • #{cl.linkedOrderNumber}
                            </p>
                          </div>
                          {claimBadge(cl.status)}
                        </Card>
                      ))
                    ) : (
                      <p className="py-6 text-center text-xs text-muted-foreground">
                        {isAr
                          ? "لا توجد طلبات تأمين مسجلة لهذا العميل."
                          : "No insurance claims recorded for this customer."}
                      </p>
                    )}
                  </div>
                ) : null}

                {profileTab === "activity" ? (
                  <div className="flex flex-col gap-2 text-xs">
                    {[
                      {
                        t: isAr ? "تسجيل طلب موقع جديد" : "Submitted website order",
                        at: selectedCustomer.lastOrderAt,
                      },
                      {
                        t: isAr ? "تحديث عنوان التوصيل بالسويس" : "Updated Suez address",
                        at: "منذ 5 أيام",
                      },
                      {
                        t: isAr ? "إنشاء الحساب" : "Account created",
                        at: selectedCustomer.joinedAt,
                      },
                    ].map((ev) => (
                      <div
                        key={ev.t}
                        className="flex justify-between rounded-lg border border-border px-3 py-2"
                      >
                        <span className="font-medium text-primary">{ev.t}</span>
                        <span className="text-muted-foreground">{ev.at}</span>
                      </div>
                    ))}
                  </div>
                ) : null}

                {profileTab === "notes" ? (
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-2">
                      {(internalNotes[selectedCustomer.id] ?? []).map((n, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs text-primary"
                        >
                          {n}
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-col gap-2">
                      <Textarea
                        value={draftNote}
                        onChange={(e) => setDraftNote(e.target.value)}
                        placeholder={
                          isAr
                            ? "أضف ملاحظة داخلية لفريق خدمة العملاء والصيادلة..."
                            : "Add internal CS/pharmacist note..."
                        }
                        rows={2}
                      />
                      <Button
                        type="button"
                        size="xs"
                        className="self-end gap-1"
                        onClick={() => {
                          if (!draftNote.trim()) return;
                          setInternalNotes((prev) => ({
                            ...prev,
                            [selectedCustomer.id]: [
                              draftNote.trim(),
                              ...(prev[selectedCustomer.id] ?? []),
                            ],
                          }));
                          setDraftNote("");
                          toast.success(
                            isAr ? "تم حفظ الملاحظة الداخلية" : "Internal note saved"
                          );
                        }}
                      >
                        <MessageSquarePlus className="size-3.5" />
                        <span>{isAr ? "حفظ الملاحظة" : "Save Note"}</span>
                      </Button>
                    </div>
                  </div>
                ) : null}
              </div>

              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setSelectedCustomer(null)}
                >
                  {isAr ? "إغلاق" : "Close"}
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* INSURANCE CLAIM DETAILS & REQUEST INFO MODAL (Figma 28:34848..28:36252) */}
      <Dialog
        open={Boolean(selectedClaim)}
        onOpenChange={(open) => {
          if (!open) setSelectedClaim(null);
        }}
      >
        <DialogContent className="max-w-lg">
          {selectedClaim ? (
            <>
              <DialogHeader>
                <DialogTitle>
                  {isAr ? "مراجعة طلب التأمين" : "Insurance Claim Review"} —{" "}
                  {selectedClaim.reference}
                </DialogTitle>
              </DialogHeader>
              <div className="flex flex-col gap-3 py-2 text-xs">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-lg border border-border p-2.5">
                    <span className="text-muted-foreground">
                      {isAr ? "العميل" : "Customer"}
                    </span>
                    <p className="mt-0.5 font-bold text-primary">
                      {selectedClaim.customerName}
                    </p>
                  </div>
                  <div className="rounded-lg border border-border p-2.5">
                    <span className="text-muted-foreground">
                      {isAr ? "شركة التأمين" : "Provider"}
                    </span>
                    <p className="mt-0.5 font-bold text-primary">
                      {selectedClaim.provider}
                    </p>
                  </div>
                  <div className="rounded-lg border border-border p-2.5">
                    <span className="text-muted-foreground">
                      {isAr ? "رقم البطاقة" : "Card Number"}
                    </span>
                    <p className="mt-0.5 font-mono font-bold text-primary">
                      {selectedClaim.cardNumber}
                    </p>
                  </div>
                  <div className="rounded-lg border border-border p-2.5">
                    <span className="text-muted-foreground">
                      {isAr ? "الطلب المرتبط" : "Order"}
                    </span>
                    <p className="mt-0.5 font-mono font-bold text-info">
                      #{selectedClaim.linkedOrderNumber}
                    </p>
                  </div>
                </div>

                {selectedClaim.notes ? (
                  <p className="rounded-lg border border-border bg-background p-2.5 text-xs text-muted-foreground">
                    {isAr ? "آخر ملاحظة على الطلب: " : "Latest note: "}
                    {selectedClaim.notes}
                  </p>
                ) : null}

                <div className="flex flex-col gap-1.5">
                  <Label>{isAr ? "ملاحظة المراجعة / طلب الاستكمال" : "Review / Request Info Note"}</Label>
                  <Textarea
                    value={claimFeedbackNote}
                    onChange={(e) => setClaimFeedbackNote(e.target.value)}
                    placeholder={
                      isAr
                        ? "اكتب سبب الموافقة أو المستند المطلوب استكماله من العميل..."
                        : "Enter approval note or missing document request..."
                    }
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  onClick={() => handleClaimDecision("needs_info")}
                >
                  {isAr ? "طلب استكمال بيانات" : "Request Info"}
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => handleClaimDecision("rejected")}
                >
                  {isAr ? "رفض" : "Reject"}
                </Button>
                <Button
                  variant="success"
                  onClick={() => handleClaimDecision("approved")}
                >
                  {isAr ? "اعتماد وموافقة" : "Approve"}
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Add Customer Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{isAr ? "إضافة عميل جديد" : "Add New Customer"}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3 py-2">
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "الاسم بالكامل" : "Full Name"}</Label>
              <Input value={cName} onChange={(e) => setCName(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "رقم الموبايل" : "Phone"}</Label>
              <Input
                dir="ltr"
                value={cPhone}
                onChange={(e) => setCPhone(e.target.value)}
                placeholder="010XXXXXXXX"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "البريد الإلكتروني" : "Email"}</Label>
              <Input
                dir="ltr"
                value={cEmail}
                onChange={(e) => setCEmail(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "الحي داخل السويس" : "Suez District"}</Label>
              <Select value={cDistrict} onValueChange={setCDistrict}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SEED_SUEZ_DISTRICTS.map((d) => (
                    <SelectItem key={d.ar} value={`${d.ar} — السويس`}>
                      {isAr ? d.ar : d.en}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "جهة التأمين" : "Insurance Provider"}</Label>
              <Select value={cProvider} onValueChange={setCProvider}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">{isAr ? "بدون تأمين" : "No insurance"}</SelectItem>
                  {SEED_INSURANCE_PARTNERS.map((p) => (
                    <SelectItem key={p.id} value={p.name.ar}>
                      {isAr ? p.name.ar : p.name.en}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>
              {isAr ? "إلغاء" : "Cancel"}
            </Button>
            <Button
              onClick={handleSaveCustomer}
            >
              {isAr ? "حفظ العميل" : "Save Customer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Follow-up Task Dialog */}
      <Dialog open={newFollowUpOpen} onOpenChange={setNewFollowUpOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {isAr ? "إضافة مهمة متابعة عميل" : "Add Follow-Up Task"}
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3 py-2">
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "اسم العميل" : "Customer Name"}</Label>
              <Input
                value={fuCustomer}
                onChange={(e) => setFuCustomer(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "رقم الموبايل" : "Phone"}</Label>
              <Input
                dir="ltr"
                value={fuPhone}
                onChange={(e) => setFuPhone(e.target.value)}
                placeholder="010XXXXXXXX"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "سبب المتابعة" : "Reason"}</Label>
              <Textarea
                value={fuReason}
                onChange={(e) => setFuReason(e.target.value)}
                rows={2}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "قناة التواصل" : "Channel"}</Label>
              <Select value={fuChannel} onValueChange={setFuChannel}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="مكالمة هاتفية">{isAr ? "مكالمة هاتفية" : "Phone call"}</SelectItem>
                  <SelectItem value="واتساب">{isAr ? "واتساب" : "WhatsApp"}</SelectItem>
                  <SelectItem value="رسالة SMS">{isAr ? "رسالة SMS" : "SMS"}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "الأولوية" : "Priority"}</Label>
              <Select value={fuPriority} onValueChange={(v) => setFuPriority(v as FollowUpTask["priority"])}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">{isAr ? "عاجلة" : "High"}</SelectItem>
                  <SelectItem value="normal">{isAr ? "عادية" : "Normal"}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "المسؤول" : "Assignee"}</Label>
              <Select value={fuAssignee} onValueChange={setFuAssignee}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from(new Set(["إيمان خالد", ...users.map((u) => u.name)])).map((name) => (
                    <SelectItem key={name} value={name}>{name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewFollowUpOpen(false)}>
              {isAr ? "إلغاء" : "Cancel"}
            </Button>
            <Button
              onClick={handleSaveFollowUp}
            >
              {isAr ? "حفظ المهمة" : "Save Task"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
