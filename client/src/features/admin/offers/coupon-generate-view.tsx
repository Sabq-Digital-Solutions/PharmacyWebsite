"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { FileUp } from "lucide-react";
import { useLocale } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAdmin, useAdminState } from "@/features/admin/admin-context";
import { SelectField, TextField } from "@/features/admin/forms/form-fields";
import { AdminFormPage, FormSection } from "@/features/admin/forms/form-page";
import {
  INITIAL_OFFERS,
  OFFERS_PATH,
  type PromoOfferRecord,
} from "@/features/admin/offers/offer-shared";
import { useRouter } from "@/i18n/navigation";

const COUPONS_TAB = `${OFFERS_PATH}?tab=coupons`;
const MAX_CODES = 100;
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const whole = (max: number) =>
  z
    .string()
    .trim()
    .refine((value) => Number.isInteger(Number(value)) && Number(value) >= 1 && Number(value) <= max, "invalidNumber");

const couponSchema = z.object({
  offerId: z.string().min(1, "required"),
  prefix: z.string().trim().min(2, "minLength"),
  count: whole(MAX_CODES),
  perCode: whole(1000),
  length: whole(10),
  discount: whole(100),
  minOrder: z.string().trim().refine((value) => Number(value) >= 0, "invalidNumber"),
  expiresOn: z.string().min(1, "required"),
});

type CouponValues = z.infer<typeof couponSchema>;

function randomPart(length: number) {
  const bytes = crypto.getRandomValues(new Uint32Array(length));
  return Array.from(bytes, (n) => ALPHABET[n % ALPHABET.length]).join("");
}

