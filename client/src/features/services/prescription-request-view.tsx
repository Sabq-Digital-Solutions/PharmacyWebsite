"use client";

import * as React from "react";
import { CheckCircle2, FileUp } from "lucide-react";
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
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SEED_SUEZ_DISTRICTS } from "@/data/seed";
import { isAcceptedUpload, prescriptionRequestSchema } from "@/lib/validators";
import type { Locale } from "@/types/domain";

export function PrescriptionRequestView() {
  const locale = useLocale() as Locale;
  const isAr = locale === "ar";
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const [fullName, setFullName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [district, setDistrict] = React.useState("");
  const [fileName, setFileName] = React.useState("");
  const [error, setError] = React.useState("");
  const [submittedRef, setSubmittedRef] = React.useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const parsed = prescriptionRequestSchema.safeParse({
      fullName,
      phone,
      district,
      notes,
      fileName,
    });
    const isEmailValid = !email.trim() || /^\S+@\S+\.\S+$/.test(email.trim());
    if (!parsed.success || !isEmailValid) {
      setError(
        isAr
          ? "يرجى إدخال الاسم بالكامل، ورقم موبايل مصري صحيح، والحي، وبريد صحيح (إن وُجد)، ورفع صورة الروشتة الطبية."
          : "Please enter full name, valid Egyptian mobile number, district, a valid email if any, and upload the prescription photo."
      );
      return;
    }
    const ref = `RX-2026-${String(Date.now()).slice(-4)}`;
    setSubmittedRef(ref);
    toast.success(
      isAr ? "تم إرسال طلب الروشتة بنجاح" : "Prescription request submitted"
    );
  };

  if (submittedRef) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-8">
        <Card className="items-center gap-4 rounded-xl border border-border bg-card p-8 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-success-soft text-success">
            <CheckCircle2 className="size-9" />
          </span>
          <Badge variant="warning">
            {isAr ? "قيد المراجعة اليدوية" : "Pending Pharmacist Review"}
          </Badge>
          <h1 className="text-2xl font-bold text-primary">
            {isAr ? "تم استلام طلب الروشتة بنجاح" : "Prescription Request Received"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isAr
              ? `رقم المرجع: #${submittedRef} — يقوم الصيدلي بمراجعة الروشتة والتأكد من توفر الأصناف داخل السويس.`
              : `Reference: #${submittedRef} — Our pharmacist is reviewing your prescription now.`}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() => {
                setSubmittedRef("");
                setFileName("");
              }}
            >
              {isAr ? "رفع روشتة أخرى" : "Upload Another"}
            </Button>
            <Button asChild>
              <Link href="/">{isAr ? "العودة للرئيسية" : "Back to Home"}</Link>
            </Button>
          </div>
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
          { label: isAr ? "طلب صرف روشتة" : "Prescription Request" },
        ]}
      />

      {/* Top Full-Width Header Card matching Figma 1:30249 */}
      <Card className="mb-6 gap-1.5 rounded-xl border border-border bg-card p-6 sm:p-8">
        <h1 className="text-2xl leading-8 font-bold text-primary lg:text-[32px] lg:leading-10">
          {isAr ? "اطلب بالروشتة الطبية" : "Order by Medical Prescription"}
        </h1>
        <p className="text-sm leading-6 text-muted-foreground">
          {isAr
            ? "أرسل صورة واضحة للروشتة الطبية الخاصة بك ليقوم الصيدلي بمراجعتها يدويًا والتأكد من توفر الأصناف داخل مدينة السويس."
            : "Send a clear photo of your medical prescription for manual pharmacist review and availability check in Suez."}
        </p>
      </Card>

      {/* 8-col Form Card + 4-col Guidelines Card */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <Card className="rounded-xl border border-border bg-card p-6 sm:p-8 lg:col-span-8">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="rx-name">
                {isAr ? "الاسم بالكامل" : "Full Name"}{" "}
                <span className="text-destructive">*</span>
              </Label>
              <Input
                id="rx-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={isAr ? "أدخل الاسم الثلاثي" : "Enter your full name"}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="rx-phone">
                  {isAr ? "رقم الموبايل" : "Mobile Number"}{" "}
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="rx-phone"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="rx-email">
                  {isAr ? "البريد الإلكتروني" : "Email"}{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    ({isAr ? "اختياري" : "Optional"})
                  </span>
                </Label>
                <Input
                  id="rx-email"
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="rx-district">
                {isAr ? "الحي داخل السويس" : "District in Suez"}{" "}
                <span className="text-destructive">*</span>
              </Label>
              <Select value={district} onValueChange={setDistrict}>
                <SelectTrigger id="rx-district" className="w-full">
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

            {/* Dashed Upload Dropzone matching Figma */}
            <div className="flex flex-col gap-1.5">
              <Label>
                {isAr ? "صورة الروشتة الطبية" : "Prescription Photo"}{" "}
                <span className="text-destructive">*</span>
              </Label>
              <div
                className={`flex flex-col items-center justify-center gap-2.5 rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
                  fileName
                    ? "border-success bg-success-soft/50"
                    : "border-border bg-background/70"
                }`}
              >
                <FileUp className="size-8 text-primary" />
                <p className="text-sm font-bold text-primary">
                  {fileName ||
                    (isAr
                      ? "اسحب صورة الروشتة هنا أو اضغط لاختيار ملف"
                      : "Drag prescription photo here or click to browse")}
                </p>
                <p className="text-xs text-muted-foreground">
                  {isAr
                    ? "الصيغ المدعومة: JPG, PNG, PDF بحد أقصى 5 ميجابايت."
                    : "Supported: JPG, PNG, PDF up to 5 MB."}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-1 border-primary/40 bg-card text-primary hover:bg-secondary"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {isAr ? "اختيار صورة الروشتة" : "Choose Prescription Photo"}
                </Button>
                <Input
                  ref={fileInputRef}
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
                      setFileName("");
                      return;
                    }
                    setFileName(file?.name ?? "");
                  }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="rx-notes">
                {isAr ? "ملاحظات إضافية" : "Additional Notes"}{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  ({isAr ? "اختياري" : "Optional"})
                </span>
              </Label>
              <Textarea
                id="rx-notes"
                className="min-h-24"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  isAr ? "أضف أي ملاحظات للصيدلي..." : "Add any notes for the pharmacist..."
                }
              />
            </div>

            {error ? (
              <Alert variant="destructive">
                <AlertTitle>{isAr ? "تحقق من البيانات" : "Validation Error"}</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : null}

            <div className="flex justify-end pt-1">
              <Button type="submit" variant="default" size="lg" className="px-7 font-bold">
                {isAr ? "إرسال طلب الروشتة" : "Submit Prescription Request"}
              </Button>
            </div>
          </form>
        </Card>

        {/* Side Guidelines Card matching Figma 1:30249 */}
        <Card className="gap-4 rounded-xl border border-border bg-card p-6 lg:col-span-4">
          <h2 className="text-lg font-bold text-primary">
            {isAr ? "إرشادات إرسال الروشتة" : "Prescription Guidelines"}
          </h2>
          <ul className="flex flex-col gap-3 text-sm leading-6 text-muted-foreground">
            <li>
              {isAr
                ? "تأكد من وضوح اسم الدواء والتركيز وتاريخ الروشتة."
                : "Ensure medicine name, dosage strength, and date are clearly visible."}
            </li>
            <li>
              {isAr
                ? "تتم مراجعة جميع الروشتات يدويًا بواسطة صيدلي مختص."
                : "All prescriptions are manually reviewed by a licensed pharmacist."}
            </li>
            <li>
              {isAr
                ? "خدمة التوصيل متاحة حاليًا داخل مدينة السويس فقط."
                : "Delivery service is currently available inside Suez City only."}
            </li>
            <li>
              {isAr
                ? "يتم التعامل مع بياناتك ومستنداتك الطبية بخصوصية تامة."
                : "Your personal and medical documents are handled with strict confidentiality."}
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
