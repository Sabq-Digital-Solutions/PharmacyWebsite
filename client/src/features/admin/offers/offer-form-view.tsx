"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Save, Send } from "lucide-react";
import { useLocale } from "next-intl";
import { useForm, useWatch, type Control } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAdmin, useAdminState } from "@/features/admin/admin-context";
import {
  CheckboxField,
  CheckboxGroupField,
  SelectField,
  TextareaField,
  TextField,
} from "@/features/admin/forms/form-fields";
import { AdminFormPage, FormSection, SummaryRow } from "@/features/admin/forms/form-page";
import {
  INITIAL_OFFERS,
  OFFERS_PATH,
  type PromoOfferRecord,
} from "@/features/admin/offers/offer-shared";
import { Link, useRouter } from "@/i18n/navigation";

const positive = z
  .string()
  .trim()
  .min(1, "required")
  .refine((value) => Number(value) > 0, "positiveNumber");

const optionalAmount = z
  .string()
  .trim()
  .refine((value) => value === "" || Number(value) >= 0, "invalidNumber");

function makeOfferSchema(takenCodes: string[]) {
  return z
    .object({
      title: z.string().trim().min(3, "minLength"),
      titleEn: z.string().trim(),
      code: z
        .string()
        .trim()
        .min(3, "minLength")
        .refine((value) => !takenCodes.includes(value), "duplicateValue"),
      description: z.string().trim(),
      discountType: z.enum(["percentage", "fixed"]),
      discountValue: positive,
      maxDiscount: optionalAmount,
      minOrder: optionalAmount,
      usageLimit: positive,
      perCustomer: positive,
      channels: z.array(z.string()).min(1, "selectOne"),
      startsAt: z.string().min(1, "required"),
      endsAt: z.string().min(1, "required"),
      stackable: z.boolean(),
      excludeRegulated: z.boolean(),
      category: z.string().min(1, "required"),
    })
    .superRefine((data, ctx) => {
      if (data.discountType === "percentage" && Number(data.discountValue) > 100) {
        ctx.addIssue({ code: "custom", path: ["discountValue"], message: "invalidNumber" });
      }
      if (data.endsAt && data.endsAt <= data.startsAt) {
        ctx.addIssue({ code: "custom", path: ["endsAt"], message: "endAfterStart" });
      }
    });
}

type OfferValues = z.infer<ReturnType<typeof makeOfferSchema>>;

