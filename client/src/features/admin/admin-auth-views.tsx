"use client";

import * as React from "react";
import Image from "next/image";
import { signIn, useSession } from "next-auth/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  Lock,
  LogIn,
  Mail,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link, useRouter } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Locale } from "@/types/domain";

interface SplitShellProps {
  imageSrc: string;
  imageAlt: string;
  cardTitle: string;
  cardDesc: string;
  topActionHref: string;
  topActionLabel: string;
  footerLeft: string;
  footerRightLabel: string;
  footerRightHref: string;
  children: React.ReactNode;
}

/**
 * Shared split-screen layout matching Figma Phase 15 Auth screens
 * (42:70196, 42:70276, 42:70363, 42:70519).
 */
function AdminAuthSplitShell({
  imageSrc,
  imageAlt,
  cardTitle,
  cardDesc,
  topActionHref,
  topActionLabel,
  footerLeft,
  footerRightLabel,
  footerRightHref,
  children,
}: SplitShellProps) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";

  return (
    <div className="grid min-h-dvh w-full grid-cols-1 bg-card text-foreground lg:grid-cols-12">
      {/* Form Column (7 cols on desktop — start side in RTL matching Figma) */}
      <div className="flex flex-col justify-between px-6 py-6 sm:px-10 lg:col-span-7 lg:px-14">
        {/* Top Bar */}
        <header className="flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center">
            <Image
              src="/images/logo-header.webp"
              alt={isAr ? "صيدليات آل عمران" : "Al-Omran Pharmacies"}
              width={124}
              height={44}
              className="h-10 w-auto object-contain"
              priority
            />
          </Link>
          <Button
            asChild
            variant="link"
            size="sm"
            className="gap-1.5 text-xs font-semibold text-info"
          >
            <Link href={topActionHref}>{topActionLabel}</Link>
          </Button>
        </header>

        {/* Center Form */}
        <main className="mx-auto my-8 flex w-full max-w-md flex-col gap-5">
          {children}
        </main>

        {/* Footer Bar */}
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-4 text-info" />
            <span>{footerLeft}</span>
          </span>
          <Link
            href={footerRightHref}
            className="font-medium text-primary hover:text-info hover:underline"
          >
            {footerRightLabel}
          </Link>
        </footer>
      </div>

      {/* Visual Photo Panel (5 cols on desktop — end side in RTL matching Figma) */}
      <aside className="relative hidden overflow-hidden bg-brand-navy lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:p-8">
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          sizes="42vw"
          className="object-cover"
          priority
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-linear-to-b from-brand-navy/65 via-brand-navy/40 to-brand-navy/85"
        />

        <div className="relative z-10 flex justify-start">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-navy/75 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-xs">
            <ShieldCheck className="size-3.5 text-accent" />
            <span>{isAr ? "بوابة صيدليات آل عمران" : "Al-Omran Portal"}</span>
          </span>
        </div>

        <Card className="relative z-10 gap-3 rounded-2xl border-0 bg-card/95 p-6 text-card-foreground shadow-lg backdrop-blur-xs">
          <h2 className="text-lg leading-6 font-bold text-primary">
            {cardTitle}
          </h2>
          <p className="text-xs leading-5 text-muted-foreground">{cardDesc}</p>
          <div className="flex items-center justify-between border-t border-border pt-3 text-[11px] font-semibold text-primary">
            <span>{isAr ? "صيدليات آل عمران" : "Al-Omran Pharmacies"}</span>
            <span className="text-muted-foreground">
              {isAr ? "السويس – مصر" : "Suez – Egypt"}
            </span>
          </div>
        </Card>
      </aside>
    </div>
  );
}

/**
 * 1. Admin Login — 1:1 with Figma 42:70196
 */
