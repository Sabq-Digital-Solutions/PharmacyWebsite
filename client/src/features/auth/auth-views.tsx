"use client";

import * as React from "react";
import Image from "next/image";
import { signIn, useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Eye,
  EyeOff,
  History,
  KeyRound,
  LogIn,
  RefreshCw,
  Send,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import {
  otpSchema,
  registerSchema,
  signInSchema,
  type RegisterInput,
  type SignInInput,
  egyptianPhoneRegex,
} from "@/lib/validators";
import type { Locale } from "@/types/domain";

function AuthBenefitsCard({ isAr }: { isAr: boolean }) {
  return (
    <Card className="gap-5 rounded-2xl border border-border bg-secondary/50 p-6 sm:p-8 lg:col-span-5">
      <Badge variant="outline" className="w-fit gap-1.5 bg-card text-primary">
        <ShieldCheck className="size-3.5 text-info" />
        <span>{isAr ? "حسابك في صيدليات آل عمران" : "Your Al-Omran Account"}</span>
      </Badge>

      <div className="flex flex-col gap-1.5">
        <h2 className="text-xl font-bold text-primary">
          {isAr
            ? "تجربة صيدلانية متكاملة داخل السويس"
            : "Complete Pharmacy Experience in Suez"}
        </h2>
        <p className="text-xs leading-6 text-muted-foreground sm:text-sm">
          {isAr
            ? "سجّل دخولك لمتابعة طلباتك، حفظ عناوين التوصيل في السويس، وإدارة طلبات الروشتات والتأمين الطبي بسهولة."
            : "Sign in to track orders, save delivery addresses across Suez, and manage prescriptions & insurance effortlessly."}
        </p>
      </div>

      <ul className="flex flex-col gap-4 pt-1">
        <li className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-info">
            <Truck className="size-4.5" />
          </span>
          <div>
            <p className="text-sm font-bold text-primary">
              {isAr ? "توصيل سريع داخل مدينة السويس" : "Fast delivery inside Suez"}
            </p>
            <p className="text-xs leading-5 text-muted-foreground">
              {isAr
                ? "احفظ عناوينك داخل أحياء السويس لطلب أسرع في كل مرة."
                : "Save your Suez addresses for faster checkout every time."}
            </p>
          </div>
        </li>
        <li className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-info">
            <ClipboardCheck className="size-4.5" />
          </span>
          <div>
            <p className="text-sm font-bold text-primary">
              {isAr
                ? "متابعة طلبات الروشتة والتأمين"
                : "Prescription & insurance tracking"}
            </p>
            <p className="text-xs leading-5 text-muted-foreground">
              {isAr
                ? "تحديثات فورية لحالة المراجعة اليدوية من فريق الصيدلية."
                : "Instant updates on manual pharmacist reviews."}
            </p>
          </div>
        </li>
        <li className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-info">
            <History className="size-4.5" />
          </span>
          <div>
            <p className="text-sm font-bold text-primary">
              {isAr ? "سجل الطلبات وإعادة الطلب" : "Order history & quick reorder"}
            </p>
            <p className="text-xs leading-5 text-muted-foreground">
              {isAr
                ? "استعرض مشترياتك السابقة وأعد طلب احتياجاتك بضغطة واحدة."
                : "View past orders and reorder essentials in one click."}
            </p>
          </div>
        </li>
      </ul>
    </Card>
  );
}

export function SignInView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const tv = useTranslations("validation");
  const router = useRouter();
  const { update } = useSession();
  const [authError, setAuthError] = React.useState("");
  const [showPass, setShowPass] = React.useState(false);
  const [remember, setRemember] = React.useState(true);

  const form = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "demo@alomranpharmacy.com", password: "password123" },
  });

  const onSubmit = async (values: SignInInput) => {
    setAuthError("");
    const res = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });
    if (res?.error) {
      setAuthError(
        isAr
          ? "البريد الإلكتروني أو كلمة المرور غير صحيحة"
          : "Invalid email or password"
      );
      return;
    }
    await update();
    toast.success(isAr ? "تم تسجيل الدخول بنجاح" : "Signed in successfully");
    router.push("/account");
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-10">
      <PageBreadcrumb
        items={[
          { label: isAr ? "الرئيسية" : "Home", href: "/" },
          { label: isAr ? "تسجيل الدخول" : "Sign In" },
        ]}
      />

      {/* Mobile Centered Brand Welcome Header matching mob_login.png */}
      <div className="mb-5 flex flex-col items-center gap-2 text-center lg:hidden">
        <Image
          src="/images/logo-header.webp"
          alt={isAr ? "صيدليات آل عمران" : "Al-Omran Pharmacies"}
          width={140}
          height={76}
          className="h-12 w-auto object-contain dark:hidden"
        />
        <Image
          src="/images/logo-footer.webp"
          alt={isAr ? "صيدليات آل عمران" : "Al-Omran Pharmacies"}
          width={140}
          height={76}
          className="hidden h-12 w-auto object-contain dark:block"
        />
        <h1 className="text-2xl leading-8 font-bold text-primary">
          {isAr ? "مرحبًا بعودتك" : "Welcome Back"}
        </h1>
        <p className="text-xs text-muted-foreground">
          {isAr
            ? "سجّل دخولك لمتابعة طلباتك وعناوينك داخل السويس."
            : "Sign in to track your orders and Suez addresses."}
        </p>
      </div>

      {/* Exact 7 + 5 Split matching Figma 1:20091 */}
      <div className="mx-auto grid max-w-5xl grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <Card className="gap-5 rounded-2xl border border-border bg-card p-6 sm:p-8 lg:col-span-7">
          <div className="hidden flex-col gap-1 lg:flex">
            <h1 className="text-2xl leading-8 font-bold text-primary lg:text-[32px] lg:leading-10">
              {isAr ? "تسجيل الدخول" : "Sign In"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isAr
                ? "أدخل بيانات حسابك للوصول إلى طلباتك وعناوينك في السويس."
                : "Enter your credentials to access your orders and Suez addresses."}
            </p>
          </div>

          <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <FieldGroup>
              <Field data-invalid={Boolean(form.formState.errors.email)}>
                <FieldLabel htmlFor="signin-email">
                  {isAr ? "رقم الموبايل أو البريد الإلكتروني" : "Email or Mobile"}{" "}
                  <span className="text-destructive">*</span>
                </FieldLabel>
                <Input
                  id="signin-email"
                  type="text"
                  dir="ltr"
                  placeholder="01XXXXXXXXX / name@domain.com"
                  {...form.register("email")}
                />
                {form.formState.errors.email?.message ? (
                  <FieldError>
                    {tv(form.formState.errors.email.message as "invalidEmail")}
                  </FieldError>
                ) : null}
              </Field>

              <Field data-invalid={Boolean(form.formState.errors.password)}>
                <div className="flex items-center justify-between">
                  <FieldLabel htmlFor="signin-pass">
                    {isAr ? "كلمة المرور" : "Password"}{" "}
                    <span className="text-destructive">*</span>
                  </FieldLabel>
                  <Link
                    href="/auth/forgot-password"
                    className="text-xs font-semibold text-info hover:underline"
                  >
                    {isAr ? "نسيت كلمة المرور؟" : "Forgot password?"}
                  </Link>
                </div>
                <div className="relative">
                  <Input
                    id="signin-pass"
                    type={showPass ? "text" : "password"}
                    className="pe-10"
                    placeholder={isAr ? "أدخل كلمة المرور" : "Enter password"}
                    {...form.register("password")}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label="Toggle password"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute top-1/2 inset-e-2 -translate-y-1/2 text-muted-foreground"
                  >
                    {showPass ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </Button>
                </div>
                {form.formState.errors.password?.message ? (
                  <FieldError>
                    {tv(form.formState.errors.password.message as "passwordMin")}
                  </FieldError>
                ) : null}
              </Field>

              <div className="flex items-center gap-2">
                <Checkbox
                  id="remember-me"
                  checked={remember}
                  onCheckedChange={(v) => setRemember(Boolean(v))}
                />
                <Label
                  htmlFor="remember-me"
                  className="cursor-pointer text-xs font-normal text-foreground"
                >
                  {isAr ? "تذكرني على هذا الجهاز" : "Remember me on this device"}
                </Label>
              </div>

              {authError ? (
                <Alert variant="destructive">
                  <AlertDescription>{authError}</AlertDescription>
                </Alert>
              ) : null}

              <Button
                type="submit"
                size="lg"
                disabled={form.formState.isSubmitting}
                className="w-full gap-2 font-bold"
              >
                <span>{isAr ? "تسجيل الدخول" : "Sign In"}</span>
                <LogIn className="size-4" />
              </Button>
            </FieldGroup>
          </form>

          <Separator />

          <p className="text-center text-sm text-muted-foreground">
            {isAr ? "ليس لديك حساب؟ " : "Don't have an account? "}
            <Link
              href="/auth/register"
              className="font-bold text-info hover:underline"
            >
              {isAr ? "إنشاء حساب جديد" : "Create Account"}
            </Link>
          </p>

          {/* Mobile Continue as Guest CTA matching mob_login.png */}
          <Button
            asChild
            variant="outline"
            size="lg"
            className="w-full font-semibold text-primary lg:hidden"
          >
            <Link href="/">
              {isAr ? "المتابعة كضيف بدون حساب" : "Continue as Guest"}
            </Link>
          </Button>
        </Card>

        <div className="max-lg:hidden lg:contents">
          <AuthBenefitsCard isAr={isAr} />
        </div>
      </div>
    </div>
  );
}