export function AdminOfferCreateView() {
  const isAr = useLocale() === "ar";
  const router = useRouter();
  const { offersCoupons, categories, addOfferCoupon } = useAdmin();
  const [offers, setOffers] = useAdminState<PromoOfferRecord[]>("offers.list", INITIAL_OFFERS);

  const schema = makeOfferSchema([
    ...offers.map((offer) => offer.code),
    ...offersCoupons.map((coupon) => coupon.code),
  ]);
  const form = useForm<OfferValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      titleEn: "",
      code: `OFF-2026-${String(offers.length + 24).padStart(3, "0")}`,
      description: "",
      discountType: "percentage",
      discountValue: "15",
      maxDiscount: "200",
      minOrder: "300",
      usageLimit: "1000",
      perCustomer: "2",
      channels: ["web"],
      startsAt: "2027-01-01T00:00",
      endsAt: "2027-02-01T23:59",
      stackable: false,
      excludeRegulated: true,
      category: "",
    },
  });
  const { control } = form;

  const save = (values: OfferValues, draft = false) => {
    const value = Number(values.discountValue);
    const pos = values.channels.includes("pos");
    const percentage = values.discountType === "percentage";
    setOffers((prev) => [
      {
        id: `off-${Date.now()}`,
        code: values.code,
        title: values.title,
        discountLabel: percentage
          ? `${value}%${values.maxDiscount ? ` (حد ${values.maxDiscount} EGP)` : ""}`
          : `${value} EGP`,
        channel: pos ? "web_and_pos" : "web_only",
        channelLabel: pos ? "الموقع + POS الجيش" : "الموقع فقط",
        usageCount: 0,
        usageLimit: Number(values.usageLimit),
        status: draft ? "draft" : "pending_approval",
        statusLabel: draft ? "مسودة" : "بانتظار الاعتماد",
        validRange: `${values.startsAt.slice(0, 10)} → ${values.endsAt.slice(0, 10)}`,
        category: values.category,
        minOrder: Number(values.minOrder || 0),
        discountedTotal: 0,
        ordersValue: 0,
        rules: {
          discountType: values.discountType,
          value,
          cap: values.maxDiscount ? Number(values.maxDiscount) : null,
          perCustomer: Number(values.perCustomer),
          priority: 1,
          stacking: values.stackable ? "stackable" : "none",
          startsAt: values.startsAt,
          endsAt: values.endsAt,
          web: values.channels.includes("web"),
          pos,
        },
      },
      ...prev,
    ]);
    addOfferCoupon({
      code: values.code,
      title: values.title,
      discountType: values.discountType,
      discountValue: value,
      minOrder: Number(values.minOrder || 0),
      usageLimit: Number(values.usageLimit),
      validUntil: values.endsAt.slice(0, 10),
      // The offer still awaits approval, so its code must not be live yet.
      status: "scheduled",
    });
    toast.success(
      draft
        ? isAr ? "تم حفظ العرض كمسودة" : "Offer saved as draft"
        : isAr ? "تم إرسال العرض للاعتماد" : "Offer sent for approval",
    );
    router.push(`${OFFERS_PATH}?tab=directory`);
  };

  return (
    <AdminFormPage
      back={{ href: OFFERS_PATH, label: isAr ? "الرجوع لدليل العروض" : "Back to offers" }}
      crumbs={[isAr ? "العروض والكوبونات" : "Offers & coupons", isAr ? "إنشاء عرض جديد" : "New offer"]}
      title={isAr ? "إنشاء عرض ترويجي جديد" : "Create a promotional offer"}
      description={
        isAr
          ? "إعداد كافة قواعد الخصم والأهلية والقنوات والجدولة مع التحقق من السياسات القابلة للتعديل."
          : "Set the discount, eligibility, channels and schedule."
      }
      dirty={form.formState.isDirty}
      onSubmit={form.handleSubmit((values) => save(values))}
      actions={
        <>
          <Button type="submit">
            <Send />
            {isAr ? "إرسال للاعتماد / تفعيل" : "Send for approval"}
          </Button>
          <Button type="button" variant="outline" onClick={form.handleSubmit((values) => save(values, true))}>
            <Save />
            {isAr ? "حفظ كمسودة" : "Save draft"}
          </Button>
          <Button asChild variant="ghost">
            <Link href={OFFERS_PATH}>{isAr ? "إلغاء" : "Cancel"}</Link>
          </Button>
        </>
      }
      aside={
        <>
          <RulesSummary control={control} />
          <Card className="gap-3 p-4">
            <SelectField
              control={control}
              name="category"
              required
              label={isAr ? "تخصيص المنتجات المؤهلة" : "Eligible products"}
              placeholder={isAr ? "اختر التصنيف" : "Choose a category"}
              options={[
                { value: "كل المنتجات غير Rx", label: isAr ? "كل المنتجات غير Rx" : "All non-Rx products" },
                ...categories.map((item) => ({ value: item.name, label: item.name })),
              ]}
            />
          </Card>
        </>
      }
    >
      <FormSection title={isAr ? "1. البيانات الأساسية للعرض" : "1. Basics"} className="md:grid-cols-2">
        <TextField control={control} name="title" required label={isAr ? "اسم العرض (بالعربية)" : "Offer name (Arabic)"} placeholder="خصم العناية بالبشرة الشتوي" />
        <TextField control={control} name="titleEn" dir="ltr" label={isAr ? "اسم العرض (بالإنجليزية)" : "Offer name (English)"} placeholder="Winter Skincare Campaign" />
        <TextField control={control} name="code" required dir="ltr" label={isAr ? "كود العرض" : "Offer code"} />
        <TextareaField control={control} name="description" className="md:col-span-2" label={isAr ? "وصف العرض وشروطه الظاهرة للعميل" : "Customer-facing description"} />
      </FormSection>

      <FormSection title={isAr ? "2. نوع الخصم والحدود المالية (قابلة للتخصيص)" : "2. Discount and limits"} className="md:grid-cols-3">
        <SelectField
          control={control}
          name="discountType"
          label={isAr ? "نوع الخصم" : "Discount type"}
          options={[
            { value: "percentage", label: isAr ? "نسبة مئوية (%)" : "Percentage (%)" },
            { value: "fixed", label: isAr ? "مبلغ ثابت (EGP)" : "Fixed amount (EGP)" },
          ]}
        />
        <TextField control={control} name="discountValue" required dir="ltr" inputMode="decimal" label={isAr ? "قيمة الخصم" : "Value"} />
        <TextField control={control} name="maxDiscount" dir="ltr" inputMode="decimal" label={isAr ? "سقف الخصم الأقصى (EGP)" : "Maximum discount (EGP)"} />
        <TextField control={control} name="minOrder" dir="ltr" inputMode="decimal" label={isAr ? "الحد الأدنى للطلب (EGP)" : "Minimum order (EGP)"} />
        <TextField control={control} name="usageLimit" required dir="ltr" inputMode="numeric" label={isAr ? "الحد الأقصى للاستخدام الكلي" : "Total usage limit"} />
        <TextField control={control} name="perCustomer" required dir="ltr" inputMode="numeric" label={isAr ? "حد الاستخدام لكل عميل" : "Uses per customer"} />
      </FormSection>

      <FormSection title={isAr ? "3. قنوات التطبيق وفروع السويس" : "3. Channels"}>
        <CheckboxGroupField
          control={control}
          name="channels"
          required
          label={isAr ? "قنوات التطبيق" : "Channels"}
          options={[
            { value: "web", label: isAr ? "الموقع الإلكتروني (E-Commerce)" : "Website", description: isAr ? "تفعيل فوري ومباشر في سلة التسوق" : "Applies in the cart" },
            { value: "pos", label: isAr ? "نقاط البيع POS (مشروط بالجاهزية)" : "POS (when ready)", description: isAr ? "يعمل فقط في الفروع المدعومة والنشطة" : "Supported active branches only" },
          ]}
        />
        <p className="rounded-lg bg-warning-soft p-3 text-xs text-warning-soft-foreground">
          {isAr
            ? "تنبيه تكامل POS: فرع شارع الجيش (نشط) سيدعم هذا العرض، بينما فروع الأربعين وفيصل وبورتوفيق لا تدعم المزامنة التلقائية حالياً."
            : "Only the El Geish branch currently syncs offers to its POS."}
        </p>
      </FormSection>

      <FormSection title={isAr ? "4. الجدولة الزمنية وسياسات الدمج والأهلية" : "4. Schedule and policies"} className="md:grid-cols-2">
        <TextField control={control} name="startsAt" required type="datetime-local" dir="ltr" label={isAr ? "تاريخ ووقت البداية" : "Starts"} />
        <TextField control={control} name="endsAt" required type="datetime-local" dir="ltr" label={isAr ? "تاريخ ووقت الانتهاء" : "Ends"} />
        <CheckboxField control={control} name="stackable" label={isAr ? "السماح بالدمج مع عروض أخرى (Stackable)" : "Can combine with other offers"} />
        <CheckboxField control={control} name="excludeRegulated" label={isAr ? "استثناء الأدوية المسعّرة جبرياً تلقائياً (قابل للتعديل)" : "Exclude price-regulated medicines"} />
      </FormSection>
    </AdminFormPage>
  );
}