export function AdminLoginView({ returnPath }: { returnPath: string | null }) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const ta = useTranslations("adminAccess");
  const router = useRouter();
  const { data: session, update } = useSession();
  const needsStaffAccount = session?.user.role === "customer";

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPass, setShowPass] = React.useState(false);
  const [remember, setRemember] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!email.trim() || password.length < 8) {
      setErrorMsg(
        isAr
          ? "يرجى إدخال البريد الإلكتروني وكلمة المرور (8 أحرف على الأقل)."
          : "Please enter email and password (min 8 chars)."
      );
      return;
    }
    setSubmitting(true);
    try {
      const res = await signIn("credentials", {
        email: email.trim(),
        password,
        portal: "staff",
        redirect: false,
      });
      if (res?.error) {
        setErrorMsg(
          isAr
            ? "بيانات الدخول غير صحيحة. تأكد من بريد الموظف وكلمة المرور."
            : "Invalid staff credentials."
        );
        return;
      }
      await update();
      toast.success(
        isAr ? "تم تسجيل الدخول إلى لوحة التحكم بنجاح" : "Signed in to dashboard"
      );
      router.push(returnPath ?? "/admin");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminAuthSplitShell
      imageSrc="/images/admin-auth-login.webp"
      imageAlt={isAr ? "بوابة صيدليات آل عمران" : "Al-Omran Pharmacy Portal"}
      cardTitle={
        isAr
          ? "إدارة مركزية متكاملة لجميع الفروع"
          : "Centralized Multi-Branch Pharmacy Control"
      }
      cardDesc={
        isAr
          ? "متابعة لحظية للمخزون والطلبات والتقارير التشغيلية من مكان واحد."
          : "Real-time inventory, orders, and operational analytics from one hub."
      }
      topActionHref="/admin-auth/account-locked"
      topActionLabel={isAr ? "تفعيل حساب جديد" : "Activate Account"}
      footerLeft={isAr ? "بوابة دخول آمنة للموظفين" : "Secure Staff Portal"}
      footerRightLabel={
        isAr ? "موظف جديد؟ تفعيل الحساب" : "New staff? Activate account"
      }
      footerRightHref="/admin-auth/account-locked"
    >
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl leading-8 font-bold text-primary sm:text-3xl">
          {isAr ? "مرحباً بعودتك" : "Welcome Back"}
        </h1>
        <p className="text-xs leading-5 text-muted-foreground sm:text-sm">
          {isAr
            ? "سجّل دخولك للوصول إلى لوحة إدارة الفروع والعمليات اليومية."
            : "Sign in to access branch management and daily operations."}
        </p>
      </div>

      {needsStaffAccount ? (
        <p className="rounded-xl border border-destructive-border bg-destructive-soft px-3.5 py-2.5 text-xs font-medium text-destructive">
          {ta("staffRequired")}
        </p>
      ) : null}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="admin-email">
            {isAr ? "البريد الإلكتروني أو اسم المستخدم" : "Email or Username"}
          </Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 inset-e-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="admin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@staff.alomran.test"
              className="h-11 rounded-xl bg-background pe-10"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="admin-pass">
              {isAr ? "كلمة المرور" : "Password"}
            </Label>
            <Link
              href="/admin-auth/forgot-password"
              className="text-xs font-semibold text-info hover:underline"
            >
              {isAr ? "نسيت كلمة المرور؟" : "Forgot password?"}
            </Link>
          </div>
          <div className="relative">
            <Input
              id="admin-pass"
              type={showPass ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="h-11 rounded-xl bg-background pe-11"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={isAr ? "إظهار كلمة المرور" : "Toggle password"}
              onClick={() => setShowPass((v) => !v)}
              className="absolute top-1/2 inset-e-2 -translate-y-1/2 text-muted-foreground"
            >
              {showPass ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Checkbox
            id="admin-remember"
            checked={remember}
            onCheckedChange={(v) => setRemember(Boolean(v))}
          />
          <Label
            htmlFor="admin-remember"
            className="cursor-pointer text-xs font-normal text-muted-foreground"
          >
            {isAr ? "تذكرني على هذا الجهاز" : "Remember me on this device"}
          </Label>
        </div>

        {errorMsg ? (
          <p className="rounded-xl border border-destructive-border bg-destructive-soft px-3.5 py-2.5 text-xs font-medium text-destructive">
            {errorMsg}
          </p>
        ) : null}

        <Button
          type="submit"
          size="lg"
          disabled={submitting}
          className="h-11 w-full gap-2 rounded-xl font-bold"
        >
          <span>{isAr ? "تسجيل الدخول" : "Sign In"}</span>
          {isAr ? (
            <ArrowLeft className="size-4" />
          ) : (
            <ArrowRight className="size-4" />
          )}
        </Button>
      </form>
    </AdminAuthSplitShell>
  );
}

/**
 * 2. Forgot Password — 1:1 with Figma 42:70363
 */
export function AdminForgotPasswordView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const router = useRouter();
  const [identifier, setIdentifier] = React.useState("m.omran@alomran.ph");

  return (
    <AdminAuthSplitShell
      imageSrc="/images/admin-auth-forgot.webp"
      imageAlt={isAr ? "استعادة كلمة المرور" : "Password Recovery"}
      cardTitle={
        isAr ? "حماية موثوقة لبيانات الفروع" : "Trusted Protection for Branch Data"
      }
      cardDesc={
        isAr
          ? "تتم مراجعة جميع طلبات استعادة الوصول وفق سياسات الأمان المعتمدة دون التأثير على صلاحياتك الوظيفية."
          : "All access recovery requests follow strict security policies while preserving your assigned RBAC roles."
      }
      topActionHref="/admin-auth/login"
      topActionLabel={isAr ? "العودة لتسجيل الدخول ←" : "← Back to Login"}
      footerLeft={isAr ? "استعادة آمنة للحسابات" : "Secure Account Recovery"}
      footerRightLabel={isAr ? "تفعيل حساب جديد" : "Activate Account"}
      footerRightHref="/admin-auth/account-locked"
    >
      <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
        <RotateCcw className="size-5" />
      </span>

      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl leading-8 font-bold text-primary">
          {isAr ? "استعادة كلمة المرور" : "Recover Password"}
        </h1>
        <p className="text-xs leading-5 text-muted-foreground sm:text-sm">
          {isAr
            ? "أدخل معرف الحساب المعتمد لإرسال تعليمات إعادة تعيين كلمة المرور."
            : "Enter your verified staff identifier to receive recovery instructions."}
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (identifier.trim().length < 3) {
            toast.error(isAr ? "اكتب البريد أو معرف الموظف" : "Enter your staff email or ID");
            return;
          }
          toast.success(
            isAr
              ? "تم إرسال تعليمات الاستعادة — انتقل للتحقق"
              : "Recovery instructions sent"
          );
          router.push("/admin-auth/otp");
        }}
        className="flex flex-col gap-4"
      >
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="rec-id">
            {isAr ? "البريد الإلكتروني أو معرف الموظف" : "Staff Email or ID"}
          </Label>
          <Input
            id="rec-id"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            className="h-11 rounded-xl bg-background"
          />
        </div>

        <Button
          type="submit"
          size="lg"
          className="h-11 w-full gap-2 rounded-xl font-bold"
        >
          <span>{isAr ? "إرسال تعليمات الاستعادة" : "Send Recovery Link"}</span>
          <ArrowLeft className="size-4" />
        </Button>

        <div className="flex items-start gap-2.5 rounded-xl border border-border bg-background p-3.5 text-xs leading-5 text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
          <p>
            {isAr
              ? "لأغراض الأمان، لا يكشف النظام عما إذا كان المعرف مسجلاً أم لا. في حال تعذر الوصول يرجى التواصل مع مسؤول النظام."
              : "For security, the system does not reveal whether an identifier is registered."}
          </p>
        </div>
      </form>
    </AdminAuthSplitShell>
  );
}

