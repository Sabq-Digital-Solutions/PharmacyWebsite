"use client";

import * as React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Bell,
  CheckCheck,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  FileText,
  Headset,
  HelpCircle,
  Info,
  MapPin,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Store,
  Tag,
  Truck,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { EmptyStateCard } from "@/components/shared/empty-state-card";
import { useStorefront } from "@/components/shared/storefront-context";
import { SEED_FAQS } from "@/data/seed";
import { z } from "zod";
import { contactUsSchema } from "@/lib/validators";
import type { Locale } from "@/types/domain";

const BRANCH_CARDS = [
  {
    id: "br-suez",
    name: { ar: "فرع حي السويس", en: "Suez District Branch" },
    governorate: { ar: "محافظة السويس", en: "Suez Governorate" },
    description: {
      ar: "يخدم منطقة حي السويس والمناطق المحيطة بها لطلبات التوصيل السريع ومراجعة الروشتات.",
      en: "Serving Suez district and surrounding neighborhoods for express delivery and prescription review.",
    },
    tags: [
      { ar: "صرف الروشتات", en: "Prescriptions" },
      { ar: "مراجعة التأمين", en: "Insurance Review" },
    ],
  },
  {
    id: "br-faisal",
    name: { ar: "فرع حي فيصل", en: "Faisal District Branch" },
    governorate: { ar: "محافظة السويس", en: "Suez Governorate" },
    description: {
      ar: "يخدم منطقة حي فيصل والتجمعات السكنية المجاورة داخل مدينة السويس.",
      en: "Serving Faisal district and nearby residential communities inside Suez City.",
    },
    tags: [
      { ar: "صرف الروشتات", en: "Prescriptions" },
      { ar: "العناية اليومية", en: "Daily Care" },
    ],
  },
  {
    id: "br-arbaeen",
    name: { ar: "فرع حي الأربعين", en: "El-Arbaeen Branch" },
    governorate: { ar: "محافظة السويس", en: "Suez Governorate" },
    description: {
      ar: "يخدم منطقة حي الأربعين والشوارع الرئيسية المجاورة داخل مدينة السويس.",
      en: "Serving El-Arbaeen district and surrounding main streets inside Suez City.",
    },
    tags: [
      { ar: "صرف الروشتات", en: "Prescriptions" },
      { ar: "مراجعة التأمين", en: "Insurance Review" },
    ],
  },
];