function RulesSummary({ control }: { control: Control<OfferValues> }) {
  const isAr = useLocale() === "ar";
  const values = useWatch({ control }) as OfferValues;
  return (
    <Card className="gap-2 p-4">
      <h2 className="text-sm font-bold text-primary">{isAr ? "ملخص قواعد العرض" : "Rules summary"}</h2>
      <SummaryRow label={isAr ? "نوع الخصم" : "Discount"}>
        {values.discountType === "percentage"
          ? `${values.discountValue}%${values.maxDiscount ? ` (${isAr ? "سقف" : "cap"} ${values.maxDiscount} EGP)` : ""}`
          : `${values.discountValue} EGP`}
      </SummaryRow>
      <SummaryRow label={isAr ? "الحد الأدنى" : "Minimum"}>{values.minOrder || 0} EGP</SummaryRow>
      <SummaryRow label={isAr ? "الحد الأقصى الكلي" : "Total limit"}>{values.usageLimit}</SummaryRow>
      <SummaryRow label={isAr ? "الدمج مع عروض أخرى" : "Stacking"}>
        {values.stackable ? (isAr ? "مسموح" : "Allowed") : isAr ? "غير مسموح" : "Not allowed"}
      </SummaryRow>
      <SummaryRow label={isAr ? "يتطلب موافقة المدير" : "Needs approval"}>
        {isAr ? "نعم (حسب السياسة)" : "Yes (per policy)"}
      </SummaryRow>
    </Card>
  );
}