/**
 * 3. Configurable 2FA / OTP — 1:1 with Figma 42:70519
 */
export function AdminOtpView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const router = useRouter();

  const [mode, setMode] = React.useState<"otp" | "internal">("otp");
  const [digits, setDigits] = React.useState(["6", "1", "9", "2", "8", "4"]);

  const updateDigit = (index: number, value: string) => {
    const clean = value.replace(/\D/g, "").slice(-1);
    setDigits((prev) => prev.map((d, i) => (i === index ? clean : d)));
  };

  return (
    <AdminAuthSplitShell
      imageSrc="/images/admin-auth-otp.webp"
      imageAlt={isAr ? "التحقق الإضافي من الهوية" : "Additional Identity Verification"}
      cardTitle={
        isAr ? "تحقق مرن وفق سياسة المنشأة" : "Flexible Policy-Driven Verification"
      }
      cardDesc={
        isAr
          ? "تضمن خطوة التحقق الإضافية حماية العمليات الحساسة وتقارير الفروع عند تفعيلها من إعدادات الأمان."
          : "Additional verification protects sensitive branch operations and reports when enabled."
      }
      topActionHref="/admin-auth/login"
      topActionLabel={isAr ? "العودة لتسجيل الدخول ←" : "← Back to Login"}
      footerLeft={
        isAr ? "طبقة حماية إضافية قابلة للتهيئة" : "Configurable Security Layer"
      }
      footerRightLabel={isAr ? "صيدليات آل عمران" : "Al-Omran Pharmacies"}
      footerRightHref="/admin-auth/login"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
          <ShieldCheck className="size-5" />
        </span>
        <Badge variant="secondary" className="gap-1.5 rounded-full px-3 py-1">
          <SlidersHorizontal className="size-3" />
          <span>{isAr ? "اختياري حسب السياسة" : "Optional per Policy"}</span>
        </Badge>
      </div>

      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl leading-8 font-bold text-primary">
          {isAr ? "التحقق الإضافي من الهوية" : "Additional Identity Check"}
        </h1>
        <p className="text-xs leading-5 text-muted-foreground sm:text-sm">
          {isAr
            ? "اختر طريقة التحقق المفعّلة في إعدادات الأمان للمتابعة إلى لوحة التحكم."
            : "Choose your enabled security verification method to continue."}
        </p>
      </div>

      {/* 2-Segment Toggle matching Figma 42:70519 */}
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1">
        <Button
          type="button"
          size="sm"
          variant={mode === "otp" ? "default" : "ghost"}
          onClick={() => setMode("otp")}
          className="rounded-lg text-xs font-semibold"
        >
          {isAr ? "رمز تحقق لمرة واحدة" : "One-Time Code"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant={mode === "internal" ? "default" : "ghost"}
          onClick={() => setMode("internal")}
          className="rounded-lg text-xs font-semibold"
        >
          {isAr ? "رمز التحقق الداخلي" : "Internal PIN"}
        </Button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          toast.success(isAr ? "تم تأكيد رمز التحقق" : "Verification confirmed");
          router.push("/admin-auth/reset-password");
        }}
        className="flex flex-col gap-4"
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor="otp-digit-1">
            {isAr
              ? "أدخل رمز التحقق المكون من 6 خانات"
              : "Enter 6-digit verification code"}
          </Label>
          <div dir="ltr" className="grid grid-cols-6 gap-2">
            {digits.map((digit, idx) => (
              <Input
                key={idx}
                id={`otp-digit-${idx + 1}`}
                name={`otpDigit${idx + 1}`}
                dir="ltr"
                value={digit}
                onChange={(e) => updateDigit(idx, e.target.value)}
                inputMode="numeric"
                maxLength={1}
                aria-label={`${isAr ? "الخانة" : "Digit"} ${idx + 1}`}
                className="h-12 rounded-xl bg-background text-center font-mono text-lg font-bold text-primary"
              />
            ))}
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          className="h-11 w-full gap-2 rounded-xl font-bold"
        >
          <span>{isAr ? "تأكيد التحقق والمتابعة" : "Verify & Continue"}</span>
          <ArrowLeft className="size-4" />
        </Button>
      </form>
    </AdminAuthSplitShell>
  );
}