export function RegisterView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const tv = useTranslations("validation");
  const router = useRouter();
  const [showPass, setShowPass] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);
  const [agreeTerms, setAgreeTerms] = React.useState(true);
  const [termsError, setTermsError] = React.useState("");

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = () => {
    if (!agreeTerms) {
      setTermsError(
        isAr
          ? "يرجى الموافقة على الشروط والأحكام وسياسة الخصوصية للمتابعة"
          : "Please agree to the terms and privacy policy to continue"
      );
      return;
    }
    setTermsError("");
    toast.success(
      isAr
        ? "تم إنشاء حسابك بنجاح — أدخل رمز التحقق"
        : "Account created — enter OTP"
    );
    router.push("/auth/otp");
  };

  return (
    <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-10">
      <PageBreadcrumb
        items={[
          { label: isAr ? "الرئيسية" : "Home", href: "/" },
          { label: isAr ? "إنشاء حساب جديد" : "Create Account" },
        ]}
      />

      {/* Exact 7 + 5 Split matching Figma 1:20530 */}
      <div className="mx-auto grid max-w-5xl grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <Card className="gap-5 rounded-2xl border border-border bg-card p-6 sm:p-8 lg:col-span-7">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl leading-8 font-bold text-primary lg:text-[32px] lg:leading-10">
              {isAr ? "إنشاء حساب جديد" : "Create Account"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isAr
                ? "سجّل بياناتك للاستمتاع بالطلب السريع وحفظ الروشتات والعناوين."
                : "Register to enjoy fast ordering and saved addresses."}
            </p>
          </div>

          <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <FieldGroup>
              <Field data-invalid={Boolean(form.formState.errors.fullName)}>
                <FieldLabel htmlFor="reg-name">
                  {isAr ? "الاسم بالكامل" : "Full Name"}{" "}
                  <span className="text-destructive">*</span>
                </FieldLabel>
                <Input
                  id="reg-name"
                  placeholder={isAr ? "أدخل اسمك الثلاثي" : "Enter your full name"}
                  {...form.register("fullName")}
                />
                {form.formState.errors.fullName?.message ? (
                  <FieldError>
                    {tv(form.formState.errors.fullName.message as "minLength")}
                  </FieldError>
                ) : null}
              </Field>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field data-invalid={Boolean(form.formState.errors.phone)}>
                  <FieldLabel htmlFor="reg-phone">
                    {isAr ? "رقم الموبايل" : "Mobile Number"}{" "}
                    <span className="text-destructive">*</span>
                  </FieldLabel>
                  <Input
                    id="reg-phone"
                    dir="ltr"
                    placeholder="01XXXXXXXXX"
                    {...form.register("phone")}
                  />
                  {form.formState.errors.phone?.message ? (
                    <FieldError>
                      {tv(form.formState.errors.phone.message as "invalidPhone")}
                    </FieldError>
                  ) : null}
                </Field>

                <Field data-invalid={Boolean(form.formState.errors.email)}>
                  <FieldLabel htmlFor="reg-email">
                    {isAr ? "البريد الإلكتروني (اختياري)" : "Email (Optional)"}
                  </FieldLabel>
                  <Input
                    id="reg-email"
                    type="email"
                    dir="ltr"
                    placeholder="name@domain.com"
                    {...form.register("email")}
                  />
                  {form.formState.errors.email?.message ? (
                    <FieldError>
                      {tv(form.formState.errors.email.message as "invalidEmail")}
                    </FieldError>
                  ) : null}
                </Field>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field data-invalid={Boolean(form.formState.errors.password)}>
                  <FieldLabel htmlFor="reg-pass">
                    {isAr ? "كلمة المرور" : "Password"}{" "}
                    <span className="text-destructive">*</span>
                  </FieldLabel>
                  <div className="relative">
                    <Input
                      id="reg-pass"
                      type={showPass ? "text" : "password"}
                      className="pe-10"
                      placeholder={isAr ? "8 أحرف على الأقل" : "At least 8 characters"}
                      {...form.register("password")}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label="Toggle password"
                      onClick={() => setShowPass((v) => !v)}
                      className="absolute top-1/2 inset-e-2 -translate-y-1/2 text-muted-foreground"
                    >
                      {showPass ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </Button>
                  </div>
                  {form.formState.errors.password?.message ? (
                    <FieldError>
                      {tv(form.formState.errors.password.message as "passwordMin")}
                    </FieldError>
                  ) : null}
                </Field>

                <Field
                  data-invalid={Boolean(form.formState.errors.confirmPassword)}
                >
                  <FieldLabel htmlFor="reg-confirm">
                    {isAr ? "تأكيد كلمة المرور" : "Confirm Password"}{" "}
                    <span className="text-destructive">*</span>
                  </FieldLabel>
                  <div className="relative">
                    <Input
                      id="reg-confirm"
                      type={showConfirm ? "text" : "password"}
                      className="pe-10"
                      placeholder={isAr ? "أعد كتابة كلمة المرور" : "Re-enter password"}
                      {...form.register("confirmPassword")}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label="Toggle confirm password"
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
                  {form.formState.errors.confirmPassword?.message ? (
                    <FieldError>
                      {tv(
                        form.formState.errors.confirmPassword
                          .message as "passwordsMismatch"
                      )}
                    </FieldError>
                  ) : null}
                </Field>
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-start gap-2.5">
                  <Checkbox
                    id="reg-terms"
                    checked={agreeTerms}
                    onCheckedChange={(v) => {
                      setAgreeTerms(Boolean(v));
                      setTermsError("");
                    }}
                    className="mt-0.5"
                  />
                  <Label
                    htmlFor="reg-terms"
                    className="cursor-pointer text-xs leading-5 font-normal text-muted-foreground"
                  >
                    {isAr ? (
                      <>
                        أوافق على{" "}
                        <Link
                          href="/terms"
                          className="font-semibold text-info hover:underline"
                        >
                          الشروط والأحكام
                        </Link>{" "}
                        و
                        <Link
                          href="/privacy"
                          className="font-semibold text-info hover:underline"
                        >
                          سياسة الخصوصية
                        </Link>{" "}
                        الخاصة بصيدليات آل عمران.
                      </>
                    ) : (
                      <>
                        I agree to Al-Omran Pharmacy&apos;s{" "}
                        <Link
                          href="/terms"
                          className="font-semibold text-info hover:underline"
                        >
                          Terms &amp; Conditions
                        </Link>{" "}
                        and{" "}
                        <Link
                          href="/privacy"
                          className="font-semibold text-info hover:underline"
                        >
                          Privacy Policy
                        </Link>
                        .
                      </>
                    )}
                  </Label>
                </div>
                {termsError ? (
                  <p className="text-xs font-medium text-destructive">
                    {termsError}
                  </p>
                ) : null}
              </div>

              <Button
                type="submit"
                size="lg"
                variant="default"
                className="w-full font-bold"
              >
                {isAr ? "إنشاء الحساب" : "Create Account"}
              </Button>
            </FieldGroup>
          </form>

          <Separator />

          <p className="text-center text-sm text-muted-foreground">
            {isAr ? "لديك حساب بالفعل؟ " : "Already have an account? "}
            <Link
              href="/auth/sign-in"
              className="font-bold text-info hover:underline"
            >
              {isAr ? "تسجيل الدخول" : "Sign In"}
            </Link>
          </p>
        </Card>

        <AuthBenefitsCard isAr={isAr} />
      </div>
    </div>
  );
}

