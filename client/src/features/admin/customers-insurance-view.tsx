"use client";

import * as React from "react";
import {
  CheckCircle2,
  Download,
  FileWarning,
  Link2,
  Search,
  Shield,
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
import type { AdminInsuranceStatus } from "@/types/admin";
import type { Locale } from "@/types/domain";

type CustomersSubTab = "overview" | "directory" | "guests" | "insurance";

export function AdminCustomersInsuranceView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const {
    customers,
    insuranceClaims,
    addCustomer,
    linkGuestCustomer,
    updateInsuranceStatus,
  } = useAdmin();

  const [activeTab, setActiveTab] = React.useState<CustomersSubTab>("overview");
  const [search, setSearch] = React.useState("");
  const [addOpen, setAddOpen] = React.useState(false);
  const [cName, setCName] = React.useState("");
  const [cPhone, setCPhone] = React.useState("");
  const [cEmail, setCEmail] = React.useState("");
  const [cDistrict, setCDistrict] = React.useState("حي فيصل — السويس");

  const filteredCustomers = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (activeTab === "guests" && c.type !== "guest") return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.email.toLowerCase().includes(q)
      );
    });
  }, [customers, search, activeTab]);

  const claimBadge = (s: AdminInsuranceStatus) => {
    if (s === "approved")
      return <Badge variant="success">{isAr ? "تمت الموافقة" : "Approved"}</Badge>;
    if (s === "rejected")
      return <Badge variant="destructive">{isAr ? "تم الرفض" : "Rejected"}</Badge>;
    if (s === "needs_info")
      return <Badge variant="warning">{isAr ? "بانتظار استكمال البيانات" : "Needs Info"}</Badge>;
    return <Badge variant="info">{isAr ? "بانتظار المراجعة" : "Pending Review"}</Badge>;
  };

  return (
    <div className="mx-auto flex max-w-350 flex-col gap-5">
      {/* Header matching dash_customers.png */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>{isAr ? "الرئيسية" : "Home"}</span>
            <span>›</span>
            <span className="font-semibold text-primary">
              {isAr ? "التأمين والعملاء" : "Customers & Insurance"}
            </span>
          </div>
          <h1 className="text-2xl leading-8 font-bold text-primary">
            {isAr ? "إدارة العملاء والتأمين الطبي" : "Customers & Insurance Management"}
          </h1>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {isAr
              ? "نظرة شاملة على حسابات العملاء المسجلين، سجلات الطلبات للزوار (Guest)، وطلبات التأمين الطبي قيد المراجعة اليدوية."
              : "Overview of registered customers, guest records, and manual insurance claims."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => toast.success(isAr ? "تم تصدير بيانات العملاء" : "Customers exported")}
          >
            <Download className="size-4" />
            <span>{isAr ? "تصدير بيانات العملاء" : "Export"}</span>
          </Button>
          <Button
            type="button"
            variant="default"
            size="sm"
            className="gap-1.5 font-semibold"
            onClick={() => setAddOpen(true)}
          >
            <UserPlus className="size-4" />
            <span>{isAr ? "إضافة عميل" : "Add Customer"}</span>
          </Button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        {(
          [
            { id: "overview", ar: "نظرة عامة", en: "Overview" },
            { id: "directory", ar: "دليل العملاء", en: "Customers Directory" },
            { id: "guests", ar: "العملاء الزوار", en: "Guest Customers" },
            { id: "insurance", ar: "طلبات التأمين", en: "Insurance Claims", badge: 9 },
          ] as const
        ).map((tab) => (
          <Button
            key={tab.id}
            type="button"
            size="sm"
            variant={activeTab === tab.id ? "default" : "outline"}
            onClick={() => setActiveTab(tab.id)}
            className="gap-1.5"
          >
            <span>{isAr ? tab.ar : tab.en}</span>
            {"badge" in tab ? (
              <Badge variant="accent" className="h-4.5 px-1.5 font-mono text-[10px]">
                {tab.badge}
              </Badge>
            ) : null}
          </Button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === "overview" ? (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              { label: isAr ? "إجمالي العملاء المسجلين" : "Registered Customers", val: "3,842", sub: isAr ? "حسابات مسجلة بالموقع (لا تشمل الزوار)" : "Excludes guest orders", cls: "bg-card text-primary" },
              { label: isAr ? "العملاء النشطون" : "Active Customers", val: "3,190", sub: isAr ? "83.0% من إجمالي المسجلين" : "83% of registered", cls: "bg-card text-success" },
              { label: isAr ? "العملاء الجدد خلال الفترة" : "New Customers", val: "214", sub: isAr ? "+14% مقارنة بالشهر الماضي" : "+14% vs last month", cls: "bg-card text-primary" },
              { label: isAr ? "عملاء لديهم طلبات سابقة" : "Ordering Customers", val: "2,615", sub: isAr ? "طلبات موقع إلكتروني مكتملة أو نشطة" : "Completed or active", cls: "bg-card text-primary" },
              { label: isAr ? "عملاء لديهم طلبات تأمين" : "Insurance Customers", val: "418", sub: isAr ? "مراجعة يدوية عبر خدمة العملاء" : "Manual CS review", cls: "bg-card text-info" },
              { label: isAr ? "طلبات التأمين بانتظار المراجعة" : "Pending Claims", val: "9", sub: isAr ? "يتطلب بدء المراجعة اليدوية" : "Requires review", cls: "bg-card text-warning" },
              { label: isAr ? "طلبات التأمين تحتاج استكمال بيانات" : "Needs Info", val: "5", sub: isAr ? "مستندات ناقصة أو غير واضحة" : "Missing docs", cls: "bg-card text-destructive" },
              { label: isAr ? "سجلات طلبات الزوار (Guest)" : "Guest Records", val: "764", sub: isAr ? "منفصلة تمامًا عن الحسابات المسجلة" : "Separate from accounts", cls: "border-info-border bg-info-soft text-primary" },
            ].map((k) => (
              <Card key={k.label} className={`gap-1 rounded-xl border p-4 ${k.cls}`}>
                <span className="text-xs font-medium text-muted-foreground">{k.label}</span>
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
                    {isAr ? "آخر 30 يومًا" : "Last 30 days"}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-3 rounded-xl border border-border bg-background p-4">
                    <p className="text-xs font-bold text-primary">
                      {isAr ? "توزيع طلبات الموقع حسب نوع العميل" : "Orders by Customer Type"}
                    </p>
                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between text-xs">
                        <span>{isAr ? "عملاء مسجلون (Registered)" : "Registered"}</span>
                        <span className="font-mono font-bold text-primary">74.0% (1,056)</span>
                      </div>
                      <Progress value={74} className="h-2" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between text-xs">
                        <span>{isAr ? "عملاء زوار (Guest Checkout)" : "Guest Checkout"}</span>
                        <span className="font-mono font-bold text-info">26.0% (372)</span>
                      </div>
                      <Progress value={26} className="h-2" />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 rounded-xl border border-border bg-background p-4 text-xs">
                    <p className="font-bold text-primary">
                      {isAr ? "توزيع العملاء حسب نشاط الطلبات" : "Customer Order Activity"}
                    </p>
                    {[
                      [isAr ? "طلب واحد خلال الفترة" : "1 order", "1,120"],
                      [isAr ? "2 – 4 طلبات متكررة" : "2–4 orders", "980"],
                      [isAr ? "5 طلبات فأكثر" : "5+ orders", "515"],
                      [isAr ? "مسجلون بدون طلبات بعد" : "No orders yet", "1,227"],
                    ].map(([lbl, val]) => (
                      <div key={lbl} className="flex justify-between border-b border-border/60 py-1 last:border-0">
                        <span className="text-muted-foreground">{lbl}</span>
                        <span className="font-mono font-bold text-primary">{val}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              <Card className="gap-3 rounded-xl border border-border bg-card p-5">
                <h2 className="text-sm font-bold text-primary">
                  {isAr ? "اتجاه تسجيل العملاء وطلبات التأمين (أسبوعيًا)" : "Weekly Registrations & Claims"}
                </h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { w: isAr ? "الأسبوع 1" : "Week 1", reg: 48, ins: 22 },
                    { w: isAr ? "الأسبوع 2" : "Week 2", reg: 53, ins: 29 },
                    { w: isAr ? "الأسبوع 3" : "Week 3", reg: 51, ins: 24 },
                    { w: isAr ? "الأسبوع 4" : "Week 4", reg: 62, ins: 31 },
                  ].map((item) => (
                    <div key={item.w} className="rounded-xl border border-border bg-background p-3 text-center">
                      <span className="text-[11px] text-muted-foreground">{item.w}</span>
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

            {/* Operational Alerts Sidebar */}
            <Card className="gap-3 rounded-xl border border-border bg-card p-5 lg:col-span-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-primary">
                  {isAr ? "التنبيهات التشغيلية" : "Operational Alerts"}
                </h2>
                <Badge variant="warning">6 {isAr ? "تنبيهات" : "alerts"}</Badge>
              </div>
              <div className="flex flex-col gap-2.5">
                {[
                  { title: isAr ? "طلبات تأمين جديدة بانتظار المراجعة" : "New insurance claims pending", count: 9, variant: "warning" as const, tab: "insurance" as const },
                  { title: isAr ? "طلبات تأمين بانتظار استكمال البيانات" : "Claims missing documents", count: 5, variant: "destructive" as const, tab: "insurance" as const },
                  { title: isAr ? "سجلات عملاء زوار قابلة للربط" : "Guest records eligible for linking", count: 3, variant: "info" as const, tab: "guests" as const },
                  { title: isAr ? "مهام متابعة عملاء مفتوحة" : "Open follow-up tasks", count: 7, variant: "secondary" as const, tab: "directory" as const },
                ].map((a) => (
                  <Button
                    key={a.title}
                    type="button"
                    variant="outline"
                    onClick={() => setActiveTab(a.tab)}
                    className="h-auto justify-between rounded-xl px-3.5 py-3 text-start text-xs font-semibold"
                  >
                    <span className="leading-4">{a.title}</span>
                    <Badge variant={a.variant} className="font-mono">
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
          <Card className="rounded-xl border border-border bg-card p-4">
            <div className="relative max-w-md">
              <Search className="pointer-events-none absolute top-1/2 inset-s-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={isAr ? "ابحث باسم العميل أو رقم الجوال..." : "Search customer name or phone..."}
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
                    <TableHead>{isAr ? "الطلبات / الإجمالي" : "Orders / Spent"}</TableHead>
                    <TableHead>{isAr ? "التأمين" : "Insurance"}</TableHead>
                    <TableHead>{isAr ? "إجراء" : "Action"}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCustomers.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="font-bold text-primary">{c.name}</TableCell>
                      <TableCell className="font-mono text-xs">{c.phone}</TableCell>
                      <TableCell className="text-xs">{c.district}</TableCell>
                      <TableCell>
                        <Badge variant={c.type === "registered" ? "success" : "info"}>
                          {c.type === "registered" ? (isAr ? "مسجل" : "Registered") : isAr ? "زائر" : "Guest"}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs font-bold">
                        {c.ordersCount} ({c.totalSpent.toLocaleString()} EGP)
                      </TableCell>
                      <TableCell className="text-xs">
                        {c.insuranceProvider ?? "—"}
                      </TableCell>
                      <TableCell>
                        {c.type === "guest" ? (
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            className="gap-1"
                            onClick={() => {
                              linkGuestCustomer(c.id);
                              toast.success(isAr ? "تم ربط الزائر بحساب مسجل" : "Guest linked to account");
                            }}
                          >
                            <Link2 className="size-3.5" />
                            <span>{isAr ? "ربط بحساب" : "Link Account"}</span>
                          </Button>
                        ) : (
                          <Badge variant="outline">
                            <Users className="size-3" />
                            <span>{isAr ? "ملف نشط" : "Active"}</span>
                          </Badge>
                        )}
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
        <Card className="overflow-hidden rounded-xl border border-border bg-card p-0">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div className="flex items-center gap-2">
              <Shield className="size-5 text-info" />
              <h2 className="text-base font-bold text-primary">
                {isAr ? "مساحة مراجعة طلبات التأمين الطبي" : "Insurance Claims Review Workspace"}
              </h2>
            </div>
            <Badge variant="info">
              {insuranceClaims.length} {isAr ? "طلبات" : "claims"}
            </Badge>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isAr ? "المرجع" : "Ref"}</TableHead>
                  <TableHead>{isAr ? "العميل" : "Customer"}</TableHead>
                  <TableHead>{isAr ? "جهة التأمين / البطاقة" : "Provider / Card"}</TableHead>
                  <TableHead>{isAr ? "الطلب المرتبط" : "Linked Order"}</TableHead>
                  <TableHead>{isAr ? "المستندات" : "Docs"}</TableHead>
                  <TableHead>{isAr ? "الحالة" : "Status"}</TableHead>
                  <TableHead>{isAr ? "قرار المراجعة" : "Decision"}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {insuranceClaims.map((cl) => (
                  <TableRow key={cl.id}>
                    <TableCell className="font-mono text-xs font-bold text-primary">
                      {cl.reference}
                    </TableCell>
                    <TableCell>
                      <p className="text-xs font-bold">{cl.customerName}</p>
                      <p className="font-mono text-[11px] text-muted-foreground">{cl.customerPhone}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-xs font-semibold text-primary">{cl.provider}</p>
                      <p className="font-mono text-[11px] text-muted-foreground">{cl.cardNumber}</p>
                    </TableCell>
                    <TableCell className="font-mono text-xs font-semibold text-info">
                      #{cl.linkedOrderNumber}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{cl.documentsCount} {isAr ? "ملفات" : "files"}</Badge>
                    </TableCell>
                    <TableCell>{claimBadge(cl.status)}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-1">
                        <Button
                          type="button"
                          size="xs"
                          variant="success"
                          onClick={() => {
                            updateInsuranceStatus(cl.id, "approved");
                            toast.success(isAr ? "تمت الموافقة على طلب التأمين" : "Claim approved");
                          }}
                        >
                          <CheckCircle2 className="size-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          onClick={() => {
                            updateInsuranceStatus(cl.id, "needs_info");
                            toast.info(isAr ? "تم إرسال طلب استكمال مستندات" : "Requested more info");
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
                            updateInsuranceStatus(cl.id, "rejected");
                            toast.error(isAr ? "تم رفض طلب التأمين" : "Claim rejected");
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
      ) : null}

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
              <Input dir="ltr" value={cPhone} onChange={(e) => setCPhone(e.target.value)} placeholder="010XXXXXXXX" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "البريد الإلكتروني" : "Email"}</Label>
              <Input dir="ltr" value={cEmail} onChange={(e) => setCEmail(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>{isAr ? "الحي داخل السويس" : "Suez District"}</Label>
              <Input value={cDistrict} onChange={(e) => setCDistrict(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)}>
              {isAr ? "إلغاء" : "Cancel"}
            </Button>
            <Button
              onClick={() => {
                if (!cName.trim() || !cPhone.trim()) return;
                addCustomer({
                  name: cName.trim(),
                  phone: cPhone.trim(),
                  email: cEmail.trim() || "—",
                  district: cDistrict,
                  type: "registered",
                  hasInsurance: false,
                  status: "active",
                });
                setAddOpen(false);
                setCName("");
                setCPhone("");
                setCEmail("");
                toast.success(isAr ? "تمت إضافة العميل بنجاح" : "Customer added");
              }}
            >
              {isAr ? "حفظ العميل" : "Save Customer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