/**
 * 4. Reset Password — 1:1 with Figma 42:70276
 */
export function AdminResetPasswordView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const router = useRouter();

  const [newPass, setNewPass] = React.useState("");
  const [confirmPass, setConfirmPass] = React.useState("");
  const [showNew, setShowNew] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);

  return (
    <AdminAuthSplitShell
      imageSrc="/images/admin-auth-reset.webp"
      imageAlt={isAr ? "تعيين كلمة مرور جديدة" : "Set New Password"}
      cardTitle={
        isAr ? "تحديث فوري وآمن لكلمة المرور" : "Instant Secure Password Update"
      }
      cardDesc={
        isAr
          ? "استعد وصولك إلى لوحة التحكم خلال ثوانٍ مع الحفاظ الكامل على دورك الوظيفي وصلاحيات الفروع."
          : "Restore dashboard access in seconds while preserving your role and branch scope."
      }
      topActionHref="/admin-auth/login"
      topActionLabel={isAr ? "تسجيل الدخول ←" : "← Sign In"}
      footerLeft={isAr ? "بوابة دخول آمنة للموظفين" : "Secure Staff Portal"}
      footerRightLabel={isAr ? "طلب رابط استعادة جديد" : "Request new link"}
      footerRightHref="/admin-auth/forgot-password"
    >
      <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
        <KeyRound className="size-5" />
      </span>

      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl leading-8 font-bold text-primary">
          {isAr ? "تعيين كلمة مرور جديدة" : "Set New Password"}
        </h1>
        <p className="text-xs leading-5 text-muted-foreground sm:text-sm">
          {isAr
            ? "اختر كلمة مرور قوية لحسابك. تبقى صلاحياتك ونطاق الفروع كما هي دون تغيير."
            : "Choose a strong password. Your permissions and branch scope remain unchanged."}
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (newPass.length < 8 || newPass !== confirmPass) {
            toast.error(
              isAr
                ? "يجب أن تكون كلمة المرور 8 أحرف على الأقل ومتطابقة في الحقلين"
                : "Passwords must be at least 8 characters and match"
            );
            return;
          }
          router.push("/admin-auth/reset-success");
        }}
        className="flex flex-col gap-4"
      >
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="reset-new">
            {isAr ? "كلمة المرور الجديدة" : "New Password"}
          </Label>
          <div className="relative">
            <Input
              id="reset-new"
              type={showNew ? "text" : "password"}
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="AlOmran@2026"
              className="h-11 rounded-xl bg-background pe-11"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() => setShowNew((v) => !v)}
              className="absolute top-1/2 inset-e-2 -translate-y-1/2 text-muted-foreground"
            >
              {showNew ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="reset-confirm">
            {isAr ? "تأكيد كلمة المرور الجديدة" : "Confirm New Password"}
          </Label>
          <div className="relative">
            <Input
              id="reset-confirm"
              type={showConfirm ? "text" : "password"}
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              placeholder="AlOmran@2026"
              className="h-11 rounded-xl bg-background pe-11"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() => setShowConfirm((v) => !v)}
              className="absolute top-1/2 inset-e-2 -translate-y-1/2 text-muted-foreground"
            >
              {showConfirm ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </Button>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-border bg-background p-3.5 text-xs leading-5 text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
          <p>
            {isAr
              ? "تُطبّق معايير الطول والتعقيد المحددة في سياسة الأمان المعتمدة بالنظام مع وجوب تطابق الحقلين."
              : "System password complexity and length rules apply, and both fields must match."}
          </p>
        </div>

        <Button
          type="submit"
          size="lg"
          className="h-11 w-full gap-2 rounded-xl font-bold"
        >
          <span>{isAr ? "حفظ كلمة المرور الجديدة" : "Save New Password"}</span>
          <Check className="size-4" />
        </Button>
      </form>
    </AdminAuthSplitShell>
  );
}

