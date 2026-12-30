"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  ChevronLeft,
  Clock,
  Eye,
  EyeOff,
  FileText,
  LayoutGrid,
  Lock,
  LogOut,
  MapPin,
  Package,
  Pause,
  Pencil,
  Play,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
  Truck,
  User,
} from "lucide-react";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Link, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { useStorefront } from "@/components/shared/storefront-context";
import { OrderStatusBadge } from "@/features/orders/order-status-badge";
import { SEED_DEMO_USER, SEED_SUEZ_DISTRICTS } from "@/data/seed";
import { addressSchema, egyptianPhoneRegex } from "@/lib/validators";
import type {
  Locale,
  MedicationReminder,
  ReminderChannel,
  SavedAddress,
} from "@/types/domain";
import { formatDate } from "@/lib/format-date";

type AccountTab = "overview" | "profile" | "addresses" | "reminders" | "security";
type ReminderFilter = "all" | "active" | "paused";

const FREQ_OPTIONS = [
  { value: "daily", ar: "يوميًا", en: "Daily" },
  { value: "twice_daily", ar: "مرتين يوميًا", en: "Twice Daily" },
  { value: "weekly", ar: "أسبوعيًا", en: "Weekly" },
];

export function AccountDashboardView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const router = useRouter();
  const searchParams = useSearchParams();
  const { status } = useSession();
  const {
    orders,
    addresses,
    reminders,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    toggleReminder,
    addReminder,
    updateReminder,
    deleteReminder,
  } = useStorefront();

  const tabParam = searchParams.get("tab") as AccountTab | null;
  const validTabs: AccountTab[] = [
    "overview",
    "profile",
    "addresses",
    "reminders",
    "security",
  ];
  const initialTab: AccountTab =
    tabParam && validTabs.includes(tabParam) ? tabParam : "overview";

  const [activeTab, setActiveTab] = React.useState<AccountTab>(initialTab);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState<boolean>(
    !(tabParam && validTabs.includes(tabParam))
  );
  const [profileName, setProfileName] = React.useState(SEED_DEMO_USER.name);
  const [profilePhone, setProfilePhone] = React.useState(SEED_DEMO_USER.phone);

  // Address add/edit modal state
  const [addrModalOpen, setAddrModalOpen] = React.useState(false);
  const [editingAddrId, setEditingAddrId] = React.useState<string | null>(null);
  const [addrLabel, setAddrLabel] = React.useState("");
  const [addrDistrict, setAddrDistrict] = React.useState("");
  const [addrStreet, setAddrStreet] = React.useState("");
  const [addrBuilding, setAddrBuilding] = React.useState("");
  const [addrFloor, setAddrFloor] = React.useState("");
  const [addrApartment, setAddrApartment] = React.useState("");
  const [addrPhone, setAddrPhone] = React.useState(SEED_DEMO_USER.phone);
  const [addrIsDefault, setAddrIsDefault] = React.useState(false);

  // Reminders state (matching Figma 1:25892)
  const [remFilter, setRemFilter] = React.useState<ReminderFilter>("all");
  const [editingRemId, setEditingRemId] = React.useState<string | null>(null);
  const [remName, setRemName] = React.useState("");
  const [remTime, setRemTime] = React.useState("08:00");
  const [remFreq, setRemFreq] = React.useState("daily");
  const [remDosage, setRemDosage] = React.useState("");
  const [remChannelAccount, setRemChannelAccount] = React.useState(true);
  const [remChannelSms, setRemChannelSms] = React.useState(false);
  const remInputRef = React.useRef<HTMLInputElement | null>(null);

  // Security password state (matching Figma 1:24788)
  const [curPass, setCurPass] = React.useState("");
  const [newPass, setNewPass] = React.useState("");
  const [confirmPass, setConfirmPass] = React.useState("");
  const [showCur, setShowCur] = React.useState(false);
  const [showNew, setShowNew] = React.useState(false);
  const [showConf, setShowConf] = React.useState(false);
  const [secError, setSecError] = React.useState("");

  const [logoutOpen, setLogoutOpen] = React.useState(false);

  React.useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/auth/sign-in");
    }
  }, [status, router]);

  const defaultAddr = addresses.find((a) => a.isDefault) ?? addresses[0];
  const activeOrdersCount = orders.filter(
    (o) => !["delivered", "cancelled", "rejected"].includes(o.status)
  ).length;

  const filteredReminders = React.useMemo(() => {
    if (remFilter === "active") return reminders.filter((r) => r.enabled);
    if (remFilter === "paused") return reminders.filter((r) => !r.enabled);
    return reminders;
  }, [reminders, remFilter]);

  const navItems: {
    id: AccountTab;
    icon: typeof LayoutGrid;
    ar: string;
    en: string;
  }[] = [
    { id: "overview", icon: LayoutGrid, ar: "نظرة عامة", en: "Overview" },
    { id: "profile", icon: User, ar: "الملف الشخصي", en: "Profile Info" },
    { id: "addresses", icon: MapPin, ar: "عناويني", en: "Saved Addresses" },
    { id: "reminders", icon: Clock, ar: "مواعيد الدواء", en: "Medication Reminders" },
    { id: "security", icon: Lock, ar: "أمان الحساب", en: "Account Security" },
  ];

  const activeTitle =
    navItems.find((i) => i.id === activeTab)?.[isAr ? "ar" : "en"] ?? "";

  if (status === "loading" || status === "unauthenticated") {
    return (
      <div className="mx-auto max-w-330 px-4 py-10 sm:px-8">
        <Card className="mx-auto max-w-md items-center gap-4 rounded-2xl border border-border bg-card p-8 text-center">
          <Skeleton className="size-12 rounded-full" />
          <div className="flex w-full flex-col items-center gap-2">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          {status === "unauthenticated" ? (
            <Button asChild className="mt-2 w-full font-semibold">
              <Link href="/auth/sign-in">
                {isAr ? "الانتقال إلى تسجيل الدخول" : "Go to Sign In"}
              </Link>
            </Button>
          ) : null}
        </Card>
      </div>
    );
  }

  const openAddAddress = () => {
    setEditingAddrId(null);
    setAddrLabel("");
    setAddrDistrict("");
    setAddrStreet("");
    setAddrBuilding("");
    setAddrFloor("");
    setAddrApartment("");
    setAddrPhone(profilePhone);
    setAddrIsDefault(false);
    setAddrModalOpen(true);
  };

  const openEditAddress = (addr: SavedAddress) => {
    setEditingAddrId(addr.id);
    setAddrLabel(addr.label[locale]);
    setAddrDistrict(addr.district.ar);
    setAddrStreet(addr.street);
    setAddrBuilding(addr.building);
    setAddrFloor(addr.floor ?? "");
    setAddrApartment(addr.apartment ?? "");
    setAddrPhone(addr.phone);
    setAddrIsDefault(addr.isDefault);
    setAddrModalOpen(true);
  };

  const handleSaveAddress = () => {
    const parsed = addressSchema.safeParse({
      label: addrLabel,
      district: addrDistrict,
      street: addrStreet,
      building: addrBuilding,
      floor: addrFloor,
      apartment: addrApartment,
      phone: addrPhone.trim(),
      isDefault: addrIsDefault,
    });
    const district = SEED_SUEZ_DISTRICTS.find((d) => d.ar === addrDistrict);
    if (!parsed.success || !district) {
      toast.error(
        isAr
          ? "يرجى إدخال اسم العنوان والحي والشارع ورقم العقار ورقم موبايل مصري صحيح"
          : "Please enter label, district, street, building and a valid Egyptian mobile"
      );
      return;
    }
    const payload = {
      ...parsed.data,
      label: { ar: parsed.data.label, en: parsed.data.label },
      district,
      floor: parsed.data.floor || undefined,
      apartment: parsed.data.apartment || undefined,
    };
    if (editingAddrId) {
      updateAddress(editingAddrId, payload);
      toast.success(isAr ? "تم تحديث العنوان بنجاح" : "Address updated");
    } else {
      addAddress(payload);
      toast.success(isAr ? "تمت إضافة العنوان بنجاح" : "Address added");
    }
    setAddrModalOpen(false);
  };

  const startEditReminder = (rem: MedicationReminder) => {
    setEditingRemId(rem.id);
    setRemName(rem.medicineName[locale]);
    setRemTime(rem.time.slice(0, 5));
    const matchedFreq = FREQ_OPTIONS.find(
      (f) => f.ar === rem.frequency.ar || f.en === rem.frequency.en
    );
    setRemFreq(matchedFreq?.value ?? "daily");
    setRemDosage(rem.dosage[locale]);
    setRemChannelAccount(rem.channels?.includes("account") ?? true);
    setRemChannelSms(rem.channels?.includes("sms") ?? false);
    remInputRef.current?.focus();
  };

  const handleSaveReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!remName.trim()) {
      toast.error(isAr ? "يرجى إدخال اسم الدواء" : "Please enter medicine name");
      return;
    }
    const channels: ReminderChannel[] = [
      ...(remChannelAccount ? (["account"] as const) : []),
      ...(remChannelSms ? (["sms"] as const) : []),
    ];
    if (!remTime || channels.length === 0) {
      toast.error(
        isAr ? "اختر وقت التنبيه ووسيلة تنبيه واحدة على الأقل" : "Pick a time and at least one channel"
      );
      return;
    }
    const freqObj =
      FREQ_OPTIONS.find((f) => f.value === remFreq) ?? FREQ_OPTIONS[0];
    const payload = {
      medicineName: { ar: remName.trim(), en: remName.trim() },
      dosage: {
        ar: remDosage.trim() || "جرعة واحدة حسب الإرشادات",
        en: remDosage.trim() || "1 dose as prescribed",
      },
      time: remTime,
      frequency: { ar: freqObj.ar, en: freqObj.en },
      enabled: reminders.find((r) => r.id === editingRemId)?.enabled ?? true,
      channels,
    };
    if (editingRemId) {
      updateReminder(editingRemId, payload);
      setEditingRemId(null);
      toast.success(isAr ? "تم تحديث موعد الدواء" : "Reminder updated");
    } else {
      addReminder(payload);
      toast.success(isAr ? "تم حفظ تنبيه موعد الدواء" : "Reminder saved");
    }
    setRemName("");
    setRemDosage("");
    setRemTime("08:00");
    setRemFreq("daily");
    setRemChannelAccount(true);
    setRemChannelSms(false);
  };

  const handleSaveProfile = () => {
    if (profileName.trim().length < 3 || !egyptianPhoneRegex.test(profilePhone.trim())) {
      toast.error(
        isAr ? "يرجى إدخال اسم صحيح ورقم موبايل مصري" : "Please enter a valid name and Egyptian mobile"
      );
      return;
    }
    toast.success(isAr ? "تم حفظ البيانات بنجاح" : "Profile saved");
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setSecError("");
    if (!curPass || newPass.length < 8 || !/[A-Za-z]/.test(newPass) || !/\d/.test(newPass)) {
      setSecError(
        isAr
          ? "كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل وتحتوي على أحرف وأرقام."
          : "New password must be at least 8 characters with letters and numbers."
      );
      return;
    }
    if (newPass !== confirmPass) {
      setSecError(
        isAr ? "تأكيد كلمة المرور غير مطابق." : "Password confirmation does not match."
      );
      return;
    }
    setCurPass("");
    setNewPass("");
    setConfirmPass("");
    toast.success(isAr ? "تم تحديث كلمة المرور بنجاح" : "Password updated");
  };

  const ordersLink = (
    <Button
      asChild
      variant="ghost"
      className="h-10 w-full justify-start gap-2.5 text-sm font-medium text-foreground"
    >
      <Link href="/orders">
        <Package className="size-4" />
        <span>{isAr ? "طلباتي" : "My Orders"}</span>
      </Link>
    </Button>
  );

  return (
    <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-8">
      <PageBreadcrumb
        items={[
          { label: isAr ? "الرئيسية" : "Home", href: "/" },
          { label: isAr ? "حسابي" : "My Account", href: "/account" },
          { label: activeTitle },
        ]}
      />

      {/* Mobile Account Hub Menu (< lg) matching Figma 1:43747 (mob_account.png) */}
      {mobileMenuOpen ? (
        <div className="flex flex-col gap-4 lg:hidden">
          <Card className="flex-row items-center gap-3.5 rounded-2xl border border-border bg-card p-4">
            <Avatar className="size-13 shrink-0">
              <AvatarFallback className="bg-secondary text-base font-bold text-primary">
                {isAr ? "أ م" : "AM"}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">
                {isAr ? "مرحبًا بك" : "Welcome back"}
              </p>
              <p className="truncate text-base font-bold text-primary">
                {profileName}
              </p>
              <p className="font-mono text-xs text-muted-foreground">
                {profilePhone}
              </p>
            </div>
          </Card>

          {/* Group 1: Profile, Addresses, Orders */}
          <Card className="gap-0 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card p-0">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setActiveTab("profile");
                setMobileMenuOpen(false);
              }}
              className="h-auto w-full justify-between rounded-none px-4 py-3.5 text-start hover:bg-secondary/60"
            >
              <span className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                  <User className="size-4.5" />
                </span>
                <span className="flex flex-col">
                  <span className="text-sm font-bold text-primary">
                    {isAr ? "الملف الشخصي" : "Profile Information"}
                  </span>
                  <span className="text-[11px] font-normal text-muted-foreground">
                    {isAr
                      ? "الاسم، الموبايل، البريد الإلكتروني"
                      : "Name, mobile, email"}
                  </span>
                </span>
              </span>
              <ChevronLeft className="size-4 shrink-0 text-muted-foreground ltr:rotate-180" />
            </Button>

            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setActiveTab("addresses");
                setMobileMenuOpen(false);
              }}
              className="h-auto w-full justify-between rounded-none px-4 py-3.5 text-start hover:bg-secondary/60"
            >
              <span className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                  <MapPin className="size-4.5" />
                </span>
                <span className="flex flex-col">
                  <span className="text-sm font-bold text-primary">
                    {isAr ? "عناويني" : "Saved Addresses"}
                  </span>
                  <span className="text-[11px] font-normal text-muted-foreground">
                    {isAr
                      ? "عناوين التوصيل داخل السويس"
                      : "Delivery addresses in Suez"}
                  </span>
                </span>
              </span>
              <span className="flex items-center gap-2">
                <Badge variant="secondary" className="font-mono text-xs text-primary">
                  {addresses.length}
                </Badge>
                <ChevronLeft className="size-4 shrink-0 text-muted-foreground ltr:rotate-180" />
              </span>
            </Button>

            <Button
              asChild
              variant="ghost"
              className="h-auto w-full justify-between rounded-none px-4 py-3.5 text-start hover:bg-secondary/60"
            >
              <Link href="/orders">
                <span className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                    <Package className="size-4.5" />
                  </span>
                  <span className="flex flex-col">
                    <span className="text-sm font-bold text-primary">
                      {isAr ? "طلباتي" : "My Orders"}
                    </span>
                    <span className="text-[11px] font-normal text-muted-foreground">
                      {isAr
                        ? "متابعة الطلبات الحالية والسابقة"
                        : "Track active & past orders"}
                    </span>
                  </span>
                </span>
                <span className="flex items-center gap-2">
                  <Badge variant="secondary" className="font-mono text-xs text-primary">
                    {orders.length}
                  </Badge>
                  <ChevronLeft className="size-4 shrink-0 text-muted-foreground ltr:rotate-180" />
                </span>
              </Link>
            </Button>
          </Card>

          {/* Group 2: Prescriptions, Insurance, Medication Reminders */}
          <Card className="gap-0 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card p-0">
            <Button
              asChild
              variant="ghost"
              className="h-auto w-full justify-between rounded-none px-4 py-3.5 text-start hover:bg-secondary/60"
            >
              <Link href="/services/prescription">
                <span className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                    <FileText className="size-4.5" />
                  </span>
                  <span className="flex flex-col">
                    <span className="text-sm font-bold text-primary">
                      {isAr ? "طلبات الروشتات" : "Prescription Requests"}
                    </span>
                    <span className="text-[11px] font-normal text-muted-foreground">
                      {isAr ? "متابعة مراجعة الصيدلي" : "Track pharmacist reviews"}
                    </span>
                  </span>
                </span>
                <ChevronLeft className="size-4 shrink-0 text-muted-foreground ltr:rotate-180" />
              </Link>
            </Button>

            <Button
              asChild
              variant="ghost"
              className="h-auto w-full justify-between rounded-none px-4 py-3.5 text-start hover:bg-secondary/60"
            >
              <Link href="/services/insurance">
                <span className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                    <ShieldCheck className="size-4.5" />
                  </span>
                  <span className="flex flex-col">
                    <span className="text-sm font-bold text-primary">
                      {isAr ? "طلبات التأمين الطبي" : "Insurance Requests"}
                    </span>
                    <span className="text-[11px] font-normal text-muted-foreground">
                      {isAr ? "حالة الموافقات الطبية" : "Medical approval status"}
                    </span>
                  </span>
                </span>
                <ChevronLeft className="size-4 shrink-0 text-muted-foreground ltr:rotate-180" />
              </Link>
            </Button>

            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setActiveTab("reminders");
                setMobileMenuOpen(false);
              }}
              className="h-auto w-full justify-between rounded-none px-4 py-3.5 text-start hover:bg-secondary/60"
            >
              <span className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                  <Clock className="size-4.5" />
                </span>
                <span className="flex flex-col">
                  <span className="text-sm font-bold text-primary">
                    {isAr ? "تذكيرات الأدوية" : "Medication Reminders"}
                  </span>
                  <span className="text-[11px] font-normal text-muted-foreground">
                    {isAr ? "جدول الجرعات والمواعيد" : "Dosage schedules & alerts"}
                  </span>
                </span>
              </span>
              <ChevronLeft className="size-4 shrink-0 text-muted-foreground ltr:rotate-180" />
            </Button>
          </Card>

          {/* Group 3: Account Security & Sign Out */}
          <Card className="gap-0 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card p-0">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setActiveTab("security");
                setMobileMenuOpen(false);
              }}
              className="h-auto w-full justify-between rounded-none px-4 py-3.5 text-start hover:bg-secondary/60"
            >
              <span className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                  <Settings className="size-4.5" />
                </span>
                <span className="flex flex-col">
                  <span className="text-sm font-bold text-primary">
                    {isAr ? "إعدادات وأمان الحساب" : "Account Settings & Security"}
                  </span>
                  <span className="text-[11px] font-normal text-muted-foreground">
                    {isAr ? "كلمة المرور، الجلسة، الأمان" : "Password, session, security"}
                  </span>
                </span>
              </span>
              <ChevronLeft className="size-4 shrink-0 text-muted-foreground ltr:rotate-180" />
            </Button>

            <Button
              type="button"
              variant="ghost"
              onClick={() => setLogoutOpen(true)}
              className="h-auto w-full justify-between rounded-none px-4 py-3.5 text-start text-destructive hover:bg-destructive-soft hover:text-destructive-soft-foreground"
            >
              <span className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-destructive-soft text-destructive">
                  <LogOut className="size-4.5" />
                </span>
                <span className="text-sm font-bold">
                  {isAr ? "تسجيل الخروج" : "Sign Out"}
                </span>
              </span>
              <ChevronLeft className="size-4 shrink-0 ltr:rotate-180" />
            </Button>
          </Card>
        </div>
      ) : (
        <div className="mb-4 lg:hidden">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setMobileMenuOpen(true)}
            className="gap-1.5 font-semibold text-primary"
          >
            <ArrowRight className="size-4 ltr:rotate-180" />
            <span>{isAr ? "العودة إلى قائمة حسابي" : "Back to Account Menu"}</span>
          </Button>
        </div>
      )}

      {/* Exact 3 + 9 Sidebar Layout matching Figma 1:21941 (Desktop always visible; Mobile visible when a sub-tab is open) */}
      <div
        className={`grid-cols-1 items-start gap-6 lg:grid lg:grid-cols-12 ${
          mobileMenuOpen ? "hidden" : "grid"
        }`}
      >
        {/* Sidebar Card (Desktop >= lg only, since Mobile uses the Hub menu above) */}
        <Card className="hidden gap-4 rounded-xl border border-border bg-card p-5 lg:col-span-3 lg:flex">
          <div className="flex items-center gap-3 pb-2">
            <Avatar className="size-11">
              <AvatarFallback className="bg-secondary font-bold text-primary">
                {isAr ? "أ م" : "AM"}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-primary">
                {profileName}
              </p>
              <p className="font-mono text-xs text-muted-foreground">
                {profilePhone}
              </p>
            </div>
          </div>

          <nav className="flex flex-col gap-1">
            {navItems.map((item, index) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <React.Fragment key={item.id}>
                {index === 2 ? ordersLink : null}
                <Button
                  type="button"
                  variant={isActive ? "default" : "ghost"}
                  onClick={() => setActiveTab(item.id)}
                  className={`h-10 w-full justify-start gap-2.5 text-sm ${
                    isActive ? "font-semibold" : "font-medium text-foreground"
                  }`}
                >
                  <Icon className="size-4" />
                  <span>{isAr ? item.ar : item.en}</span>
                </Button>
                </React.Fragment>
              );
            })}
          </nav>

          <Separator />

          <Button
            type="button"
            variant="ghost"
            onClick={() => setLogoutOpen(true)}
            className="h-10 w-full justify-start gap-2.5 text-sm font-semibold text-destructive hover:bg-destructive-soft hover:text-destructive-soft-foreground"
          >
            <LogOut className="size-4" />
            <span>{isAr ? "تسجيل الخروج" : "Sign Out"}</span>
          </Button>
        </Card>

        {/* Main Content Column (9 cols end) */}
        <div className="flex flex-col gap-6 lg:col-span-9">
          {activeTab === "overview" ? (
            <>
              <Card className="gap-6 rounded-xl border border-border bg-card p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex flex-col gap-1">
                    <h1 className="text-2xl leading-8 font-bold text-primary lg:text-[32px] lg:leading-10">
                      {isAr
                        ? `أهلاً بك، ${profileName.split(" ")[0]}`
                        : `Welcome back, ${profileName.split(" ")[0]}`}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                      {isAr
                        ? "إدارة بياناتك الشخصية وعناوين التوصيل وطلباتك في صيدليات آل عمران."
                        : "Manage your personal details, Suez delivery addresses, and orders."}
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="default"
                    className="gap-2 self-start sm:self-auto"
                    onClick={() => setActiveTab("profile")}
                  >
                    <Pencil className="size-4" />
                    <span>{isAr ? "تعديل الملف الشخصي" : "Edit Profile"}</span>
                  </Button>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-background p-5">
                    <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                      <span>{isAr ? "الملف الشخصي" : "Profile"}</span>
                      <User className="size-4 text-info" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-primary">
                        {profileName}
                      </p>
                      <p className="font-mono text-xs text-muted-foreground">
                        {profilePhone}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="link"
                      size="xs"
                      className="w-fit gap-1 px-0 text-info"
                      onClick={() => setActiveTab("profile")}
                    >
                      <span>{isAr ? "عرض البيانات" : "View Details"}</span>
                      <ArrowLeft className="size-3.5 ltr:rotate-180" />
                    </Button>
                  </div>

                  <div className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-background p-5">
                    <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                      <span>{isAr ? "العناوين المحفوظة" : "Saved Addresses"}</span>
                      <MapPin className="size-4 text-info" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-primary">
                        {addresses.length}{" "}
                        {isAr ? "عنوان محفوظ" : "saved addresses"}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {defaultAddr
                          ? `${defaultAddr.label[locale]} — ${defaultAddr.district[locale]}`
                          : "—"}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="link"
                      size="xs"
                      className="w-fit gap-1 px-0 text-info"
                      onClick={() => setActiveTab("addresses")}
                    >
                      <span>{isAr ? "إدارة العناوين" : "Manage Addresses"}</span>
                      <ArrowLeft className="size-3.5 ltr:rotate-180" />
                    </Button>
                  </div>

                  <div className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-background p-5">
                    <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                      <span>{isAr ? "طلباتي" : "My Orders"}</span>
                      <Package className="size-4 text-info" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-primary">
                        {orders.length} {isAr ? "طلبات إجمالاً" : "total orders"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {activeOrdersCount}{" "}
                        {isAr ? "طلبات نشطة قيد المتابعة" : "active orders"}
                      </p>
                    </div>
                    <Button
                      asChild
                      variant="link"
                      size="xs"
                      className="w-fit gap-1 px-0 text-info"
                    >
                      <Link href="/orders">
                        <span>{isAr ? "متابعة الطلبات" : "Track Orders"}</span>
                        <ArrowLeft className="size-3.5 ltr:rotate-180" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </Card>

              <Card className="gap-4 rounded-xl border border-border bg-card p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-primary">
                    {isAr ? "أحدث الطلبات" : "Recent Orders"}
                  </h2>
                  <Link
                    href="/orders"
                    className="text-xs font-semibold text-info hover:underline"
                  >
                    {isAr ? "عرض الكل" : "View All"}
                  </Link>
                </div>

                <div className="flex flex-col divide-y divide-border">
                  {orders.slice(0, 3).map((order) => (
                    <div
                      key={order.id}
                      className="flex flex-col justify-between gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                    >
                      <div className="flex flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-mono text-sm font-bold text-primary">
                            #{order.orderNumber}
                          </span>
                          <OrderStatusBadge status={order.status} locale={locale} />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(order.createdAt, locale)} · {order.items.length}{" "}
                          {isAr ? "منتجات" : "items"} ({order.itemsCount}{" "}
                          {isAr ? "قطع" : "pcs"})
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <span className="text-base font-bold text-primary tabular-nums">
                          {order.total.toFixed(2)} {isAr ? "ج.م" : "EGP"}
                        </span>
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/orders/${order.orderNumber}`}>
                            {isAr ? "عرض الطلب" : "View Order"}
                          </Link>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </>
          ) : null}

          {activeTab === "profile" ? (
            <Card className="gap-5 rounded-xl border border-border bg-card p-6">
              <div className="flex flex-col gap-1">
                <h2 className="text-xl font-bold text-primary">
                  {isAr ? "الملف الشخصي" : "Profile Information"}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {isAr
                    ? "حدّث بيانات التواصل الأساسية المرتبطة بحسابك."
                    : "Update your basic account contact information."}
                </p>
              </div>
              <Separator />
              <div className="grid max-w-xl grid-cols-1 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="acc-name">
                    {isAr ? "الاسم بالكامل" : "Full Name"}
                  </Label>
                  <Input
                    id="acc-name"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="acc-phone">
                    {isAr ? "رقم الموبايل" : "Phone"}
                  </Label>
                  <Input
                    id="acc-phone"
                    dir="ltr"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label>{isAr ? "البريد الإلكتروني" : "Email"}</Label>
                  <Input dir="ltr" value={SEED_DEMO_USER.email} disabled />
                </div>
                <Button
                  type="button"
                  className="w-fit"
                  onClick={handleSaveProfile}
                >
                  {isAr ? "حفظ التعديلات" : "Save Changes"}
                </Button>
              </div>
            </Card>
          ) : null}

          {/* Saved Addresses Tab matching Figma 1:23185 (fig_addresses.png) */}
          {activeTab === "addresses" ? (
            <Card className="gap-5 rounded-xl border border-border bg-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <h2 className="text-xl font-bold text-primary">
                    {isAr ? "العناوين المحفوظة" : "Saved Addresses"}
                  </h2>
                  <p className="text-xs text-muted-foreground sm:text-sm">
                    {isAr
                      ? "إدارة عناوين التوصيل الخاصة بك داخل مدينة السويس."
                      : "Manage your delivery addresses across Suez City."}
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={openAddAddress}
                  className="gap-1.5"
                >
                  <Plus className="size-4" />
                  <span>{isAr ? "إضافة عنوان جديد" : "Add New Address"}</span>
                </Button>
              </div>

              {/* Suez Delivery Notice Banner matching fig_addresses.png */}
              <div className="flex items-start gap-2.5 rounded-lg border border-info/25 bg-info-soft px-4 py-3 text-xs leading-5 text-primary">
                <Truck className="mt-0.5 size-4 shrink-0 text-info" />
                <p>
                  {isAr
                    ? "خدمة التوصيل متاحة حاليًا داخل مدينة السويس فقط. يمكنك حفظ أكثر من عنوان وتعيين عنوان افتراضي لتسريع إتمام الطلب."
                    : "Delivery is currently available inside Suez City only. Save multiple addresses and pick a default for faster checkout."}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className={`flex flex-col justify-between gap-3 rounded-xl border p-5 ${
                      addr.isDefault
                        ? "border-primary/40 bg-secondary/25"
                        : "border-border bg-background"
                    }`}
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-base font-bold text-primary">
                            {addr.label[locale]}
                          </span>
                          {addr.isDefault ? (
                            <Badge variant="info">
                              {isAr ? "العنوان الافتراضي" : "Default Address"}
                            </Badge>
                          ) : null}
                        </div>
                        <span className="font-mono text-xs text-muted-foreground">
                          {addr.phone}
                        </span>
                      </div>
                      <p className="text-sm leading-5.5 text-muted-foreground">
                        {addr.district[locale]} — {addr.street},{" "}
                        {isAr ? "عقار" : "Bldg"} {addr.building}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        className="gap-1"
                        onClick={() => openEditAddress(addr)}
                      >
                        <Pencil className="size-3.5" />
                        <span>{isAr ? "تعديل" : "Edit"}</span>
                      </Button>
                      {!addr.isDefault ? (
                        <Button
                          type="button"
                          size="xs"
                          variant="secondary"
                          onClick={() => {
                            setDefaultAddress(addr.id);
                            toast.success(
                              isAr
                                ? "تم تعيين العنوان كافتراضي"
                                : "Default address updated"
                            );
                          }}
                        >
                          {isAr ? "تعيين كافتراضي" : "Set as Default"}
                        </Button>
                      ) : null}
                      <Button
                        type="button"
                        size="xs"
                        variant="ghost"
                        className="ms-auto gap-1 text-destructive hover:bg-destructive-soft"
                        onClick={() => {
                          deleteAddress(addr.id);
                          toast.info(isAr ? "تم حذف العنوان" : "Address removed");
                        }}
                      >
                        <Trash2 className="size-3.5" />
                        <span>{isAr ? "حذف" : "Delete"}</span>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ) : null}

          {/* Medication Reminders Tab matching Figma 1:25892 (fig_reminders.png) */}
          {activeTab === "reminders" ? (
            <>
              {/* Header Card */}
              <Card className="flex-col justify-between gap-4 rounded-xl border border-border bg-card p-6 sm:flex-row sm:items-center">
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-xl font-bold text-primary">
                      {isAr
                        ? "مواعيد الدواء والتنبيهات"
                        : "Medication Reminders & Alerts"}
                    </h2>
                    <Badge variant="info">
                      {reminders.length} {isAr ? "مواعيد" : "reminders"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {isAr
                      ? "نظّم مواعيد جرعاتك اليومية واستلم تذكيرًا في الوقت المناسب."
                      : "Organize your daily dosage times and get reminded on schedule."}
                  </p>
                </div>
                <Button
                  type="button"
                  className="gap-1.5 self-start sm:self-auto"
                  onClick={() => {
                    setEditingRemId(null);
                    remInputRef.current?.focus();
                  }}
                >
                  <Plus className="size-4" />
                  <span>{isAr ? "إضافة موعد دواء" : "Add Reminder"}</span>
                </Button>
              </Card>

              {/* Add / Edit Reminder Card */}
              <Card className="gap-4 rounded-xl border border-border bg-card p-6">
                <h3 className="flex items-center gap-2 text-base font-bold text-primary">
                  <Bell className="size-4.5 text-info" />
                  <span>
                    {editingRemId
                      ? isAr
                        ? "تعديل تنبيه موعد الدواء"
                        : "Edit Medication Reminder"
                      : isAr
                        ? "إضافة تنبيه موعد دواء جديد"
                        : "Add New Medication Reminder"}
                  </span>
                </h3>

                <form
                  onSubmit={handleSaveReminder}
                  className="flex flex-col gap-4"
                >
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="rem-med">
                        {isAr ? "اسم الدواء" : "Medicine Name"}{" "}
                        <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        ref={remInputRef}
                        id="rem-med"
                        value={remName}
                        onChange={(e) => setRemName(e.target.value)}
                        placeholder={
                          isAr ? "مثال: فيتامين د3 أو أوميجا 3" : "e.g. Vitamin D3"
                        }
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="rem-time">
                        {isAr ? "وقت التنبيه" : "Reminder Time"}{" "}
                        <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="rem-time"
                        type="time"
                        value={remTime}
                        onChange={(e) => setRemTime(e.target.value)}
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="rem-freq">
                        {isAr ? "التكرار" : "Frequency"}
                      </Label>
                      <Select value={remFreq} onValueChange={setRemFreq}>
                        <SelectTrigger id="rem-freq">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {FREQ_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {isAr ? opt.ar : opt.en}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="rem-dosage">
                      {isAr ? "الجرعة وملاحظات التناول" : "Dosage & Notes"}
                    </Label>
                    <Input
                      id="rem-dosage"
                      value={remDosage}
                      onChange={(e) => setRemDosage(e.target.value)}
                      placeholder={
                        isAr
                          ? "مثال: كبسولة واحدة بعد الغداء"
                          : "e.g. 1 capsule after lunch"
                      }
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <div className="flex flex-wrap items-center gap-5">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id="rem-ch-account"
                          checked={remChannelAccount}
                          onCheckedChange={(v) =>
                            setRemChannelAccount(Boolean(v))
                          }
                        />
                        <Label
                          htmlFor="rem-ch-account"
                          className="cursor-pointer text-xs font-medium"
                        >
                          {isAr ? "إشعار الحساب" : "Account Notification"}
                        </Label>
                      </div>

                      <div className="flex items-center gap-2">
                        <Checkbox
                          id="rem-ch-sms"
                          checked={remChannelSms}
                          onCheckedChange={(v) => setRemChannelSms(Boolean(v))}
                        />
                        <Label
                          htmlFor="rem-ch-sms"
                          className="cursor-pointer text-xs font-medium"
                        >
                          {isAr ? "رسالة SMS" : "SMS Message"}
                        </Label>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {editingRemId ? (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setEditingRemId(null);
                            setRemName("");
                            setRemDosage("");
                          }}
                        >
                          {isAr ? "إلغاء التعديل" : "Cancel"}
                        </Button>
                      ) : null}
                      <Button type="submit" variant="default" className="px-6 font-semibold">
                        {editingRemId
                          ? isAr
                            ? "حفظ التعديلات"
                            : "Save Changes"
                          : isAr
                            ? "حفظ التنبيه"
                            : "Save Reminder"}
                      </Button>
                    </div>
                  </div>
                </form>
              </Card>

              {/* Saved Reminders List with Filter Pills */}
              <Card className="gap-4 rounded-xl border border-border bg-card p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-base font-bold text-primary">
                    {isAr ? "المواعيد المضافة" : "Scheduled Reminders"}
                  </h3>
                  <div className="flex items-center gap-1.5">
                    {(
                      [
                        { id: "all", ar: "الكل", en: "All" },
                        { id: "active", ar: "مفعّل", en: "Active" },
                        { id: "paused", ar: "متوقف مؤقتًا", en: "Paused" },
                      ] as const
                    ).map((pill) => (
                      <Button
                        key={pill.id}
                        type="button"
                        size="xs"
                        variant={remFilter === pill.id ? "default" : "outline"}
                        onClick={() => setRemFilter(pill.id)}
                      >
                        {isAr ? pill.ar : pill.en}
                      </Button>
                    ))}
                  </div>
                </div>

                {filteredReminders.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-border py-8 text-center text-sm text-muted-foreground">
                    {isAr
                      ? "لا توجد مواعيد في هذا التصنيف حاليًا."
                      : "No reminders in this filter."}
                  </p>
                ) : (
                  <div className="flex flex-col gap-3">
                    {filteredReminders.map((rem) => (
                      <div
                        key={rem.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-background p-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex flex-col gap-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-primary">
                              {rem.medicineName[locale]}
                            </span>
                            <Badge variant={rem.enabled ? "success" : "outline"}>
                              {rem.enabled
                                ? isAr
                                  ? "مفعّل"
                                  : "Active"
                                : isAr
                                  ? "متوقف مؤقتًا"
                                  : "Paused"}
                            </Badge>
                            <Badge variant="secondary">
                              {rem.frequency[locale]}
                            </Badge>
                            <span className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-0.5 font-mono text-xs font-semibold text-primary">
                              <Clock className="size-3 text-info" />
                              {rem.time}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {rem.dosage[locale]}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            className="gap-1"
                            onClick={() => toggleReminder(rem.id)}
                          >
                            {rem.enabled ? (
                              <>
                                <Pause className="size-3.5" />
                                <span>{isAr ? "إيقاف مؤقت" : "Pause"}</span>
                              </>
                            ) : (
                              <>
                                <Play className="size-3.5" />
                                <span>{isAr ? "تفعيل" : "Resume"}</span>
                              </>
                            )}
                          </Button>
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            className="gap-1"
                            onClick={() => startEditReminder(rem)}
                          >
                            <Pencil className="size-3.5" />
                            <span>{isAr ? "تعديل" : "Edit"}</span>
                          </Button>
                          <Button
                            type="button"
                            size="xs"
                            variant="ghost"
                            className="gap-1 text-destructive hover:bg-destructive-soft"
                            onClick={() => {
                              deleteReminder(rem.id);
                              toast.info(
                                isAr ? "تم حذف التنبيه" : "Reminder deleted"
                              );
                            }}
                          >
                            <Trash2 className="size-3.5" />
                            <span>{isAr ? "حذف" : "Delete"}</span>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </>
          ) : null}

          {/* Account Security Tab matching Figma 1:24788 (fig_security.png) */}
          {activeTab === "security" ? (
            <>
              <Card className="gap-5 rounded-xl border border-border bg-card p-6">
                <div className="flex flex-col gap-1">
                  <h2 className="text-xl font-bold text-primary">
                    {isAr ? "أمان الحساب" : "Account Security"}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {isAr
                      ? "تغيير كلمة المرور وإدارة جلسة تسجيل الدخول الخاصة بحسابك."
                      : "Change your password and manage your active login session."}
                  </p>
                </div>

                <Separator />

                <form
                  onSubmit={handleUpdatePassword}
                  className="flex max-w-lg flex-col gap-4"
                >
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="sec-cur">
                      {isAr ? "كلمة المرور الحالية" : "Current Password"}{" "}
                      <span className="text-destructive">*</span>
                    </Label>
                    <div className="relative">
                      <Input
                        id="sec-cur"
                        type={showCur ? "text" : "password"}
                        value={curPass}
                        onChange={(e) => setCurPass(e.target.value)}
                        placeholder={
                          isAr ? "أدخل كلمة المرور الحالية" : "Enter current password"
                        }
                        className="pe-10"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        aria-label="Toggle current password"
                        onClick={() => setShowCur((v) => !v)}
                        className="absolute top-1/2 inset-e-2 -translate-y-1/2 text-muted-foreground"
                      >
                        {showCur ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="sec-new">
                      {isAr ? "كلمة المرور الجديدة" : "New Password"}{" "}
                      <span className="text-destructive">*</span>
                    </Label>
                    <div className="relative">
                      <Input
                        id="sec-new"
                        type={showNew ? "text" : "password"}
                        value={newPass}
                        onChange={(e) => setNewPass(e.target.value)}
                        placeholder={
                          isAr ? "أدخل كلمة المرور الجديدة" : "Enter new password"
                        }
                        className="pe-10"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        aria-label="Toggle new password"
                        onClick={() => setShowNew((v) => !v)}
                        className="absolute top-1/2 inset-e-2 -translate-y-1/2 text-muted-foreground"
                      >
                        {showNew ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="sec-conf">
                      {isAr ? "تأكيد كلمة المرور الجديدة" : "Confirm New Password"}{" "}
                      <span className="text-destructive">*</span>
                    </Label>
                    <div className="relative">
                      <Input
                        id="sec-conf"
                        type={showConf ? "text" : "password"}
                        value={confirmPass}
                        onChange={(e) => setConfirmPass(e.target.value)}
                        placeholder={
                          isAr
                            ? "أعد إدخال كلمة المرور الجديدة"
                            : "Re-enter new password"
                        }
                        className="pe-10"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        aria-label="Toggle confirm password"
                        onClick={() => setShowConf((v) => !v)}
                        className="absolute top-1/2 inset-e-2 -translate-y-1/2 text-muted-foreground"
                      >
                        {showConf ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </Button>
                    </div>
                  </div>

                  {/* Password Requirements Box matching fig_security.png */}
                  <div className="rounded-lg border border-border bg-background p-4 text-xs text-muted-foreground">
                    <p className="mb-1.5 font-bold text-primary">
                      {isAr ? "متطلبات كلمة المرور:" : "Password Requirements:"}
                    </p>
                    <ul className="flex flex-col gap-1 ps-4 list-disc">
                      <li>{isAr ? "8 أحرف على الأقل" : "At least 8 characters"}</li>
                      <li>
                        {isAr
                          ? "تحتوي على أحرف وأرقام"
                          : "Contains both letters and numbers"}
                      </li>
                    </ul>
                  </div>

                  {secError ? (
                    <p className="text-xs font-medium text-destructive">
                      {secError}
                    </p>
                  ) : null}

                  <Button type="submit" className="w-fit px-6 font-semibold">
                    {isAr ? "حفظ كلمة المرور" : "Save Password"}
                  </Button>
                </form>
              </Card>

              {/* Separate Sign Out Session Card matching fig_security.png */}
              <Card className="flex-col justify-between gap-4 rounded-xl border border-border bg-card p-6 sm:flex-row sm:items-center">
                <div className="flex flex-col gap-0.5">
                  <h3 className="text-base font-bold text-primary">
                    {isAr ? "تسجيل الخروج" : "Sign Out"}
                  </h3>
                  <p className="text-xs text-muted-foreground sm:text-sm">
                    {isAr
                      ? "إنهاء جلستك الحالية على هذا الجهاز بأمان."
                      : "Safely end your current session on this device."}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setLogoutOpen(true)}
                  className="gap-2 self-start border-destructive/40 text-destructive hover:bg-destructive-soft hover:text-destructive-soft-foreground sm:self-auto"
                >
                  <LogOut className="size-4" />
                  <span>{isAr ? "تسجيل الخروج" : "Sign Out"}</span>
                </Button>
              </Card>
            </>
          ) : null}
        </div>
      </div>

      {/* Add / Edit Address Dialog */}
      <Dialog open={addrModalOpen} onOpenChange={setAddrModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingAddrId
                ? isAr
                  ? "تعديل العنوان"
                  : "Edit Address"
                : isAr
                  ? "إضافة عنوان جديد"
                  : "Add New Address"}
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3 py-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="addr-label">{isAr ? "اسم العنوان" : "Label"}</Label>
              <Input
                id="addr-label"
                value={addrLabel}
                onChange={(e) => setAddrLabel(e.target.value)}
                placeholder={isAr ? "مثال: المنزل / العمل" : "e.g. Home / Work"}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="addr-dist">
                {isAr ? "الحي داخل السويس" : "District in Suez"}
              </Label>
              <Select value={addrDistrict} onValueChange={setAddrDistrict}>
                <SelectTrigger id="addr-dist" className="w-full">
                  <SelectValue placeholder={isAr ? "اختر الحي..." : "Select district..."} />
                </SelectTrigger>
                <SelectContent>
                  {SEED_SUEZ_DISTRICTS.map((d) => (
                    <SelectItem key={d.en} value={d.ar}>
                      {d[locale]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2 flex flex-col gap-1.5">
                <Label htmlFor="addr-st">{isAr ? "اسم الشارع" : "Street"}</Label>
                <Input
                  id="addr-st"
                  value={addrStreet}
                  onChange={(e) => setAddrStreet(e.target.value)}
                  placeholder={isAr ? "شارع الجيش" : "El-Geish St"}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="addr-bldg">{isAr ? "العقار" : "Bldg"}</Label>
                <Input
                  id="addr-bldg"
                  value={addrBuilding}
                  onChange={(e) => setAddrBuilding(e.target.value)}
                  placeholder="14"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="addr-floor">{isAr ? "الدور (اختياري)" : "Floor (optional)"}</Label>
                <Input
                  id="addr-floor"
                  value={addrFloor}
                  onChange={(e) => setAddrFloor(e.target.value)}
                  placeholder="3"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="addr-apt">{isAr ? "الشقة (اختياري)" : "Apt (optional)"}</Label>
                <Input
                  id="addr-apt"
                  value={addrApartment}
                  onChange={(e) => setAddrApartment(e.target.value)}
                  placeholder="6"
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="addr-ph">{isAr ? "رقم التواصل" : "Phone"}</Label>
              <Input
                id="addr-ph"
                dir="ltr"
                value={addrPhone}
                onChange={(e) => setAddrPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
              />
            </div>
            <div className="flex items-center gap-2 pt-1">
              <Checkbox
                id="addr-default"
                checked={addrIsDefault}
                onCheckedChange={(v) => setAddrIsDefault(Boolean(v))}
              />
              <Label
                htmlFor="addr-default"
                className="cursor-pointer text-xs font-normal"
              >
                {isAr ? "تعيين كعنوان افتراضي" : "Set as default address"}
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddrModalOpen(false)}>
              {isAr ? "إلغاء" : "Cancel"}
            </Button>
            <Button onClick={handleSaveAddress}>
              {editingAddrId
                ? isAr
                  ? "حفظ التعديلات"
                  : "Save Changes"
                : isAr
                  ? "حفظ العنوان"
                  : "Save Address"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Logout Dialog */}
      <Dialog open={logoutOpen} onOpenChange={setLogoutOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>
              {isAr ? "تأكيد تسجيل الخروج" : "Confirm Sign Out"}
            </DialogTitle>
            <DialogDescription>
              {isAr
                ? "هل أنت متأكد من رغبتك في تسجيل الخروج من حسابك؟"
                : "Are you sure you want to sign out of your account?"}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLogoutOpen(false)}>
              {isAr ? "إلغاء" : "Cancel"}
            </Button>
            <Button
              variant="destructive"
              onClick={async () => {
                setLogoutOpen(false);
                await signOut({ redirect: false });
                toast.success(
                  isAr ? "تم تسجيل الخروج بنجاح" : "Signed out successfully"
                );
                router.replace("/auth/sign-in");
                router.refresh();
              }}
            >
              {isAr ? "تسجيل الخروج" : "Sign Out"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