export function ForgotPasswordView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const router = useRouter();
  const [identifier, setIdentifier] = React.useState("");

  return (
    <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-10">
      <PageBreadcrumb
        items={[
          { label: isAr ? "الرئيسية" : "Home", href: "/" },
          { label: isAr ? "استعادة كلمة المرور" : "Forgot Password" },
        ]}
      />

      {/* Exact 2-column split card matching Figma 1:21014 (fig_forgot.png) */}
      <Card className="mx-auto grid max-w-5xl grid-cols-1 gap-0 overflow-hidden rounded-2xl border border-border bg-card p-0 shadow-xs lg:grid-cols-12">
        {/* Form Side (7 cols) */}
        <div className="flex flex-col justify-center gap-6 p-6 sm:p-10 lg:col-span-7">
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl leading-8 font-bold text-primary lg:text-[32px] lg:leading-10">
              {isAr ? "استعادة كلمة المرور" : "Forgot Password"}
            </h1>
            <p className="text-sm leading-5.5 text-muted-foreground">
              {isAr
                ? "أدخل رقم الموبايل أو البريد الإلكتروني المسجل لدينا وسنرسل لك رمز تحقق لإعادة تعيين كلمة المرور."
                : "Enter your registered mobile number or email and we will send a verification code to reset your password."}
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const value = identifier.trim();
              if (!egyptianPhoneRegex.test(value) && !/^\S+@\S+\.\S+$/.test(value)) {
                toast.error(
                  isAr ? "اكتب رقم موبايل مصري أو بريد إلكتروني صحيح" : "Enter a valid Egyptian mobile or email"
                );
                return;
              }
              toast.success(
                isAr ? "تم إرسال رمز التحقق" : "Verification code sent"
              );
              router.push("/auth/otp");
            }}
            className="flex flex-col gap-5"
          >
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="forgot-id" className="font-semibold text-primary">
                {isAr ? "رقم الموبايل أو البريد الإلكتروني" : "Mobile or Email"}{" "}
                <span className="text-destructive">*</span>
              </Label>
              <Input
                id="forgot-id"
                dir="ltr"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="01XXXXXXXXX / name@domain.com"
                required
                className="h-11"
              />
            </div>

            <Button type="submit" size="lg" className="w-full gap-2 font-bold">
              <span>{isAr ? "إرسال رمز التحقق" : "Send Verification Code"}</span>
              <Send className="size-4" />
            </Button>
          </form>

          <Separator />

          <Link
            href="/auth/sign-in"
            className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-primary hover:text-info hover:underline"
          >
            <ArrowRight className="size-4 ltr:rotate-180" />
            <span>{isAr ? "العودة إلى تسجيل الدخول" : "Back to Sign In"}</span>
          </Link>
        </div>

        {/* Visual Trust Side (5 cols) */}
        <div className="flex flex-col justify-between gap-6 bg-secondary/60 p-6 sm:p-8 lg:col-span-5">
          <div className="flex flex-col gap-2">
            <Badge
              variant="outline"
              className="w-fit gap-1.5 bg-card text-primary"
            >
              <ShieldCheck className="size-3.5 text-info" />
              <span>{isAr ? "حماية الحساب" : "Account Protection"}</span>
            </Badge>
            <h2 className="text-xl leading-7 font-bold text-primary">
              {isAr ? "استعادة آمنة وسريعة" : "Safe & Fast Recovery"}
            </h2>
            <p className="text-sm leading-5.5 text-muted-foreground">
              {isAr
                ? "نحافظ على سرية بياناتك الطبية وطلباتك عبر رمز تحقق مؤقت."
                : "We protect your medical records and orders using a temporary verification code."}
            </p>
          </div>

          <div className="relative aspect-4/3 w-full overflow-hidden rounded-2xl border border-border bg-card">
            <Image
              src="/images/auth-lock.webp"
              alt={isAr ? "حماية وأمان حساب صيدليات آل عمران" : "Al-Omran account security"}
              fill
              sizes="(min-width: 1024px) 380px, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </Card>
    </div>
  );
}