/**
 * Shared Centered Standalone Shell for Session Expired, Account Locked & Reset Success
 */
function AdminCenteredStateShell({
  topBar,
  footerText,
  children,
}: {
  topBar?: React.ReactNode;
  footerText: string;
  children: React.ReactNode;
}) {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";

  return (
    <div className="flex min-h-dvh flex-col justify-between bg-background px-4 py-8 text-foreground">
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between">
        {topBar ? (
          topBar
        ) : (
          <div className="mx-auto">
            <Link href="/admin-auth/login">
              <Image
                src="/images/logo-header.webp"
                alt={isAr ? "صيدليات آل عمران" : "Al-Omran Pharmacies"}
                width={124}
                height={44}
                className="h-10 w-auto object-contain"
                priority
              />
            </Link>
          </div>
        )}
      </header>

      <main className="mx-auto my-8 flex w-full max-w-xl flex-col items-center gap-5">
        {children}
      </main>

      <footer className="text-center text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="size-4 text-info" />
          <span>{footerText}</span>
        </span>
      </footer>
    </div>
  );
}

/**
 * 5. Reset Success — 1:1 with Figma 42:70608
 */
export function AdminResetSuccessView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";

  return (
    <AdminCenteredStateShell
      footerText={
        isAr
          ? "بوابة دخول آمنة – صيدليات آل عمران"
          : "Secure Login Portal – Al-Omran"
      }
    >
      <Card className="relative w-full max-w-md items-center gap-4 overflow-hidden rounded-2xl border border-border bg-card p-8 pt-10 text-center shadow-md">
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 h-1 bg-linear-to-l from-brand-navy via-info to-accent"
        />
        <span className="flex size-14 items-center justify-center rounded-2xl bg-success-soft text-success">
          <CheckCircle2 className="size-7" />
        </span>
        <h1 className="text-xl font-bold text-primary">
          {isAr ? "تم تحديث كلمة المرور بنجاح" : "Password Updated Successfully"}
        </h1>
        <p className="text-xs leading-6 text-muted-foreground">
          {isAr
            ? "يمكنك الآن تسجيل الدخول إلى لوحة تحكم صيدليات آل عمران باستخدام كلمة المرور الجديدة مع الاحتفاظ بجميع صلاحياتك."
            : "You can now sign in to Al-Omran Dashboard with your new password."}
        </p>
        <Button asChild size="lg" className="mt-1 h-11 w-full gap-2 rounded-xl font-bold">
          <Link href="/admin-auth/login">
            <LogIn className="size-4" />
            <span>{isAr ? "العودة إلى تسجيل الدخول" : "Return to Login"}</span>
          </Link>
        </Button>
      </Card>
    </AdminCenteredStateShell>
  );
}

