"use client";

import * as React from "react";
import Image from "next/image";
import { useSession } from "next-auth/react";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  Headset,
  MapPin,
  ShieldCheck,
  Truck,
  User,
  Wallet,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { EmptyStateCard } from "@/components/shared/empty-state-card";
import { useStorefront } from "@/components/shared/storefront-context";
import { SEED_PRODUCTS, SEED_SUEZ_DISTRICTS } from "@/data/seed";
import { checkoutSchema } from "@/lib/validators";
import type { Locale, Order } from "@/types/domain";

export function CheckoutView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const tc = useTranslations("common");
  const { status: authStatus } = useSession();
  const isGuest = authStatus !== "authenticated";
  const { cartItems, cartCount, addresses, addAddress, placeOrder, clearCart } =
    useStorefront();
  const [savedAddressId, setSavedAddressId] = React.useState("");

  const [fullName, setFullName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [district, setDistrict] = React.useState("حي فيصل");
  const [street, setStreet] = React.useState("");
  const [building, setBuilding] = React.useState("");
  const [floor, setFloor] = React.useState("");
  const [apartment, setApartment] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [saveAddress, setSaveAddress] = React.useState(true);
  const [agreed, setAgreed] = React.useState(true);
  const [paymentMethod, setPaymentMethod] = React.useState<"cash_on_delivery" | "card">("cash_on_delivery");
  const [error, setError] = React.useState("");
  const [confirmedOrder, setConfirmedOrder] = React.useState<Order | null>(null);

  const enrichedItems = cartItems
    .map((item) => {
      const product = SEED_PRODUCTS.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotal = enrichedItems.reduce(
    (sum, i) => sum + i.product.price * i.quantity,
    0
  );
  const specialItems = enrichedItems.filter(
    (i) => i.product.fulfillmentType !== "standard"
  );
  const requiresRx = specialItems.length > 0;
  const missingRxItems = enrichedItems.filter(
    (i) =>
      i.product.fulfillmentType === "prescription_required" &&
      !i.prescriptionUploaded
  );

  const applySavedAddress = (id: string) => {
    const saved = addresses.find((a) => a.id === id);
    if (!saved) return;
    setSavedAddressId(id);
    setDistrict(saved.district.ar);
    setStreet(saved.street);
    setBuilding(saved.building);
    setFloor(saved.floor ?? "");
    setApartment(saved.apartment ?? "");
    setPhone(saved.phone);
    setSaveAddress(false);
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const parsed = checkoutSchema.safeParse({
      fullName,
      phone,
      email: email.trim(),
      street,
      building,
    });
    if (!parsed.success || !agreed) {
      setError(
        isAr
          ? "يرجى إكمال الاسم، رقم موبايل مصري صحيح، اسم الشارع ورقم العقار، بريد صحيح (إن وُجد)، والموافقة على الشروط والأحكام."
          : "Please complete name, valid phone, street, building number, a valid email if any, and agree to terms."
      );
      return;
    }
    if (missingRxItems.length > 0) {
      setError(
        isAr
          ? "أرفق الروشتة من سلة التسوق للمنتجات التي تُصرف بروشتة قبل إتمام الطلب."
          : "Attach a prescription from the cart for prescription-only items before placing the order."
      );
      return;
    }
    if (!isGuest && saveAddress) {
      const districtName =
        SEED_SUEZ_DISTRICTS.find((d) => d.ar === district) ?? SEED_SUEZ_DISTRICTS[0];
      addAddress({
        label: { ar: street.trim(), en: street.trim() },
        district: districtName,
        street: street.trim(),
        building: building.trim(),
        floor: floor.trim() || undefined,
        apartment: apartment.trim() || undefined,
        phone: phone.trim(),
        isDefault: false,
      });
    }

    const created = placeOrder({
      status: requiresRx ? "pending_review" : "processing",
      total: subtotal,
      deliveryFee: 0,
      currency: "EGP",
      itemsCount: cartCount,
      deliveryDistrict: { ar: `${district} — السويس`, en: `${district} — Suez` },
      addressLine: `${street}، عقار ${building}${floor ? `، الدور ${floor}` : ""}${apartment ? `، شقة ${apartment}` : ""}`,
      phone: phone.trim(),
      customerName: fullName.trim(),
      email: email.trim() || undefined,
      deliveryNotes: notes.trim() || undefined,
      paymentMethod,
      requiresPrescription: requiresRx,
      items: enrichedItems.map((i) => ({
        productId: i.product.id,
        name: i.product.name,
        quantity: i.quantity,
        price: i.product.price,
        imageUrl: i.product.imageUrl,
        prescriptionFileName: i.prescriptionFileName,
        pharmacistNotes: i.pharmacistNotes,
      })),
    });

    clearCart();
    setConfirmedOrder(created);
    toast.success(isAr ? "تم تأكيد طلبك بنجاح" : "Your order is confirmed");
  };

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-8">
        <Card className="items-center gap-5 rounded-xl border border-border bg-card p-8 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-success-soft text-success">
            <CheckCircle2 className="size-9" />
          </span>
          <div className="flex flex-col gap-1.5">
            <h1 className="text-2xl font-bold text-primary">
              {confirmedOrder.requiresPrescription
                ? isAr
                  ? "تم تسجيل طلبك — قيد مراجعة الصيدلي"
                  : "Order Recorded — Pending Pharmacist Review"
                : isAr
                  ? "تم تأكيد طلبك بنجاح!"
                  : "Order Confirmed!"}
            </h1>
            <p className="font-mono text-sm font-semibold text-muted-foreground">
              #{confirmedOrder.orderNumber}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button asChild variant="default">
              <Link href={`/orders/${confirmedOrder.orderNumber}`}>
                {isAr ? "عرض تفاصيل الطلب" : "View Order Details"}
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/">{isAr ? "العودة للرئيسية" : "Back to Home"}</Link>
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-8">
      {/* Breadcrumb + 3-Step Indicator matching Figma 1:11189 */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <PageBreadcrumb
          items={[
            { label: isAr ? "الرئيسية" : "Home", href: "/" },
            { label: isAr ? "سلة التسوق" : "Cart", href: "/cart" },
            { label: isAr ? "إتمام الطلب" : "Checkout" },
          ]}
        />
        <div className="hidden items-center gap-3 text-xs font-semibold sm:flex">
          <span className="flex items-center gap-1.5 text-success">
            <CheckCircle2 className="size-4" />
            <span>{isAr ? "سلة التسوق" : "Cart"}</span>
          </span>
          <span className="text-border">—</span>
          <span className="flex items-center gap-1.5 text-primary">
            <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[11px] text-primary-foreground">
              2
            </span>
            <span>{isAr ? "إتمام الطلب" : "Checkout"}</span>
          </span>
          <span className="text-border">—</span>
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span className="flex size-5 items-center justify-center rounded-full border border-border text-[11px]">
              3
            </span>
            <span>{isAr ? "تأكيد الطلب" : "Confirmation"}</span>
          </span>
        </div>
      </div>

      <div className="mb-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-col gap-1">
            <h1 className="max-lg:sr-only text-2xl leading-8 font-bold text-primary lg:text-[32px] lg:leading-10">
              {isAr ? "إتمام الطلب" : "Checkout"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isAr
                ? "أكمل بيانات التواصل والتوصيل واختر وسيلة الدفع لتأكيد طلبك."
                : "Complete your contact & delivery details and choose payment method."}
            </p>
          </div>
          {isGuest ? (
            <Badge variant="info" className="lg:hidden">
              {isAr ? "طلب كضيف" : "Guest Order"}
            </Badge>
          ) : null}
        </div>

        {/* Mobile 4-step strip matching mob_checkout.png */}
        <div className="flex items-center justify-between gap-1.5 rounded-xl border border-border bg-card px-3 py-2.5 text-[11px] font-semibold lg:hidden">
          <span className="flex items-center gap-1 text-primary">
            <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">1</span>
            <span>{isAr ? "البيانات" : "Info"}</span>
          </span>
          <span className="flex items-center gap-1 text-muted-foreground">
            <span className="flex size-5 items-center justify-center rounded-full bg-secondary text-[10px]">2</span>
            <span>{isAr ? "العنوان" : "Address"}</span>
          </span>
          <span className="flex items-center gap-1 text-muted-foreground">
            <span className="flex size-5 items-center justify-center rounded-full bg-secondary text-[10px]">3</span>
            <span>{isAr ? "الدفع" : "Payment"}</span>
          </span>
          <span className="flex items-center gap-1 text-muted-foreground">
            <span className="flex size-5 items-center justify-center rounded-full bg-secondary text-[10px]">4</span>
            <span>{isAr ? "المراجعة" : "Review"}</span>
          </span>
        </div>

        {/* Guest info banner on mobile matching mob_checkout.png */}
        {isGuest ? (
          <div className="flex flex-col gap-1.5 rounded-xl border border-info/25 bg-info-soft px-4 py-3 text-xs text-primary lg:hidden">
            <p className="flex items-center gap-2 font-medium">
              <User className="size-4 shrink-0 text-primary" />
              <span>
                {isAr
                  ? "يمكنك إتمام طلبك كضيف دون الحاجة إلى إنشاء حساب."
                  : "You can complete your order as a guest without creating an account."}
              </span>
            </p>
            <Link href="/auth/sign-in" className="w-fit font-semibold text-info underline">
              {isAr ? "لديك حساب؟ تسجيل الدخول (اختياري)" : "Have an account? Sign in (optional)"}
            </Link>
          </div>
        ) : null}
      </div>

      {enrichedItems.length === 0 ? (
        <EmptyStateCard
          icon={<Truck className="size-7" />}
          title={isAr ? "لا توجد منتجات لإتمام الطلب" : "No items to checkout"}
          description={isAr ? "أضف منتجات إلى سلة التسوق أولاً." : "Add items to cart first."}
          actionLabel={isAr ? "تصفح المنتجات" : "Browse Products"}
          actionHref="/categories"
        />
      ) : (
        <form onSubmit={handleConfirm} className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12" noValidate>
          {/* Main 8 Cols */}
          <div className="flex flex-col gap-5 lg:col-span-8">
            {/* 1. Customer Details */}
            <Card className="gap-4 rounded-xl border border-border bg-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-lg font-bold text-primary">
                  <User className="size-5 text-info" />
                  <span>{isAr ? "بيانات العميل" : "Customer Information"}</span>
                </h2>
                <Link
                  href="/auth/sign-in"
                  className="text-xs font-semibold text-info hover:underline"
                >
                  {isAr ? "لديك حساب بالفعل؟ تسجيل الدخول" : "Already have an account? Sign In"}
                </Link>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="chk-name">
                  {isAr ? "الاسم بالكامل" : "Full Name"} <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="chk-name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={isAr ? "أدخل الاسم الثلاثي" : "Enter full name"}
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="chk-phone">
                    {isAr ? "رقم الموبايل" : "Mobile Number"} <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="chk-phone"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                  />
                  <span className="text-[11px] text-muted-foreground">
                    {isAr ? "رقم موبايل مصري للتواصل وتأكيد التوصيل." : "Egyptian mobile for delivery confirmation."}
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="chk-email">
                    {isAr ? "البريد الإلكتروني (اختياري)" : "Email (Optional)"}
                  </Label>
                  <Input
                    id="chk-email"
                    type="email"
                    dir="ltr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                  />
                </div>
              </div>
            </Card>

            {/* 2. Delivery Address */}
            <Card className="gap-4 rounded-xl border border-border bg-card p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-primary">
                <MapPin className="size-5 text-info" />
                <span>{isAr ? "عنوان التوصيل" : "Delivery Address"}</span>
              </h2>

              <div className="rounded-lg border border-info-border bg-info-soft px-4 py-3 text-xs text-primary">
                <p className="flex items-center gap-2 font-bold">
                  <Truck className="size-4 text-info" />
                  <span>{isAr ? "خدمة التوصيل متاحة حاليًا داخل مدينة السويس فقط." : "Delivery is available inside Suez City only."}</span>
                </p>
                <p className="mt-0.5 text-muted-foreground">
                  {isAr ? "سيتم تأكيد رسوم التوصيل أثناء معالجة الطلب." : "Delivery fees are confirmed during order processing."}
                </p>
              </div>

              {!isGuest && addresses.length > 0 ? (
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="chk-saved">
                    {isAr ? "استخدم عنوانًا محفوظًا" : "Use a saved address"}
                  </Label>
                  <Select value={savedAddressId} onValueChange={applySavedAddress}>
                    <SelectTrigger id="chk-saved" className="w-full">
                      <SelectValue placeholder={isAr ? "اختر عنوانًا..." : "Choose an address..."} />
                    </SelectTrigger>
                    <SelectContent>
                      {addresses.map((a) => (
                        <SelectItem key={a.id} value={a.id}>
                          {a.label[locale]} — {a.district[locale]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : null}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label>{isAr ? "المحافظة" : "Governorate"}</Label>
                  <Input value={isAr ? "السويس" : "Suez"} disabled />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="chk-district">
                    {isAr ? "الحي / المنطقة" : "District / Area"} <span className="text-destructive">*</span>
                  </Label>
                  <Select value={district} onValueChange={setDistrict}>
                    <SelectTrigger id="chk-district">
                      <SelectValue />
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
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="chk-street">
                  {isAr ? "اسم الشارع والعنوان بالتفصيل" : "Street & Detailed Address"} <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="chk-street"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder={isAr ? "مثال: شارع الجيش، بجوار..." : "e.g. El-Geish St, near..."}
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="chk-bldg">
                    {isAr ? "رقم العقار" : "Building"} <span className="text-destructive">*</span>
                  </Label>
                  <Input id="chk-bldg" value={building} onChange={(e) => setBuilding(e.target.value)} placeholder="14" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="chk-floor">{isAr ? "الدور (اختياري)" : "Floor"}</Label>
                  <Input id="chk-floor" value={floor} onChange={(e) => setFloor(e.target.value)} placeholder="3" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="chk-apt">{isAr ? "الشقة (اختياري)" : "Apt"}</Label>
                  <Input id="chk-apt" value={apartment} onChange={(e) => setApartment(e.target.value)} placeholder="8" />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="chk-notes">{isAr ? "تعليمات إضافية للتوصيل (اختياري)" : "Delivery Instructions (Optional)"}</Label>
                <Textarea
                  id="chk-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={isAr ? "علامة مميزة أو وقت مفضل للتواصل..." : "Landmark or preferred call time..."}
                />
              </div>

              <div className={isGuest ? "hidden" : "flex items-center gap-2"}>
                <Checkbox
                  id="save-addr"
                  checked={saveAddress}
                  onCheckedChange={(v) => setSaveAddress(Boolean(v))}
                />
                <Label htmlFor="save-addr" className="cursor-pointer text-xs font-normal text-muted-foreground">
                  {isAr ? "حفظ هذا العنوان للطلبات القادمة" : "Save this address for future orders"}
                </Label>
              </div>
            </Card>

            {/* 3. Payment Method */}
            <Card className="gap-4 rounded-xl border border-border bg-card p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-primary">
                <CreditCard className="size-5 text-info" />
                <span>{isAr ? "طريقة الدفع" : "Payment Method"}</span>
              </h2>

              <RadioGroup
                value={paymentMethod}
                onValueChange={(v) => setPaymentMethod(v as "cash_on_delivery" | "card")}
                className="grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                <Label
                  htmlFor="pay-cod"
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${
                    paymentMethod === "cash_on_delivery"
                      ? "border-primary bg-info-soft/50"
                      : "border-border bg-background"
                  }`}
                >
                  <RadioGroupItem value="cash_on_delivery" id="pay-cod" className="mt-1" />
                  <div className="flex flex-1 flex-col gap-0.5">
                    <span className="text-sm font-bold text-primary">
                      {isAr ? "الدفع عند الاستلام" : "Cash on Delivery"}
                    </span>
                    <span className="text-xs font-normal text-muted-foreground">
                      {isAr ? "ادفع نقدًا عند استلام طلبك داخل مدينة السويس." : "Pay cash upon delivery inside Suez."}
                    </span>
                  </div>
                  <Wallet className="size-5 text-primary" />
                </Label>

                <Label
                  htmlFor="pay-visa"
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${
                    paymentMethod === "card"
                      ? "border-primary bg-info-soft/50"
                      : "border-border bg-background"
                  }`}
                >
                  <RadioGroupItem value="card" id="pay-visa" className="mt-1" />
                  <div className="flex flex-1 flex-col gap-0.5">
                    <span className="text-sm font-bold text-primary">
                      {isAr ? "بطاقة فيزا (Visa)" : "Visa Card"}
                    </span>
                    <span className="text-xs font-normal text-muted-foreground">
                      {isAr ? "الدفع الإلكتروني الآمن باستخدام بطاقة فيزا." : "Secure online payment using Visa."}
                    </span>
                  </div>
                  <Badge variant="outline" className="font-mono text-[10px]">VISA</Badge>
                </Label>
              </RadioGroup>
            </Card>

            {/* 4. Rx & Review Status + Terms */}
            {specialItems.length > 0 ? (
              <Card className="gap-3 rounded-xl border border-border bg-card p-6">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 text-lg font-bold text-primary">
                    <ClipboardCheck className="size-5 text-info" />
                    <span>{isAr ? "حالة الروشتة ومراجعة الصيدلي" : "Prescription & Pharmacist Review"}</span>
                  </h2>
                  <Link href="/cart" className="text-xs font-semibold text-info hover:underline">
                    {isAr ? "تعديل المرفقات في سلة التسوق" : "Edit attachments in cart"}
                  </Link>
                </div>
                {specialItems.map(({ product }) => (
                  <div
                    key={product.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-background px-4 py-3 text-sm"
                  >
                    <span className="font-semibold text-foreground">{product.name[locale]}</span>
                    <Badge variant={product.fulfillmentType === "prescription_required" ? "info" : "warning"}>
                      {product.fulfillmentType === "prescription_required"
                        ? missingRxItems.some((i) => i.product.id === product.id)
                          ? isAr
                            ? "الروشتة غير مرفقة"
                            : "Prescription missing"
                          : isAr
                            ? "تم إرفاق الروشتة — قيد التحقق"
                            : "Rx Attached — Pending"
                        : isAr
                          ? "قيد مراجعة الصيدلي"
                          : "Pending Review"}
                    </Badge>
                  </div>
                ))}
              </Card>
            ) : null}

            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="chk-agree"
                  checked={agreed}
                  onCheckedChange={(v) => setAgreed(Boolean(v))}
                />
                <Label htmlFor="chk-agree" className="cursor-pointer text-xs font-normal text-muted-foreground">
                  {isAr ? (
                    <>
                      أقر بصحة البيانات المدخلة وأوافق على{" "}
                      <Link href="/terms" className="font-semibold text-info underline">
                        الشروط والأحكام
                      </Link>{" "}
                      الخاصة بصيدليات آل عمران.
                    </>
                  ) : (
                    <>
                      I confirm the entered details and agree to the{" "}
                      <Link href="/terms" className="font-semibold text-info underline">
                        Terms & Conditions
                      </Link>
                      .
                    </>
                  )}
                </Label>
              </div>

              {error ? <p className="text-xs font-medium text-destructive">{error}</p> : null}

              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" variant="accent" size="lg" className="gap-2 px-8 font-bold">
                  <CheckCircle2 className="size-4" />
                  <span>{isAr ? "إتمام الطلب" : "Place Order"}</span>
                </Button>
                <Button asChild variant="outline" size="lg" className="gap-1.5">
                  <Link href="/cart">
                    <ArrowRight className="size-4 ltr:rotate-180" />
                    <span>{isAr ? "العودة إلى سلة التسوق" : "Back to Cart"}</span>
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          {/* Sticky Summary Sidebar (4 Cols) matching Figma 1:11189 */}
          <aside className="lg:col-span-4">
            <Card className="sticky top-28 gap-4 rounded-xl border border-border bg-card p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-primary">
                  {isAr ? "ملخص الطلب" : "Order Summary"}
                </h2>
                <Badge variant="secondary">{cartCount} {isAr ? "قطع" : "pcs"}</Badge>
              </div>

              <Separator />

              <div className="flex flex-col gap-3">
                {enrichedItems.map(({ product, quantity }) => (
                  <div key={product.id} className="flex items-center gap-3">
                    <div className="relative size-12 shrink-0 overflow-hidden rounded-md border border-border bg-background">
                      {product.imageUrl ? (
                        <Image
                          src={product.imageUrl}
                          alt={product.name[locale]}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-foreground">
                        {product.name[locale]}
                      </p>
                      <p className="text-[11px] text-muted-foreground tabular-nums">
                        {isAr ? "الكمية:" : "Qty:"} {quantity} × {product.price.toFixed(2)}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-bold text-primary tabular-nums">
                      {(product.price * quantity).toFixed(2)} {tc("currency")}
                    </span>
                  </div>
                ))}
              </div>

              <Separator />

              <div className="flex flex-col gap-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{isAr ? "المجموع الفرعي" : "Subtotal"}</span>
                  <span className="font-semibold tabular-nums">{subtotal.toFixed(2)} {tc("currency")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{isAr ? "رسوم التوصيل (السويس)" : "Delivery (Suez)"}</span>
                  <span className="text-xs text-muted-foreground">{isAr ? "تُؤكد أثناء المعالجة" : "Confirmed on review"}</span>
                </div>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <span className="text-sm font-bold">{isAr ? "الإجمالي قبل التوصيل" : "Total before delivery"}</span>
                <span className="text-xl font-bold text-primary tabular-nums">
                  {subtotal.toFixed(2)} {tc("currency")}
                </span>
              </div>

              <Button type="submit" variant="accent" size="lg" className="w-full gap-2 font-bold">
                <CheckCircle2 className="size-4" />
                <span>{isAr ? "إتمام الطلب" : "Complete Order"}</span>
              </Button>
              <Button asChild variant="outline" size="default" className="w-full">
                <Link href="/cart">{isAr ? "العودة إلى سلة التسوق" : "Return to Cart"}</Link>
              </Button>

              <Separator />

              <ul className="flex flex-col gap-2 text-xs text-muted-foreground">
                <li className="flex items-center gap-2"><ShieldCheck className="size-4 text-success" /><span>{isAr ? "معالجة طلب آمنة وموثوقة" : "Safe & reliable processing"}</span></li>
                <li className="flex items-center gap-2"><ClipboardCheck className="size-4 text-info" /><span>{isAr ? "مراجعة صيدلانية متخصصة عند الحاجة" : "Pharmacist review when needed"}</span></li>
                <li className="flex items-center gap-2"><Headset className="size-4 text-primary" /><span>{isAr ? "دعم العملاء متاح لمتابعة طلبك" : "Support available for follow-up"}</span></li>
              </ul>
            </Card>

            {requiresRx ? (
              <Card className="mt-4 gap-2.5 rounded-xl border border-info/25 bg-info-soft p-5 text-xs text-primary">
                <p className="flex items-center gap-2 text-sm font-bold">
                  <ClipboardCheck className="size-4.5 text-info" />
                  <span>
                    {isAr
                      ? "ملخص حالة الروشتة الطبية"
                      : "Prescription Status Summary"}
                  </span>
                </p>
                <p className="leading-5 text-muted-foreground">
                  {isAr
                    ? "يحتوي طلبك على منتجات تتطلب مراجعة الصيدلي أو إرفاق روشتة طبية:"
                    : "Your order includes items requiring pharmacist review or a prescription:"}
                </p>
                <ul className="flex flex-col gap-1 ps-4 font-semibold list-disc">
                  {specialItems.map(({ product }) => (
                    <li key={product.id}>{product.name[locale]}</li>
                  ))}
                </ul>
                <p className="leading-5 text-muted-foreground">
                  {isAr
                    ? "سيتم تسجيل طلبك الآن وتخضع الروشتة لمراجعة الصيدلي اليدوية قبل التجهيز."
                    : "Your order will be recorded now and reviewed manually by our pharmacist before preparation."}
                </p>
              </Card>
            ) : null}
          </aside>
        </form>
      )}
    </div>
  );
}