/* -------------------------------------------------------------------------- */
/*                                 BRANCHES                                   */
/* -------------------------------------------------------------------------- */
export function BranchesView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const [query, setQuery] = React.useState("");

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return BRANCH_CARDS;
    return BRANCH_CARDS.filter(
      (b) =>
        b.name.ar.toLowerCase().includes(q) ||
        b.name.en.toLowerCase().includes(q) ||
        b.description.ar.toLowerCase().includes(q) ||
        b.description.en.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-8">
      <PageBreadcrumb
        items={[
          { label: isAr ? "الرئيسية" : "Home", href: "/" },
          { label: isAr ? "فروعنا في السويس" : "Our Branches in Suez" },
        ]}
      />

      {/* Top Header Card matching Figma 1:26269 */}
      <Card className="mb-6 gap-5 rounded-xl border border-border bg-card p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-2xl leading-8 font-bold text-primary lg:text-[32px] lg:leading-10">
              {isAr ? "فروع صيدليات آل عمران — السويس" : "Al-Omran Pharmacies — Suez Branches"}
            </h1>
            <p className="text-sm leading-5.5 text-muted-foreground">
              {isAr
                ? "نخدم عملاءنا داخل مدينة السويس. ابحث باسم الحي أو المنطقة للتعرف على أقرب فرع."
                : "Serving customers across Suez City. Search by district to find your nearest branch."}
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute top-1/2 inset-e-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isAr
                  ? "ابحث بالحي (مثل: السويس، فيصل، الأربعين)..."
                  : "Search district (Suez, Faisal, El-Arbaeen)..."
              }
              className="h-10 pe-10"
            />
          </div>
        </div>

        <Alert variant="info" className="items-center">
          <Info className="size-4" />
          <AlertDescription className="text-xs leading-5 sm:text-sm">
            {isAr ? (
              <>
                للتأكد من مواعيد العمل الحالية أو تفاصيل التواصل المباشر مع الفرع، يرجى التواصل عبر صفحة{" "}
                <Link href="/contact" className="font-semibold text-primary underline underline-offset-4">
                  تواصل معنا
                </Link>
                .
              </>
            ) : (
              <>
                To verify current working hours or direct branch contact details, please reach out via our{" "}
                <Link href="/contact" className="font-semibold text-primary underline underline-offset-4">
                  Contact Us
                </Link>{" "}
                page.
              </>
            )}
          </AlertDescription>
        </Alert>
      </Card>

      {filtered.length === 0 ? (
        <EmptyStateCard
          icon={<MapPin className="size-7" />}
          title={isAr ? "لا توجد فروع مطابقة" : "No matching branches"}
          description={
            isAr
              ? "جرّب البحث باسم حي آخر داخل مدينة السويس."
              : "Try searching another Suez district."
          }
          actionLabel={isAr ? "عرض كل الفروع" : "Show All Branches"}
          onAction={() => setQuery("")}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {filtered.map((branch) => (
            <Card
              key={branch.id}
              className="justify-between gap-4 rounded-xl border border-border bg-card p-6"
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                      <Store className="size-5" />
                    </span>
                    <div className="flex flex-col">
                      <h2 className="text-base leading-6 font-bold text-primary">
                        {branch.name[locale]}
                      </h2>
                      <span className="text-xs text-muted-foreground">
                        {branch.governorate[locale]}
                      </span>
                    </div>
                  </div>
                  <Badge variant="success" className="shrink-0">
                    {isAr ? "نطاق التوصيل" : "Delivery Zone"}
                  </Badge>
                </div>

                <p className="text-sm leading-6 text-muted-foreground">
                  {branch.description[locale]}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {branch.tags.map((tag) => (
                  <Badge key={tag.en} variant="secondary" className="rounded-md font-medium">
                    {tag[locale]}
                  </Badge>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               NOTIFICATIONS                                */
/* -------------------------------------------------------------------------- */
export function NotificationsView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const { notifications, markNotificationRead, markAllNotificationsRead } =
    useStorefront();
  const [filter, setFilter] = React.useState<"all" | "order" | "rx_ins" | "unread">("all");

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered = React.useMemo(() => {
    return notifications.filter((n) => {
      if (filter === "order") return n.type === "order";
      if (filter === "rx_ins") return n.type === "prescription" || n.type === "insurance";
      if (filter === "unread") return !n.read;
      return true;
    });
  }, [filter, notifications]);

  const iconForType = (type: string) => {
    if (type === "order") {
      return (
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
          <Truck className="size-5" />
        </span>
      );
    }
    if (type === "prescription") {
      return (
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-success-soft text-success">
          <FileText className="size-5" />
        </span>
      );
    }
    if (type === "insurance") {
      return (
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-warning-soft text-warning">
          <ShieldAlert className="size-5" />
        </span>
      );
    }
    return (
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
        <Tag className="size-5" />
      </span>
    );
  };

  const linkLabelForType = (type: string) => {
    if (type === "order") return isAr ? "متابعة الطلب" : "Track Order";
    if (type === "prescription") return isAr ? "عرض تفاصيل الطلب" : "View Order Details";
    if (type === "insurance") return isAr ? "استكمال المستندات" : "Complete Documents";
    return isAr ? "تصفح العروض" : "Browse Offers";
  };

  return (
    <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-8">
      <PageBreadcrumb
        items={[
          { label: isAr ? "الرئيسية" : "Home", href: "/" },
          { label: isAr ? "الإشعارات" : "Notifications" },
        ]}
      />

      {/* Top Header Card matching Figma 1:26689 */}
      <Card className="mb-5 flex-col justify-between gap-4 rounded-xl border border-border bg-card p-6 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl leading-8 font-bold text-primary lg:text-[32px] lg:leading-10">
            {isAr ? "الإشعارات والتنبيهات" : "Notifications & Alerts"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isAr
              ? "تابع تحديثات طلباتك ومراجعة الروشتات وطلبات التأمين الطبي."
              : "Follow updates on your orders, prescriptions, and medical insurance requests."}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={unreadCount === 0}
          onClick={markAllNotificationsRead}
          className="gap-1.5 self-start sm:self-auto"
        >
          <CheckCheck className="size-4" />
          <span>{isAr ? "تحديد الكل كمقروء" : "Mark All as Read"}</span>
        </Button>
      </Card>

      {/* Filter Pills */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {[
          { id: "all" as const, ar: `الكل (${notifications.length})`, en: `All (${notifications.length})` },
          { id: "order" as const, ar: "الطلبات", en: "Orders" },
          { id: "rx_ins" as const, ar: "الروشتات والتأمين", en: "Rx & Insurance" },
          { id: "unread" as const, ar: `غير مقروءة (${unreadCount})`, en: `Unread (${unreadCount})` },
        ].map((pill) => (
          <Button
            key={pill.id}
            type="button"
            size="sm"
            variant={filter === pill.id ? "default" : "outline"}
            onClick={() => setFilter(pill.id)}
            className="h-9 rounded-full px-4 text-xs font-semibold"
          >
            {isAr ? pill.ar : pill.en}
          </Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyStateCard
          icon={<Bell className="size-7" />}
          title={isAr ? "لا توجد إشعارات مطابقة" : "No notifications found"}
          description={
            isAr
              ? "سنخطرك فور وجود تحديث على طلباتك أو عروض جديدة."
              : "We will notify you as soon as there are updates."
          }
          actionLabel={filter !== "all" ? (isAr ? "عرض الكل" : "Show All") : undefined}
          onAction={filter !== "all" ? () => setFilter("all") : undefined}
        />
      ) : (
        <div className="flex flex-col gap-3.5">
          {filtered.map((notif) => (
            <Card
              key={notif.id}
              onClick={() => markNotificationRead(notif.id)}
              className={`cursor-pointer flex-row items-start justify-between gap-4 rounded-xl border p-5 transition-colors ${
                notif.read
                  ? "border-border bg-card"
                  : "border-info-border bg-card ring-1 ring-info-border/50"
              }`}
            >
              <div className="flex items-start gap-4">
                {iconForType(notif.type)}
                <div className="flex flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-primary sm:text-base">
                      {notif.title[locale]}
                    </h2>
                    {!notif.read ? (
                      <Badge variant="info" className="px-2 py-0.5 text-[11px]">
                        {isAr ? "جديد" : "New"}
                      </Badge>
                    ) : null}
                  </div>
                  <p className="text-xs leading-5 text-muted-foreground sm:text-sm">
                    {notif.body[locale]}
                  </p>
                  {notif.href ? (
                    <Link
                      href={notif.href}
                      onClick={(e) => e.stopPropagation()}
                      className="mt-0.5 w-fit text-xs font-semibold text-info hover:underline"
                    >
                      {linkLabelForType(notif.type)}
                    </Link>
                  ) : null}
                </div>
              </div>
              <span className="shrink-0 text-xs text-subtle-foreground">
                {notif.createdAt}
              </span>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                CONTACT US                                  */
/* -------------------------------------------------------------------------- */
const contactFormSchema = contactUsSchema.extend({
  subject: z.string().min(1, "required"),
});

type ContactFormValues = z.infer<typeof contactFormSchema>;

export function ContactView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const tv = useTranslations("validation");
  const [sent, setSent] = React.useState(false);

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: { fullName: "", email: "", phone: "", subject: "", message: "" },
  });

  const onSubmit = () => {
    setSent(true);
    toast.success(isAr ? "تم إرسال رسالتك بنجاح" : "Message sent successfully");
  };

  return (
    <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-8">
      <PageBreadcrumb
        items={[
          { label: isAr ? "الرئيسية" : "Home", href: "/" },
          { label: isAr ? "تواصل معنا" : "Contact Us" },
        ]}
      />

      {sent ? (
        <Card className="mx-auto max-w-xl items-center gap-4 rounded-xl border border-border bg-card p-10 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-success-soft text-success">
            <CheckCircle2 className="size-8" />
          </span>
          <h1 className="text-2xl font-bold text-primary">
            {isAr ? "تم استلام رسالتك بنجاح!" : "Message Received!"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isAr
              ? "يتابع فريقنا جميع الرسائل للرد على استفسارات الأدوية والطلبات في أسرع وقت."
              : "Our support team and pharmacists will reply to your inquiry shortly."}
          </p>
          <Button
            variant="outline"
            onClick={() => {
              setSent(false);
              form.reset();
            }}
          >
            {isAr ? "إرسال رسالة أخرى" : "Send Another Message"}
          </Button>
        </Card>
      ) : (
        /* Exact 8 + 4 Grid matching Figma 1:27098 */
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Form Card (8 columns start side) */}
          <Card className="gap-6 rounded-xl border border-border bg-card p-6 sm:p-8 lg:col-span-8">
            <div className="flex flex-col gap-1.5">
              <h1 className="text-2xl leading-8 font-bold text-primary lg:text-[32px] lg:leading-10">
                {isAr ? "تواصل مع صيدليات آل عمران" : "Contact Al-Omran Pharmacies"}
              </h1>
              <p className="text-sm leading-5.5 text-muted-foreground">
                {isAr
                  ? "يسعدنا استقبال استفساراتكم وملاحظاتكم حول الطلبات أو خدمات الروشتات والتأمين داخل السويس."
                  : "We welcome your questions and feedback about orders, prescriptions, and insurance inside Suez."}
              </p>
            </div>

            <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
              <FieldGroup>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field data-invalid={Boolean(form.formState.errors.fullName)}>
                    <FieldLabel htmlFor="cnt-name">
                      {isAr ? "الاسم بالكامل" : "Full Name"}{" "}
                      <span className="text-destructive">*</span>
                    </FieldLabel>
                    <Input
                      id="cnt-name"
                      placeholder={isAr ? "أدخل اسمك" : "Enter your name"}
                      aria-invalid={Boolean(form.formState.errors.fullName)}
                      {...form.register("fullName")}
                    />
                    {form.formState.errors.fullName?.message ? (
                      <FieldError>
                        {tv(form.formState.errors.fullName.message as "minLength")}
                      </FieldError>
                    ) : null}
                  </Field>

                  <Field data-invalid={Boolean(form.formState.errors.phone)}>
                    <FieldLabel htmlFor="cnt-phone">
                      {isAr ? "رقم الموبايل" : "Mobile Number"}{" "}
                      <span className="text-destructive">*</span>
                    </FieldLabel>
                    <Input
                      id="cnt-phone"
                      dir="ltr"
                      placeholder="01XXXXXXXXX"
                      aria-invalid={Boolean(form.formState.errors.phone)}
                      {...form.register("phone")}
                    />
                    {form.formState.errors.phone?.message ? (
                      <FieldError>
                        {tv(form.formState.errors.phone.message as "invalidPhone")}
                      </FieldError>
                    ) : null}
                  </Field>
                </div>

                <Field data-invalid={Boolean(form.formState.errors.email)}>
                  <FieldLabel htmlFor="cnt-email">
                    {isAr ? "البريد الإلكتروني" : "Email"}{" "}
                    <span className="text-destructive">*</span>
                  </FieldLabel>
                  <Input
                    id="cnt-email"
                    type="email"
                    dir="ltr"
                    placeholder="name@domain.com"
                    aria-invalid={Boolean(form.formState.errors.email)}
                    {...form.register("email")}
                  />
                  {form.formState.errors.email?.message ? (
                    <FieldError>
                      {tv(form.formState.errors.email.message as "invalidEmail")}
                    </FieldError>
                  ) : null}
                </Field>

                <Field data-invalid={Boolean(form.formState.errors.subject)}>
                  <FieldLabel htmlFor="cnt-subj">
                    {isAr ? "موضوع الرسالة" : "Subject"}{" "}
                    <span className="text-destructive">*</span>
                  </FieldLabel>
                  <Controller
                    control={form.control}
                    name="subject"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger
                          id="cnt-subj"
                          aria-invalid={Boolean(form.formState.errors.subject)}
                        >
                          <SelectValue
                            placeholder={isAr ? "اختر الموضوع..." : "Select subject..."}
                          />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="order">
                            {isAr ? "استفسار عن طلب" : "Order Inquiry"}
                          </SelectItem>
                          <SelectItem value="prescription">
                            {isAr ? "استفسار عن روشتة" : "Prescription Inquiry"}
                          </SelectItem>
                          <SelectItem value="insurance">
                            {isAr ? "التأمين الطبي" : "Medical Insurance"}
                          </SelectItem>
                          <SelectItem value="pharmacist">
                            {isAr ? "استشارة صيدلي" : "Pharmacist Consultation"}
                          </SelectItem>
                          <SelectItem value="other">
                            {isAr ? "موضوع آخر" : "Other"}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {form.formState.errors.subject?.message ? (
                    <FieldError>
                      {tv(form.formState.errors.subject.message as "required")}
                    </FieldError>
                  ) : null}
                </Field>

                <Field data-invalid={Boolean(form.formState.errors.message)}>
                  <FieldLabel htmlFor="cnt-msg">
                    {isAr ? "نص الرسالة" : "Message"}{" "}
                    <span className="text-destructive">*</span>
                  </FieldLabel>
                  <Textarea
                    id="cnt-msg"
                    className="min-h-32"
                    placeholder={
                      isAr
                        ? "اكتب تفاصيل رسالتك هنا..."
                        : "Write your message details here..."
                    }
                    aria-invalid={Boolean(form.formState.errors.message)}
                    {...form.register("message")}
                  />
                  {form.formState.errors.message?.message ? (
                    <FieldError>
                      {tv(form.formState.errors.message.message as "minLength")}
                    </FieldError>
                  ) : null}
                </Field>

                <div className="flex justify-end pt-1">
                  <Button type="submit" variant="default" size="lg" className="gap-2 px-7 font-bold">
                    <span>{isAr ? "إرسال الرسالة" : "Send Message"}</span>
                    <Send className="size-4 rtl:rotate-180" />
                  </Button>
                </div>
              </FieldGroup>
            </form>
          </Card>

          {/* Service Info Side Card (4 columns end side) */}
          <Card className="gap-5 rounded-xl border border-border bg-card p-6 lg:col-span-4">
            <h2 className="text-lg font-bold text-primary">
              {isAr ? "معلومات الخدمة" : "Service Information"}
            </h2>

            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-5 shrink-0 text-info" />
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-bold text-foreground">
                    {isAr ? "نطاق التوصيل" : "Delivery Coverage"}
                  </span>
                  <span className="text-xs leading-5 text-muted-foreground">
                    {isAr
                      ? "مدينة السويس بالكامل — جمهورية مصر العربية"
                      : "All of Suez City — Egypt"}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Headset className="mt-0.5 size-5 shrink-0 text-info" />
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-bold text-foreground">
                    {isAr ? "دعم العملاء والصيادلة" : "Customer & Pharmacist Support"}
                  </span>
                  <span className="text-xs leading-5 text-muted-foreground">
                    {isAr
                      ? "يتابع فريقنا جميع الرسائل للرد على استفسارات الأدوية والطلبات."
                      : "Our team follows up on every message regarding medicines and orders."}
                  </span>
                </div>
              </div>
            </div>

            <Separator />

            <Link
              href="/faq"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-info hover:underline"
            >
              <span>{isAr ? "تصفح الأسئلة الشائعة أولاً" : "Browse FAQs first"}</span>
              <ArrowLeft className="size-4 ltr:rotate-180" />
            </Link>
          </Card>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 ABOUT US                                   */
/* -------------------------------------------------------------------------- */
export function AboutView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";

  const pillars = [
    {
      icon: ShieldCheck,
      title: { ar: "منتجات أصلية ومعتمدة", en: "Authentic Approved Products" },
      desc: {
        ar: "توفير الأدوية ومستحضرات التجميل والعناية من مصادرها الرسمية المعتمدة.",
        en: "Supplying medicines, cosmetics, and daily care from official authorized sources.",
      },
    },
    {
      icon: ClipboardCheck,
      title: { ar: "مراجعة صيدلانية متخصصة", en: "Specialized Pharmacist Review" },
      desc: {
        ar: "فحص يدوي للروشتات الطبية وطلبات التأمين لضمان الدقة والسلامة.",
        en: "Manual verification of medical prescriptions and insurance requests for safety.",
      },
    },
    {
      icon: Truck,
      title: { ar: "توصيل داخل مدينة السويس", en: "Delivery Inside Suez City" },
      desc: {
        ar: "خدمة توصيل مخصصة لتغطية أحياء مدينة السويس بسهولة ووضوح.",
        en: "Dedicated delivery covering all Suez City neighborhoods reliably.",
      },
    },
    {
      icon: CreditCard,
      title: { ar: "خيارات دفع مرنة", en: "Flexible Payment Options" },
      desc: {
        ar: "إمكانية الدفع عند الاستلام أو باستخدام بطاقات Visa الإلكترونية.",
        en: "Pay cash on delivery or electronically using Visa cards.",
      },
    },
  ];

  return (
    <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-8">
      <PageBreadcrumb
        items={[
          { label: isAr ? "الرئيسية" : "Home", href: "/" },
          { label: isAr ? "من نحن" : "About Us" },
        ]}
      />

      {/* Top Hero Card matching Figma 1:27666 */}
      <Card className="mb-6 gap-4 rounded-xl border border-border bg-card p-6 sm:p-10">
        <Badge variant="secondary" className="w-fit px-3 py-1 text-xs font-semibold text-primary">
          {isAr ? "صيدليات آل عمران — السويس" : "Al-Omran Pharmacies — Suez"}
        </Badge>
        <h1 className="text-2xl leading-8 font-bold text-primary lg:text-[32px] lg:leading-10">
          {isAr
            ? "رعاية صيدلانية موثوقة لخدمة أهالي السويس"
            : "Trusted Pharmaceutical Care Serving Suez"}
        </h1>
        <p className="max-w-4xl text-sm leading-7 text-muted-foreground sm:text-base">
          {isAr
            ? "تقدم صيدليات آل عمران تجربة متكاملة تجمع بين توافر الأدوية ومنتجات العناية اليومية المعتمدة، والخدمات الصيدلانية الرقمية مثل طلب صرف الروشتات ومراجعة طلبات التأمين الطبي داخل مدينة السويس."
            : "Al-Omran Pharmacies delivers an integrated experience combining approved medicines and daily care with digital pharmacy services including prescription fulfillment and medical insurance review across Suez City."}
        </p>
      </Card>

      {/* 4 Separate Feature Cards matching Figma 1:27666 */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {pillars.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <Card
              key={pillar.title.en}
              className="gap-3.5 rounded-xl border border-border bg-card p-6"
            >
              <span className="flex size-10 items-center justify-center rounded-lg bg-secondary text-primary">
                <Icon className="size-5" />
              </span>
              <h2 className="text-base leading-6 font-bold text-primary">
                {pillar.title[locale]}
              </h2>
              <p className="text-sm leading-6 text-muted-foreground">
                {pillar.desc[locale]}
              </p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                    FAQ                                     */
/* -------------------------------------------------------------------------- */
export function FaqView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<"all" | "delivery" | "prescription" | "insurance">("all");

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return SEED_FAQS.filter((f) => {
      if (category !== "all" && f.category !== category) return false;
      if (!q) return true;
      return (
        f.question.ar.toLowerCase().includes(q) ||
        f.answer.ar.toLowerCase().includes(q) ||
        f.question.en.toLowerCase().includes(q) ||
        f.answer.en.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  return (
    <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-8">
      <PageBreadcrumb
        items={[
          { label: isAr ? "الرئيسية" : "Home", href: "/" },
          { label: isAr ? "الأسئلة الشائعة" : "FAQ" },
        ]}
      />

      {/* Top Header + Filter Card matching Figma 1:27849 */}
      <Card className="mb-6 gap-5 rounded-xl border border-border bg-card p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl leading-8 font-bold text-primary lg:text-[32px] lg:leading-10">
              {isAr ? "الأسئلة الشائعة" : "Frequently Asked Questions"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isAr
                ? "إجابات سريعة على أكثر الاستفسارات شيوعًا حول الطلبات والروشتات والتأمين الطبي."
                : "Quick answers to the most common questions about orders, prescriptions, and medical insurance."}
            </p>
          </div>
          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute top-1/2 inset-e-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isAr ? "ابحث عن سؤال..." : "Search for a question..."}
              className="h-10 pe-10"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all" as const, ar: "الكل", en: "All" },
            { id: "delivery" as const, ar: "التوصيل والدفع", en: "Delivery & Payment" },
            { id: "prescription" as const, ar: "الروشتات", en: "Prescriptions" },
            { id: "insurance" as const, ar: "التأمين الطبي", en: "Medical Insurance" },
          ].map((pill) => (
            <Button
              key={pill.id}
              type="button"
              size="sm"
              variant={category === pill.id ? "default" : "outline"}
              onClick={() => setCategory(pill.id)}
              className="h-9 rounded-full px-4 text-xs font-semibold"
            >
              {isAr ? pill.ar : pill.en}
            </Button>
          ))}
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyStateCard
          icon={<HelpCircle className="size-7" />}
          title={isAr ? "لا توجد أسئلة مطابقة" : "No matching FAQs"}
          description={
            isAr
              ? "جرّب كلمة بحث أخرى أو تواصل معنا مباشرة."
              : "Try another keyword or contact our support team."
          }
          actionLabel={isAr ? "إظهار كل الأسئلة" : "Show All FAQs"}
          onAction={() => {
            setQuery("");
            setCategory("all");
          }}
        />
      ) : (
        /* Separate Rounded Cards per FAQ item matching Figma 1:27849 */
        <Accordion
          type="multiple"
          defaultValue={filtered.map((f) => f.id)}
          className="gap-3.5"
        >
          {filtered.map((faq) => (
            <AccordionItem
              key={faq.id}
              value={faq.id}
              className="rounded-xl border border-border bg-card px-6 py-1"
            >
              <AccordionTrigger className="py-4 text-base font-bold text-primary">
                {faq.question[locale]}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-6 text-muted-foreground">
                {faq.answer[locale]}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                        LEGAL DOCS (TERMS/PRIVACY/RETURNS)                  */
/* -------------------------------------------------------------------------- */
export function LegalDocView({
  breadcrumbAr,
  breadcrumbEn,
  titleAr,
  titleEn,
  subtitleAr,
  subtitleEn,
  sections,
}: {
  breadcrumbAr?: string;
  breadcrumbEn?: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  sections: {
    headingAr: string;
    headingEn: string;
    bodyAr: React.ReactNode;
    bodyEn: React.ReactNode;
  }[];
}) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  return (
    <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-8">
      <PageBreadcrumb
        items={[
          { label: isAr ? "الرئيسية" : "Home", href: "/" },
          {
            label: isAr
              ? (breadcrumbAr ?? titleAr)
              : (breadcrumbEn ?? titleEn),
          },
        ]}
      />
      <Card className="mx-auto max-w-4xl gap-6 rounded-xl border border-border bg-card p-6 sm:p-10">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl leading-8 font-bold text-primary lg:text-[32px] lg:leading-10">
            {isAr ? titleAr : titleEn}
          </h1>
          <p className="text-sm leading-6 text-muted-foreground">
            {isAr ? subtitleAr : subtitleEn}
          </p>
        </div>

        <Separator />

        <div className="flex flex-col gap-6">
          {sections.map((sec) => (
            <div key={sec.headingEn} className="flex flex-col gap-2">
              <h2 className="text-base leading-6 font-bold text-primary">
                {isAr ? sec.headingAr : sec.headingEn}
              </h2>
              <div className="text-sm leading-7 text-muted-foreground">
                {isAr ? sec.bodyAr : sec.bodyEn}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