/**
 * 6. Session Expired — 1:1 with Figma 42:70112
 */
export function AdminSessionExpiredView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";

  return (
    <AdminCenteredStateShell
      footerText={
        isAr
          ? "بوابة دخول آمنة – صيدليات آل عمران"
          : "Secure Login Portal – Al-Omran"
      }
    >
      <Card className="relative w-full max-w-md items-center gap-4 overflow-hidden rounded-2xl border border-border bg-card p-8 pt-10 text-center shadow-md">
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 h-1 bg-linear-to-l from-brand-navy via-info to-accent"
        />
        <span className="flex size-14 items-center justify-center rounded-2xl bg-warning-soft text-warning">
          <Clock className="size-7" />
        </span>
        <Badge variant="info" className="rounded-full px-3 py-1 text-xs">
          {isAr
            ? "حسابك لا يزال نشطاً – انتهت مهلة الجلسة فقط"
            : "Account still active — session timed out"}
        </Badge>
        <h1 className="text-xl font-bold text-primary">
          {isAr ? "انتهت صلاحية الجلسة" : "Session Expired"}
        </h1>
        <p className="text-xs leading-6 text-muted-foreground">
          {isAr
            ? "لحماية بيانات الصيدليات والمرضى، تم إنهاء جلستك تلقائياً بعد فترة من عدم النشاط."
            : "To protect pharmacy and patient data, your session ended automatically after inactivity."}
        </p>
        <div className="flex w-full items-start gap-2.5 rounded-xl border border-border bg-background p-3.5 text-start text-xs leading-5 text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0 text-accent" />
          <p>
            {isAr
              ? "يرجى مراجعة آخر إجراء غير محفوظ بعد إعادة تسجيل الدخول للتأكد من اكتمال حفظ التعديلات."
              : "Review any unsaved work after signing back in."}
          </p>
        </div>
        <Button asChild size="lg" className="mt-1 h-11 w-full gap-2 rounded-xl font-bold">
          <Link href="/admin-auth/login">
            <LogIn className="size-4" />
            <span>{isAr ? "تسجيل الدخول مجدداً" : "Sign In Again"}</span>
          </Link>
        </Button>
      </Card>
    </AdminCenteredStateShell>
  );
}

/**
 * 7. Account Locked / Disabled (4 Interactive States) — 1:1 with Figma 42:70150
 */
type LockVariant = "locked" | "disabled" | "inactive" | "support";