export function OtpVerificationView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const router = useRouter();
  const [digits, setDigits] = React.useState<string[]>(["", "", "", "", "", ""]);
  const [error, setError] = React.useState("");
  const [secondsLeft, setSecondsLeft] = React.useState(45);
  const inputRefs = React.useRef<Array<HTMLInputElement | null>>([]);

  React.useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  const handleDigitChange = (index: number, raw: string) => {
    setError("");
    const cleaned = raw.replace(/\D/g, "");
    if (!cleaned) {
      setDigits((prev) => prev.map((d, i) => (i === index ? "" : d)));
      return;
    }
    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, 6).split("");
      setDigits((prev) => prev.map((_, i) => pasted[i] ?? ""));
      const focusIdx = Math.min(pasted.length, 5);
      inputRefs.current[focusIdx]?.focus();
      return;
    }
    setDigits((prev) => prev.map((d, i) => (i === index ? cleaned : d)));
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = digits.join("");
    const res = otpSchema.safeParse({ code });
    if (!res.success) {
      setError(
        isAr ? "رمز التحقق يجب أن يتكون من 6 أرقام" : "OTP must be 6 digits"
      );
      return;
    }
    toast.success(isAr ? "تم التحقق من الرمز بنجاح" : "Code verified");
    router.push("/auth/reset-password");
  };

  const formattedTime = `00:${String(secondsLeft).padStart(2, "0")}`;

  return (
    <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-10">
      <PageBreadcrumb
        items={[
          { label: isAr ? "الرئيسية" : "Home", href: "/" },
          { label: isAr ? "استعادة كلمة المرور" : "Recovery", href: "/auth/forgot-password" },
          { label: isAr ? "التحقق من الرمز" : "OTP Verification" },
        ]}
      />

      {/* 3-Step Indicator matching Figma 1:21189 (fig_otp.png) */}
      <div className="mx-auto mb-6 flex max-w-xl items-center justify-between gap-2 rounded-xl border border-border bg-card px-4 py-3 text-xs font-semibold">
        <div className="flex items-center gap-2 text-success">
          <span className="flex size-6 items-center justify-center rounded-full bg-success-soft text-success">
            <Check className="size-3.5" />
          </span>
          <span>{isAr ? "1. الحساب" : "1. Account"}</span>
        </div>
        <span className="h-px flex-1 bg-border" />
        <div className="flex items-center gap-2 text-primary">
          <span className="flex size-6 items-center justify-center rounded-full bg-primary text-[11px] text-primary-foreground">
            2
          </span>
          <span>{isAr ? "2. التحقق" : "2. Verify"}</span>
        </div>
        <span className="h-px flex-1 bg-border" />
        <div className="flex items-center gap-2 text-muted-foreground">
          <span className="flex size-6 items-center justify-center rounded-full border border-border text-[11px]">
            3
          </span>
          <span>{isAr ? "3. كلمة المرور" : "3. Password"}</span>
        </div>
      </div>

      {/* Main OTP Card */}
      <Card className="mx-auto max-w-xl gap-6 rounded-2xl border border-border bg-card p-6 sm:p-10">
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
            <KeyRound className="size-6" />
          </span>
          <h1 className="text-2xl leading-8 font-bold text-primary">
            {isAr ? "تأكيد رمز التحقق" : "Verify OTP Code"}
          </h1>
          <p className="max-w-md text-sm leading-5.5 text-muted-foreground">
            {isAr
              ? "أدخل الرمز المكون من 6 أرقام المرسل إلى رقم الموبايل المسجل لديك."
              : "Enter the 6-digit verification code sent to your registered mobile number."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* 6 Separate Digit Inputs matching Figma fig_otp.png */}
          <div dir="ltr" className="grid grid-cols-6 gap-2 sm:gap-3">
            {digits.map((digit, index) => (
              <Input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                autoComplete={index === 0 ? "one-time-code" : "off"}
                maxLength={6}
                value={digit}
                aria-label={`Digit ${index + 1}`}
                onChange={(e) => handleDigitChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className="h-13 px-0 text-center font-mono text-xl font-bold text-primary"
              />
            ))}
          </div>

          {error ? (
            <p className="text-center text-xs font-medium text-destructive">
              {error}
            </p>
          ) : null}

          {/* Countdown Resend Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-background px-4 py-2.5 text-xs">
            <span className="text-muted-foreground">
              {isAr ? "لم يصلك الرمز؟" : "Didn't receive the code?"}
            </span>
            {secondsLeft > 0 ? (
              <span className="font-mono font-semibold text-primary tabular-nums">
                {isAr
                  ? `إعادة الإرسال خلال ${formattedTime}`
                  : `Resend in ${formattedTime}`}
              </span>
            ) : (
              <Button
                type="button"
                variant="link"
                size="xs"
                className="h-auto gap-1 p-0 font-semibold text-info"
                onClick={() => {
                  setSecondsLeft(45);
                  toast.success(
                    isAr ? "تم إعادة إرسال رمز التحقق" : "Code resent"
                  );
                }}
              >
                <RefreshCw className="size-3.5" />
                <span>{isAr ? "إعادة إرسال الرمز" : "Resend Code"}</span>
              </Button>
            )}
          </div>

          <Button type="submit" size="lg" className="w-full font-bold">
            {isAr ? "تأكيد الرمز" : "Confirm Code"}
          </Button>
        </form>

        <Separator />

        <div className="flex justify-center">
          <Link
            href="/auth/forgot-password"
            className="text-sm font-semibold text-info hover:underline"
          >
            {isAr ? "تغيير رقم الموبايل" : "Change mobile number"}
          </Link>
        </div>
      </Card>
    </div>
  );
}

export function ResetPasswordView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [showPass, setShowPass] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);
  const [error, setError] = React.useState("");
  const [done, setDone] = React.useState(false);

  const hasMinLen = password.length >= 8;
  const hasMixedAndDigit =
    /[a-z]/.test(password) && /[A-Z]/.test(password) && /\d/.test(password);
  const noSequence =
    password.length > 0 &&
    !/(0123|1234|2345|3456|4567|5678|6789|0000|1111)/.test(password);

  if (done) {
    return (
      <div className="mx-auto max-w-330 px-4 py-12 sm:px-8">
        <Card className="mx-auto max-w-md items-center gap-4 rounded-2xl border border-border bg-card p-8 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-success-soft text-success">
            <CheckCircle2 className="size-8" />
          </span>
          <h1 className="text-xl font-bold text-primary">
            {isAr
              ? "تم تحديث كلمة المرور بنجاح"
              : "Password Updated Successfully"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isAr
              ? "يمكنك الآن تسجيل الدخول باستخدام كلمة المرور الجديدة."
              : "You can now sign in with your new password."}
          </p>
          <Button asChild variant="default" className="w-full font-bold">
            <Link href="/auth/sign-in">
              {isAr ? "تسجيل الدخول الآن" : "Sign In Now"}
            </Link>
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-10">
      <PageBreadcrumb
        items={[
          { label: isAr ? "الرئيسية" : "Home", href: "/" },
          { label: isAr ? "تعيين كلمة مرور جديدة" : "Reset Password" },
        ]}
      />

      {/* Exact 2-column split card matching Figma 1:21591 (fig_reset.png) */}
      <Card className="mx-auto grid max-w-5xl grid-cols-1 gap-0 overflow-hidden rounded-2xl border border-border bg-card p-0 shadow-xs lg:grid-cols-12">
        {/* Form Side (7 cols) */}
        <div className="flex flex-col justify-center gap-6 p-6 sm:p-10 lg:col-span-7">
          <div className="flex items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
              <KeyRound className="size-5" />
            </span>
            <div className="flex flex-col gap-1">
              <h1 className="text-2xl leading-8 font-bold text-primary lg:text-[32px] lg:leading-10">
                {isAr ? "تعيين كلمة مرور جديدة" : "Set New Password"}
              </h1>
              <p className="text-sm text-muted-foreground">
                {isAr
                  ? "اختر كلمة مرور قوية لحماية حسابك وطلباتك في صيدليات آل عمران."
                  : "Choose a strong password to protect your Al-Omran account and orders."}
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setError("");
              if (!hasMinLen) {
                setError(
                  isAr
                    ? "كلمة المرور يجب ألا تقل عن 8 أحرف"
                    : "Password must be at least 8 characters"
                );
                return;
              }
              if (password !== confirmPassword) {
                setError(
                  isAr
                    ? "كلمتا المرور غير متطابقتين"
                    : "Passwords do not match"
                );
                return;
              }
              setDone(true);
            }}
            className="flex flex-col gap-4"
            noValidate
          >
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="reset-new" className="font-semibold text-primary">
                {isAr ? "كلمة المرور الجديدة" : "New Password"}{" "}
                <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <Input
                  id="reset-new"
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setError("");
                    setPassword(e.target.value);
                  }}
                  placeholder={isAr ? "أدخل كلمة المرور الجديدة" : "Enter new password"}
                  className="h-11 pe-10"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Toggle new password"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute top-1/2 inset-e-2 -translate-y-1/2 text-muted-foreground"
                >
                  {showPass ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </Button>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="reset-confirm" className="font-semibold text-primary">
                {isAr ? "تأكيد كلمة المرور الجديدة" : "Confirm New Password"}{" "}
                <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <Input
                  id="reset-confirm"
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => {
                    setError("");
                    setConfirmPassword(e.target.value);
                  }}
                  placeholder={
                    isAr ? "أعد كتابة كلمة المرور الجديدة" : "Re-enter new password"
                  }
                  className="h-11 pe-10"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Toggle confirm password"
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

            {error ? (
              <p className="text-xs font-medium text-destructive">{error}</p>
            ) : null}

            <Button type="submit" size="lg" className="mt-1 w-full gap-2 font-bold">
              <span>
                {isAr ? "حفظ كلمة المرور الجديدة" : "Save New Password"}
              </span>
              <Check className="size-4" />
            </Button>
          </form>
        </div>

        {/* Visual + Live Password Requirements Side (5 cols) */}
        <div className="flex flex-col justify-between gap-5 bg-secondary/50 p-6 sm:p-8 lg:col-span-5">
          <div className="relative aspect-4/3 w-full overflow-hidden rounded-2xl border border-border bg-card">
            <Image
              src="/images/auth-lock.webp"
              alt={isAr ? "حماية كلمة المرور" : "Password protection"}
              fill
              sizes="(min-width: 1024px) 380px, 100vw"
              className="object-cover"
            />
          </div>

          <div className="flex flex-col gap-2.5 rounded-xl border border-border bg-card p-4">
            <p className="text-xs font-bold text-primary">
              {isAr ? "متطلبات كلمة المرور:" : "Password requirements:"}
            </p>
            <ul className="flex flex-col gap-2 text-xs">
              <li
                className={`flex items-center gap-2 ${
                  hasMinLen ? "font-medium text-success" : "text-muted-foreground"
                }`}
              >
                {hasMinLen ? (
                  <CheckCircle2 className="size-4 shrink-0" />
                ) : (
                  <Circle className="size-4 shrink-0" />
                )}
                <span>{isAr ? "8 أحرف على الأقل" : "At least 8 characters"}</span>
              </li>
              <li
                className={`flex items-center gap-2 ${
                  hasMixedAndDigit
                    ? "font-medium text-success"
                    : "text-muted-foreground"
                }`}
              >
                {hasMixedAndDigit ? (
                  <CheckCircle2 className="size-4 shrink-0" />
                ) : (
                  <Circle className="size-4 shrink-0" />
                )}
                <span>
                  {isAr
                    ? "حرف كبير وصغير ورقم واحد على الأقل"
                    : "Uppercase, lowercase & at least one digit"}
                </span>
              </li>
              <li
                className={`flex items-center gap-2 ${
                  noSequence
                    ? "font-medium text-success"
                    : "text-muted-foreground"
                }`}
              >
                {noSequence ? (
                  <CheckCircle2 className="size-4 shrink-0" />
                ) : (
                  <Circle className="size-4 shrink-0" />
                )}
                <span>
                  {isAr
                    ? "تجنب استخدام أرقام متسلسلة"
                    : "Avoid sequential digits"}
                </span>
              </li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