export function AdminCouponGenerateView() {
  const isAr = useLocale() === "ar";
  const router = useRouter();
  const { offersCoupons, addOfferCoupon } = useAdmin();
  const [offers] = useAdminState<PromoOfferRecord[]>("offers.list", INITIAL_OFFERS);
  const [preview, setPreview] = React.useState<string[]>([]);
  const [fileNote, setFileNote] = React.useState("");

  const form = useForm<CouponValues>({
    resolver: zodResolver(couponSchema),
    defaultValues: {
      offerId: offers[0]?.id ?? "",
      prefix: "SKIN-SUZ-",
      count: "25",
      perCode: "1",
      length: "6",
      discount: "10",
      minOrder: "200",
      expiresOn: "2027-03-31",
    },
  });
  const { control } = form;

  const isTaken = (code: string) =>
    offers.some((offer) => offer.code === code) || offersCoupons.some((coupon) => coupon.code === code);

  const save = (codes: string[], values: CouponValues) => {
    const offer = offers.find((item) => item.id === values.offerId);
    codes.forEach((code) =>
      addOfferCoupon({
        code,
        title: offer?.title ?? (isAr ? "كوبون دفعة" : "Batch coupon"),
        discountType: "percentage",
        discountValue: Number(values.discount),
        minOrder: Number(values.minOrder),
        usageLimit: Number(values.perCode),
        validUntil: values.expiresOn,
        status: "active",
      }),
    );
    toast.success(isAr ? `تم إضافة ${codes.length} كوبون` : `${codes.length} coupons added`);
    router.push(COUPONS_TAB);
  };

  const generate = (values: CouponValues) => {
    const codes = new Set<string>();
    while (codes.size < Number(values.count)) {
      const code = `${values.prefix.toUpperCase()}${randomPart(Number(values.length))}`;
      if (!isTaken(code)) codes.add(code);
    }
    setPreview([...codes]);
  };

  const importFile = async (file: File | undefined) => {
    if (!file) return;
    if (!/\.csv$/i.test(file.name)) {
      toast.error(isAr ? "المحاكاة بتقرأ ملفات CSV فقط" : "The mock reads CSV files only");
      return;
    }
    const lines = (await file.text())
      .split(/\r?\n/)
      .map((line) => line.split(",")[0].trim().toUpperCase())
      .filter((line) => /^[A-Z0-9_-]{4,20}$/.test(line));
    const fresh = [...new Set(lines)].filter((code) => !isTaken(code)).slice(0, MAX_CODES);
    setPreview(fresh);
    setFileNote(
      isAr
        ? `تم فحص الملف: ${fresh.length} كوداً صالحاً • ${lines.length - fresh.length} تكرار أو مرفوض.`
        : `${fresh.length} valid codes • ${lines.length - fresh.length} duplicate or rejected.`,
    );
  };

  return (
    <AdminFormPage
      back={{ href: COUPONS_TAB, label: isAr ? "الرجوع لإدارة الكوبونات" : "Back to coupons" }}
      crumbs={[isAr ? "العروض والكوبونات" : "Offers & coupons", isAr ? "توليد واستيراد" : "Generate and import"]}
      title={isAr ? "توليد واستيراد دفعات الكوبونات" : "Generate and import coupons"}
      description={
        isAr
          ? "إنشاء أكواد فردية عشوائية أو استيراد ملفات CSV مع التحقق من عدم التكرار."
          : "Create random single codes or import a CSV, checked for duplicates."
      }
      dirty={preview.length > 0}
      onSubmit={form.handleSubmit(generate)}
    >
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <FormSection title={isAr ? "توليد دفعة أكواد تلقائياً" : "Generate a batch"} className="sm:grid-cols-2">
          <SelectField
            control={control}
            name="offerId"
            required
            className="sm:col-span-2"
            label={isAr ? "العرض المرتبط" : "Linked offer"}
            options={offers.map((offer) => ({ value: offer.id, label: `${offer.title} (${offer.code})` }))}
          />
          <TextField control={control} name="prefix" required dir="ltr" label={isAr ? "البادئة (Prefix)" : "Prefix"} />
          <TextField control={control} name="count" required dir="ltr" inputMode="numeric" label={isAr ? "عدد الأكواد (حتى 100)" : "Count (up to 100)"} />
          <TextField control={control} name="perCode" required dir="ltr" inputMode="numeric" label={isAr ? "حد الاستخدام لكل كود" : "Uses per code"} />
          <TextField control={control} name="length" required dir="ltr" inputMode="numeric" label={isAr ? "طول الرمز العشوائي" : "Random part length"} />
          <TextField control={control} name="discount" required dir="ltr" inputMode="numeric" label={isAr ? "نسبة الخصم (%)" : "Discount (%)"} />
          <TextField control={control} name="minOrder" required dir="ltr" inputMode="decimal" label={isAr ? "الحد الأدنى للطلب (EGP)" : "Minimum order (EGP)"} />
          <TextField control={control} name="expiresOn" required type="date" dir="ltr" label={isAr ? "تاريخ الانتهاء" : "Expires"} />
          <Button type="submit" className="self-end">
            {isAr ? "توليد الدفعة ومعاينة" : "Generate and preview"}
          </Button>
        </FormSection>

        <FormSection title={isAr ? "استيراد أكواد من ملف CSV" : "Import codes from CSV"}>
          <div
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              void importFile(event.dataTransfer.files[0]);
            }}
            className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border p-6 text-center"
          >
            <FileUp className="size-8 text-info" />
            <p className="text-sm font-medium">
              {isAr ? "اسحب ملف الكوبونات هنا أو اضغط للاختيار" : "Drop the coupon file or choose it"}
            </p>
            <p className="text-xs text-muted-foreground">
              {isAr ? "كود واحد في أول عمود من كل سطر." : "One code in the first column of each line."}
            </p>
            <Input
              type="file"
              accept=".csv"
              aria-label={isAr ? "ملف الأكواد" : "Codes file"}
              className="max-w-xs"
              onChange={(event) => void importFile(event.target.files?.[0])}
            />
          </div>
          {fileNote ? <p className="rounded-lg bg-success-soft p-3 text-xs">{fileNote}</p> : null}
        </FormSection>
      </div>

      {preview.length > 0 ? (
        <Card className="gap-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-primary">
              {isAr ? `معاينة الأكواد (${preview.length})` : `Preview (${preview.length})`}
            </h2>
            <Button type="button" onClick={form.handleSubmit((values) => save(preview, values))}>
              {isAr ? "حفظ الدفعة" : "Save batch"}
            </Button>
          </div>
          <ul dir="ltr" className="grid grid-cols-2 gap-2 font-mono text-xs sm:grid-cols-4">
            {preview.map((code) => (
              <li key={code} className="rounded-md border border-border px-2 py-1">
                {code}
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </AdminFormPage>
  );
}