export function AdminAccountLockedView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const [variant, setVariant] = React.useState<LockVariant>("locked");

  const states: Record<
    LockVariant,
    { label: string; title: string; body: string; note: string }
  > = {
    locked: {
      label: isAr ? "مقفل مؤقتاً" : "Temporarily Locked",
      title: isAr ? "الحساب مقفل مؤقتاً" : "Account Temporarily Locked",
      body: isAr
        ? "تم تقييد الوصول إلى هذا الحساب مؤقتاً لأسباب أمنية. يرجى التواصل مع مسؤول النظام لمراجعة حالة الحساب وإعادة تفعيله."
        : "Access to this account is temporarily restricted for security reasons.",
      note: isAr
        ? "توجيه: تواصل مع مدير النظام في إدارة الصلاحيات في المركز الرئيسي بالسويس للمساعدة في فتح القفل."
        : "Guidance: Contact System Admin at Suez HQ to unlock.",
    },
    disabled: {
      label: isAr ? "معطّل إدارياً" : "Admin Disabled",
      title: isAr ? "الحساب معطّل إدارياً" : "Account Disabled by Admin",
      body: isAr
        ? "تم إيقاف صلاحيات الدخول لهذا الحساب من قِبل مدير النظام. لا يمكن الدخول إلا بعد إعادة التفعيل."
        : "Login access has been disabled by an administrator.",
      note: isAr
        ? "توجيه: راجع قسم الموارد البشرية أو مدير الفروع لتحديث حالة التعيين."
        : "Guidance: Contact HR or Branch Manager.",
    },
    inactive: {
      label: isAr ? "غير نشط" : "Inactive",
      title: isAr ? "الحساب غير مفعّل بعد" : "Account Pending Activation",
      body: isAr
        ? "لم يتم استكمال تفعيل هذا الحساب بعد إنشاء الدعوة. استخدم رابط التفعيل المرسل أو اطلب دعوة جديدة."
        : "Account activation has not been completed yet.",
      note: isAr
        ? "توجيه: اطلب إعادة إرسال دعوة التفعيل من شاشة إدارة المستخدمين والصلاحيات."
        : "Guidance: Request a fresh invite from Users & Roles.",
    },
    support: {
      label: isAr ? "مساعدة إدارية" : "Admin Help",
      title: isAr ? "المساعدة الإدارية والدعم الفني" : "Administrative Support",
      body: isAr
        ? "في حال فقدان صلاحية الوصول أو تغيير الفرع المعين، يرجى التواصل المباشر مع الدعم الداخلي للنظام."
        : "For access recovery or branch reassignment, contact internal IT support.",
      note: isAr
        ? "الدعم الداخلي: المركز الرئيسي — شارع الجيش، السويس • داخلي 104."
        : "Internal Support: Suez HQ — Al-Geish St • Ext 104.",
    },
  };

  const current = states[variant];

  return (
    <AdminCenteredStateShell
      topBar={
        <>
          <Link href="/admin-auth/login">
            <Image
              src="/images/logo-header.webp"
              alt={isAr ? "صيدليات آل عمران" : "Al-Omran Pharmacies"}
              width={124}
              height={44}
              className="h-10 w-auto object-contain"
              priority
            />
          </Link>
          <Button
            asChild
            variant="link"
            size="sm"
            className="text-xs font-semibold text-info"
          >
            <Link href="/admin-auth/login">
              {isAr ? "العودة لتسجيل الدخول ←" : "← Back to Login"}
            </Link>
          </Button>
        </>
      }
      footerText={
        isAr
          ? "سياسة الوصول والأمان – صيدليات آل عمران"
          : "Access & Security Policy – Al-Omran"
      }
    >
      {/* 4-State Pill Switcher matching Figma 42:70150 */}
      <div className="flex flex-wrap items-center justify-center gap-1 rounded-full border border-border bg-card p-1 shadow-xs">
        {(Object.keys(states) as LockVariant[]).map((k) => (
          <Button
            key={k}
            type="button"
            size="xs"
            variant={variant === k ? "default" : "ghost"}
            onClick={() => setVariant(k)}
            className="rounded-full px-4"
          >
            {states[k].label}
          </Button>
        ))}
      </div>

      <Card className="relative w-full max-w-lg items-center gap-4 overflow-hidden rounded-2xl border border-border bg-card p-8 pt-10 text-center shadow-md">
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 h-1 bg-linear-to-l from-brand-navy via-info to-accent"
        />
        <span className="flex size-14 items-center justify-center rounded-2xl bg-warning-soft text-warning">
          <Lock className="size-7" />
        </span>
        <h1 className="text-xl font-bold text-primary">{current.title}</h1>
        <p className="text-xs leading-6 text-muted-foreground">{current.body}</p>
        <div className="flex w-full items-start gap-2.5 rounded-xl border border-border bg-background p-3.5 text-start text-xs leading-5 text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
          <p>{current.note}</p>
        </div>
        <Button asChild size="lg" className="mt-1 h-11 w-full rounded-xl font-bold">
          <Link href="/admin-auth/login">
            {isAr ? "العودة إلى تسجيل الدخول" : "Return to Sign In"}
          </Link>
        </Button>
      </Card>
    </AdminCenteredStateShell>
  );
}
