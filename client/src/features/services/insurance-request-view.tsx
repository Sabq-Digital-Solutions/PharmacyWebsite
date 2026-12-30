"use client";

import * as React from "react";
import { CheckCircle2, CreditCard, FileText, Info } from "lucide-react";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { SEED_INSURANCE_PARTNERS } from "@/data/seed";
import { insuranceRequestSchema, isAcceptedUpload } from "@/lib/validators";
import { useStorefront } from "@/components/shared/storefront-context";
import type { Locale } from "@/types/domain";

export function InsuranceRequestView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const cardInputRef = React.useRef<HTMLInputElement | null>(null);
  const docsInputRef = React.useRef<HTMLInputElement | null>(null);

  const [fullName, setFullName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [providerId, setProviderId] = React.useState(SEED_INSURANCE_PARTNERS[0]?.id ?? "");
  const [cardNumber, setCardNumber] = React.useState("");
  const [requestType, setRequestType] = React.useState("rx_insurance");
  const [notes, setNotes] = React.useState("");
  const [cardFile, setCardFile] = React.useState("");
  const [docsFile, setDocsFile] = React.useState("");
  const [error, setError] = React.useState("");
  const [submittedRef, setSubmittedRef] = React.useState("");
  const { addServiceRequest } = useStorefront();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const parsed = insuranceRequestSchema.safeParse({
      providerId,
      cardNumber,
      fullName,
      phone,
      notes,
      fileName: cardFile,
    });
    if (!parsed.success || (email.trim() !== "" && !/^\S+@\S+\.\S+$/.test(email.trim())) || !docsFile) {
      setError(
        isAr
          ? "يرجى إكمال البيانات المطلوبة ورفع صورة بطاقة التأمين والمستندات الداعمة."
          : "Please complete all required fields and upload both insurance card and supporting documents."
      );
      return;
    }
    const ref = `INS-2026-${String(Date.now()).slice(-3)}`;
    setSubmittedRef(ref);
    const isRx = requestType === "rx_insurance";
    addServiceRequest({
      type: "insurance",
      reference: ref,
      detail: {
        ar: `${isRx ? "صرف روشتة بالتأمين" : "طلب تأمين طبي"} — قيد المراجعة، وهنتواصل معك على ${phone.trim()}.`,
        en: `${isRx ? "Prescription dispensing" : "Insurance request"} under review; we will call ${phone.trim()}.`,
      },
    });
    toast.success(isAr ? "تم إرسال طلب التأمين الطبي بنجاح" : "Insurance request submitted");
  };

  if (submittedRef) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-8">
        <Card className="items-center gap-4 rounded-xl border border-border bg-card p-8 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-success-soft text-success">
            <CheckCircle2 className="size-9" />
          </span>
          <Badge variant="info">
            {isAr ? "قيد المراجعة اليدوية" : "Pending Manual Review"}
          </Badge>
          <h1 className="text-2xl font-bold text-primary">
            {isAr ? "تم استلام طلب التأمين الطبي بنجاح" : "Insurance Request Received"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isAr
              ? `رقم المرجع: #${submittedRef} — سيقوم فريق الصيدلية بمراجعة المستندات والتواصل معك.`
              : `Ref: #${submittedRef} — Our pharmacy team will review your documents and contact you.`}
          </p>
          <Button asChild>
            <Link href="/">{isAr ? "العودة للرئيسية" : "Back to Home"}</Link>
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-330 px-4 py-6 sm:px-8 lg:py-8">
      <PageBreadcrumb
        items={[
          { label: isAr ? "الرئيسية" : "Home", href: "/" },
          { label: isAr ? "خدمات الصيدلية" : "Pharmacy Services", href: "/services" },
          { label: isAr ? "طلب تأمين طبي" : "Medical Insurance Request" },
        ]}
      />

      {/* Header Card with Notice Alert matching Figma 1:31844 */}
      <Card className="mb-6 gap-4 rounded-xl border border-border bg-card p-6 sm:p-8">
        <div className="flex flex-col gap-1">
          <h1 className="max-lg:sr-only text-2xl leading-8 font-bold text-primary lg:text-[32px] lg:leading-10">
            {isAr ? "طلبات التأمين الطبي" : "Medical Insurance Requests"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isAr
              ? "أرسل بيانات بطاقة التأمين الطبي والمستندات الداعمة ليتم مراجعتها يدويًا من قبل فريق الصيدلية."
              : "Send your medical insurance card details and supporting documents for manual pharmacy review."}
          </p>
        </div>

        <Alert variant="info" className="items-center">
          <Info className="size-4" />
          <AlertDescription className="text-xs font-medium sm:text-sm">
            {isAr
              ? "تخضع جميع طلبات التأمين للمراجعة اليدوية، ولا يعني إرسال الطلب الموافقة التلقائية أو ضمان التغطية."
              : "All insurance requests are subject to manual review; submission does not guarantee automatic approval or coverage."}
          </AlertDescription>
        </Alert>
      </Card>

      {/* Main 2-Column Form Card matching Figma 1:31844 */}
      <Card className="rounded-xl border border-border bg-card p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ins-name">
                {isAr ? "الاسم بالكامل" : "Full Name"}{" "}
                <span className="text-destructive">*</span>
              </Label>
              <Input
                id="ins-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={isAr ? "أدخل الاسم الثلاثي" : "Enter full name"}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ins-phone">
                {isAr ? "رقم الموبايل" : "Mobile Number"}{" "}
                <span className="text-destructive">*</span>
              </Label>
              <Input
                id="ins-phone"
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ins-email">
                {isAr ? "البريد الإلكتروني" : "Email Address"}{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  ({isAr ? "اختياري" : "Optional"})
                </span>
              </Label>
              <Input
                id="ins-email"
                type="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ins-provider">
                {isAr ? "شركة التأمين الطبي" : "Insurance Provider"}{" "}
                <span className="text-destructive">*</span>
              </Label>
              <Select value={providerId} onValueChange={setProviderId}>
                <SelectTrigger id="ins-provider" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SEED_INSURANCE_PARTNERS.map((partner) => (
                    <SelectItem key={partner.id} value={partner.id}>
                      {partner.name[locale]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ins-card">
                {isAr ? "رقم العضوية / البوليصة" : "Membership / Policy No."}{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  ({isAr ? "اختياري" : "Optional"})
                </span>
              </Label>
              <Input
                id="ins-card"
                dir="ltr"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                placeholder={isAr ? "رقم العضوية" : "Membership number"}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ins-type">
                {isAr ? "نوع الطلب" : "Request Type"}{" "}
                <span className="text-destructive">*</span>
              </Label>
              <Select value={requestType} onValueChange={setRequestType}>
                <SelectTrigger id="ins-type" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="rx_insurance">
                    {isAr ? "صرف أدوية روشتة بالتأمين" : "Dispense Rx via Insurance"}
                  </SelectItem>
                  <SelectItem value="monthly_refill">
                    {isAr ? "صرف علاج شهري مزمن" : "Monthly Chronic Refill"}
                  </SelectItem>
                  <SelectItem value="pre_approval">
                    {isAr ? "استعلام / موافقة مسبقة" : "Pre-Approval Inquiry"}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ins-notes">
              {isAr ? "تفاصيل وملاحظات الطلب" : "Request Details & Notes"}
            </Label>
            <Textarea
              id="ins-notes"
              className="min-h-24"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={isAr ? "أدخل تفاصيل الطلب..." : "Enter request details..."}
            />
          </div>

          {/* Two Side-by-Side Document Upload Boxes matching Figma 1:31844 */}
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-bold text-primary">
              {isAr ? "المستندات المطلوبة" : "Required Documents"}
            </Label>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div
                className={`flex flex-col items-center justify-center gap-2.5 rounded-xl border-2 border-dashed p-6 text-center ${
                  cardFile
                    ? "border-success bg-success-soft/50"
                    : "border-border bg-background/70"
                }`}
              >
                <CreditCard className="size-7 text-primary" />
                <p className="text-sm font-bold text-primary">
                  {cardFile || (
                    <>
                      {isAr ? "صورة بطاقة التأمين الطبي" : "Medical Insurance Card"}{" "}
                      <span className="text-destructive">*</span>
                    </>
                  )}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="border-primary/40 bg-card text-primary hover:bg-secondary"
                  onClick={() => cardInputRef.current?.click()}
                >
                  {isAr ? "رفع البطاقة" : "Upload Card"}
                </Button>
                <Input
                  ref={cardInputRef}
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file && !isAcceptedUpload(file)) {
                      toast.error(
                        isAr ? "الملف لازم يكون صورة أو PDF بحد أقصى 5 ميجابايت" : "Use an image or PDF up to 5 MB"
                      );
                      e.target.value = "";
                      setCardFile("");
                      return;
                    }
                    setCardFile(file?.name ?? "");
                  }}
                />
              </div>

              <div
                className={`flex flex-col items-center justify-center gap-2.5 rounded-xl border-2 border-dashed p-6 text-center ${
                  docsFile
                    ? "border-success bg-success-soft/50"
                    : "border-border bg-background/70"
                }`}
              >
                <FileText className="size-7 text-primary" />
                <p className="text-sm font-bold text-primary">
                  {docsFile || (
                    <>
                      {isAr ? "المستندات الطبية الداعمة" : "Supporting Medical Docs"}{" "}
                      <span className="text-destructive">*</span>
                    </>
                  )}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="border-primary/40 bg-card text-primary hover:bg-secondary"
                  onClick={() => docsInputRef.current?.click()}
                >
                  {isAr ? "رفع المستندات" : "Upload Documents"}
                </Button>
                <Input
                  ref={docsInputRef}
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file && !isAcceptedUpload(file)) {
                      toast.error(
                        isAr ? "الملف لازم يكون صورة أو PDF بحد أقصى 5 ميجابايت" : "Use an image or PDF up to 5 MB"
                      );
                      e.target.value = "";
                      setDocsFile("");
                      return;
                    }
                    setDocsFile(file?.name ?? "");
                  }}
                />
              </div>
            </div>
          </div>

          {error ? (
            <Alert variant="destructive">
              <AlertTitle>{isAr ? "بيانات ناقصة" : "Validation Error"}</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          <div className="flex justify-end pt-1">
            <Button type="submit" variant="default" size="lg" className="px-7 font-bold">
              {isAr ? "إرسال طلب التأمين" : "Submit Insurance Request"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
