"use client";

import * as React from "react";
import {
  Activity,
  ArrowLeft,
  FileSpreadsheet,
  MapPin,
  PackageSearch,
  Search,
  SearchX,
  ShieldCheck,
  Truck,
  UserPlus,
} from "lucide-react";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { useStorefront } from "@/components/shared/storefront-context";
import { OrderStatusBadge } from "@/features/orders/order-status-badge";
import { formatDate } from "@/lib/format-date";
import type { Locale, Order } from "@/types/domain";

export function TrackOrderView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const { orders } = useStorefront();

  const [orderNumber, setOrderNumber] = React.useState("ALM-2026-1041");
  const [phone, setPhone] = React.useState("01012345678");
  const [otp, setOtp] = React.useState("123456");
  const [error, setError] = React.useState("");
  const [notFound, setNotFound] = React.useState(false);
  const [foundOrder, setFoundOrder] = React.useState<Order | null>(null);

  const handleSendCode = () => {
    if (!/^01[0125][0-9]{8}$/.test(phone.trim())) {
      setError(
        isAr ? "أدخل رقم موبايل مصري صحيح لإرسال الرمز." : "Enter a valid Egyptian mobile to receive the code."
      );
      return;
    }
    setError("");
    toast.success(isAr ? "تم إرسال رمز التحقق (تجريبي)" : "Verification code sent (demo)");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotFound(false);
    setFoundOrder(null);

    const cleanNum = orderNumber.trim().replace(/^#/, "");
    if (!cleanNum || !/^01[0125][0-9]{8}$/.test(phone.trim()) || otp.trim().length < 4) {
      setError(
        isAr
          ? "يرجى إدخال رقم مرجع الطلب، رقم موبايل مصري صحيح، ورمز التحقق الأمني."
          : "Please enter order reference, valid Egyptian phone, and security OTP."
      );
      return;
    }

    const match = orders.find(
      (o) =>
        o.orderNumber.toLowerCase() === cleanNum.toLowerCase() &&
        o.phone === phone.trim()
    );

    if (!match) {
      setNotFound(true);
      return;
    }

    setFoundOrder(match);
  };

  return (
    <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-10">
      <PageBreadcrumb
        items={[
          { label: isAr ? "الرئيسية" : "Home", href: "/" },
          { label: isAr ? "تتبع طلبك كزائر" : "Guest Order Tracking" },
        ]}
      />

      {/* Exact 7 + 5 Split matching Figma 1:14852 */}
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Start 7 Cols: White Form Card */}
        <Card className="gap-5 rounded-2xl border border-border bg-card p-6 sm:p-8 lg:col-span-7">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-2">
              <Badge variant="secondary" className="w-fit gap-1.5 text-primary">
                <PackageSearch className="size-3.5" />
                <span>{isAr ? "متابعة فورية بدون تسجيل دخول" : "Instant tracking without sign-in"}</span>
              </Badge>
              <h1 className="text-2xl leading-8 font-bold text-primary lg:text-[32px] lg:leading-10">
                {isAr ? "تتبع طلبك كزائر" : "Track Your Order as Guest"}
              </h1>
              <p className="text-sm leading-6 text-muted-foreground">
                {isAr
                  ? "أدخل رقم مرجع الطلب ورقم الموبايل المسجل بالطلب للتحقق وعرض حالة طلبك."
                  : "Enter your order reference and registered mobile number to check live order status."}
              </p>
            </div>
            <span className="hidden size-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary sm:flex">
              <Truck className="size-6" />
            </span>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="trk-num">
                  {isAr ? "رقم مرجع الطلب" : "Order Reference"}{" "}
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="trk-num"
                  dir="ltr"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder="#ALM-2026-1041"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="trk-phone">
                  {isAr ? "رقم الموبايل المسجل" : "Registered Mobile"}{" "}
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="trk-phone"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                />
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-info-border bg-info-soft px-4 py-3 text-xs leading-5 text-primary">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-info" />
              <span>
                {isAr
                  ? "لحماية خصوصيتك، يتم إرسال رمز تحقق أمني إلى رقم الموبايل المسجل قبل عرض تفاصيل الطلب."
                  : "For your privacy, a security code is sent to your registered mobile before displaying order details."}
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="trk-otp">
                {isAr ? "رمز التحقق الأمني" : "Security Verification Code"}{" "}
                <span className="text-destructive">*</span>
              </Label>
              <div className="flex gap-2">
                <Input
                  id="trk-otp"
                  dir="ltr"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="••••••"
                  className="font-mono tracking-widest"
                />
                <Button type="button" variant="outline" onClick={handleSendCode}>
                  {isAr ? "إرسال الرمز" : "Send code"}
                </Button>
              </div>
            </div>

            <Button type="submit" variant="default" size="lg" className="mt-1 w-full gap-2 font-bold">
              <span>{isAr ? "تحقق وعرض تفاصيل الطلب" : "Verify & View Order Details"}</span>
              <Search className="size-4" />
            </Button>
          </form>

          {error ? (
            <Alert variant="destructive">
              <AlertTitle>{isAr ? "بيانات غير صحيحة" : "Validation Error"}</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          {notFound ? (
            <Alert variant="warning">
              <SearchX />
              <AlertTitle>{isAr ? "لم يتم العثور على الطلب" : "Order Not Found"}</AlertTitle>
              <AlertDescription>
                {isAr
                  ? "تأكد من رقم المرجع ورقم الموبايل أو تواصل مع خدمة العملاء."
                  : "Please verify your reference & phone number or contact support."}
              </AlertDescription>
            </Alert>
          ) : null}
        </Card>

        {/* End 5 Cols: Deep Navy Info Card matching Figma 1:14852 */}
        <Card className="justify-between gap-6 rounded-2xl border-0 bg-brand-navy p-6 text-white sm:p-8 lg:col-span-5">
          <div className="flex flex-col gap-5">
            <Badge
              variant="outline"
              className="w-fit gap-1.5 border-white/20 bg-white/10 px-3 py-1 text-xs text-white"
            >
              <MapPin className="size-3.5 text-accent" />
              <span>{isAr ? "التوصيل داخل مدينة السويس" : "Delivery inside Suez City"}</span>
            </Badge>

            <h2 className="text-xl font-bold">
              {isAr ? "ماذا ستشاهد بعد التحقق؟" : "What you'll see after verification"}
            </h2>

            <ul className="flex flex-col gap-4">
              <li className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-accent">
                  <Activity className="size-4.5" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-bold">
                    {isAr ? "مراحل تجهيز الطلب لحظيًا" : "Live order milestones"}
                  </span>
                  <span className="text-xs leading-5 text-white/75">
                    {isAr
                      ? "من مراجعة الصيدلي وحتى خروج المندوب للتوصيل."
                      : "From pharmacist review to courier dispatch."}
                  </span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-accent">
                  <FileSpreadsheet className="size-4.5" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-bold">
                    {isAr ? "ملخص الفاتورة وطريقة الدفع" : "Invoice & payment summary"}
                  </span>
                  <span className="text-xs leading-5 text-white/75">
                    {isAr
                      ? "الدفع عند الاستلام أو بالبطاقة البنكية (فيزا / ماستركارد)."
                      : "Cash on delivery or Visa / Mastercard."}
                  </span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-accent">
                  <UserPlus className="size-4.5" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-bold">
                    {isAr ? "تحويل الطلب لحساب شخصي" : "Save order to personal account"}
                  </span>
                  <span className="text-xs leading-5 text-white/75">
                    {isAr
                      ? "احفظ بياناتك لطلباتك القادمة بضغطة واحدة إذا رغبت."
                      : "Save your details for one-click future orders."}
                  </span>
                </div>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-3">
            <Separator className="bg-white/15" />
            <div className="flex items-center justify-between text-xs text-white/80">
              <span>{isAr ? "تحتاج مساعدة في طلبك؟" : "Need help with your order?"}</span>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1 font-bold text-white hover:underline"
              >
                <span>{isAr ? "تواصل معنا" : "Contact Us"}</span>
                <ArrowLeft className="size-3.5 ltr:rotate-180" />
              </Link>
            </div>
          </div>
        </Card>
      </div>

      {/* Matched Order Result */}
      {foundOrder ? (
        <Card className="mx-auto mt-6 max-w-5xl gap-4 rounded-xl border border-border bg-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-muted-foreground">{isAr ? "رقم الطلب" : "Order Reference"}</p>
              <h2 className="font-mono text-xl font-bold text-primary">#{foundOrder.orderNumber}</h2>
            </div>
            <OrderStatusBadge status={foundOrder.status} locale={locale} />
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
            <div>
              <span className="text-xs text-muted-foreground">{isAr ? "التاريخ" : "Date"}</span>
              <p className="font-semibold">{formatDate(foundOrder.createdAt, locale)}</p>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">{isAr ? "المنطقة" : "District"}</span>
              <p className="font-semibold">{foundOrder.deliveryDistrict[locale]}</p>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">{isAr ? "الإجمالي" : "Total"}</span>
              <p className="font-bold text-primary tabular-nums">
                {foundOrder.total.toFixed(2)} {isAr ? "ج.م" : "EGP"}
              </p>
            </div>
          </div>
          <Button asChild variant="default" className="w-fit">
            <Link href={`/orders/${foundOrder.orderNumber}`}>
              {isAr ? "عرض تفاصيل الطلب كاملة" : "View Full Order Details"}
            </Link>
          </Button>
        </Card>
      ) : null}
    </div>
  );
}
