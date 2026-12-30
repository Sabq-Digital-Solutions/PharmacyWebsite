"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Save, Upload } from "lucide-react";
import { useLocale } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { useAdminState } from "@/features/admin/admin-context";
import {
  CONTENT_PATH,
  INITIAL_BANNERS,
  type BannerItem,
} from "@/features/admin/content/content-shared";
import { MediaPickerField } from "@/features/admin/content/media-picker-field";
import { SelectField, TextField } from "@/features/admin/forms/form-fields";
import { AdminFormPage, FormSection, RecordNotFound } from "@/features/admin/forms/form-page";
import { Link, useRouter } from "@/i18n/navigation";

const BANNERS_TAB = `${CONTENT_PATH}?tab=banners`;
const POSITIONS = ["البانر الرئيسي (Hero)", "البانر الترويجي الأوسط"];
const OFFERS = ["OFF-2026-014 (نشط)", "OFF-2026-018 (نشط)", "رابط مباشر (/offers)"];

const bannerSchema = z
  .object({
    title: z.string().trim().min(3, "minLength"),
    position: z.string().min(1, "required"),
    subtitle: z.string().trim(),
    ctaLabel: z.string().trim().min(1, "required"),
    ctaHref: z.string().trim().startsWith("/", "internalPath"),
    linkedOffer: z.string().min(1, "required"),
    imageUrl: z.string().min(1, "fileRequired"),
    mobileImageUrl: z.string(),
    startsAt: z.string().min(1, "required"),
    endsAt: z.string().min(1, "required"),
  })
  .refine((data) => data.endsAt > data.startsAt, { path: ["endsAt"], message: "endAfterStart" });

type BannerValues = z.infer<typeof bannerSchema>;

export function AdminBannerFormView({ bannerId }: { bannerId?: string }) {
  const isAr = useLocale() === "ar";
  const [banners] = useAdminState<BannerItem[]>("content.banners", INITIAL_BANNERS);
  const banner = banners.find((item) => item.id === bannerId);
  if (bannerId && !banner) {
    return (
      <RecordNotFound back={{ href: BANNERS_TAB, label: isAr ? "العودة إلى دليل البنرات" : "Back to banners" }} />
    );
  }
  return <BannerForm banner={banner} />;
}

function BannerForm({ banner }: { banner?: BannerItem }) {
  const isAr = useLocale() === "ar";
  const router = useRouter();
  const [, setBanners] = useAdminState<BannerItem[]>("content.banners", INITIAL_BANNERS);

  const [from = "", to = ""] = banner?.period.includes(" → ") ? banner.period.split(" → ") : [];
  const form = useForm<BannerValues>({
    resolver: zodResolver(bannerSchema),
    defaultValues: {
      title: banner?.title ?? "",
      position: banner?.position ?? POSITIONS[0],
      subtitle: banner?.subtitle ?? "",
      ctaLabel: banner?.ctaLabel ?? "تسوق الآن",
      ctaHref: banner?.ctaHref ?? "/offers",
      linkedOffer: banner?.linkedOffer ?? OFFERS[0],
      imageUrl: banner?.imageUrl ?? "",
      mobileImageUrl: banner?.mobileImageUrl ?? "",
      startsAt: from ? from.slice(0, 10) + "T00:00" : "2026-12-28T00:00",
      endsAt: to ? to.slice(0, 10) + "T23:59" : "2027-01-15T23:59",
    },
  });
  const { control } = form;

  const save = (values: BannerValues, draft = false) => {
    const { startsAt, endsAt, ...rest } = values;
    const details = { ...rest, period: `${startsAt.slice(0, 10)} → ${endsAt.slice(0, 10)}` };
    const status: BannerItem["status"] = draft ? "draft" : "published";
    setBanners((prev) =>
      banner
        ? prev.map((item) => (item.id === banner.id ? { ...item, ...details, status } : item))
        : [{ ...details, id: `bn-${Date.now()}`, offerStatus: "active", status }, ...prev],
    );
    toast.success(
      draft
        ? isAr ? "تم حفظ البانر كمسودة" : "Banner saved as draft"
        : isAr ? "تم نشر البانر" : "Banner published",
    );
    router.push(BANNERS_TAB);
  };

  const title = banner
    ? isAr ? "تعديل البانر الترويجي" : "Edit banner"
    : isAr ? "إضافة بانر ترويجي جديد" : "Add a promotional banner";

  return (
    <AdminFormPage
      back={{ href: BANNERS_TAB, label: isAr ? "العودة إلى دليل البنرات" : "Back to banners" }}
      crumbs={[isAr ? "إدارة محتوى الموقع" : "Website content", isAr ? "البنرات" : "Banners", title]}
      title={title}
      description={
        isAr
          ? "إعداد صورة البانر، النصوص الظاهرة، والربط بالعرض المعتمد أو صفحة الوجهة."
          : "Set the image, the copy and the offer or page it links to."
      }
      dirty={form.formState.isDirty}
      onSubmit={form.handleSubmit((values) => save(values))}
      actions={
        <>
          <Button type="submit">
            <Upload />
            {isAr ? "نشر البانر" : "Publish banner"}
          </Button>
          <Button type="button" variant="outline" onClick={form.handleSubmit((values) => save(values, true))}>
            <Save />
            {isAr ? "حفظ كمسودة" : "Save draft"}
          </Button>
          <Button asChild variant="ghost">
            <Link href={BANNERS_TAB}>{isAr ? "إلغاء" : "Cancel"}</Link>
          </Button>
        </>
      }
      aside={
        <FormSection title={isAr ? "جدولة الظهور" : "Schedule"}>
          <TextField control={control} name="startsAt" required type="datetime-local" dir="ltr" label={isAr ? "تاريخ ووقت البدء" : "Starts"} />
          <TextField control={control} name="endsAt" required type="datetime-local" dir="ltr" label={isAr ? "تاريخ ووقت الانتهاء" : "Ends"} />
          <p className="rounded-lg bg-info-soft p-3 text-xs">
            {isAr
              ? "في حال انتهاء صلاحية العرض المرتبط من وحدة العروض، سيتم إيقاف ظهور البانر تلقائياً لحماية العملاء."
              : "If the linked offer expires, the banner is hidden automatically."}
          </p>
        </FormSection>
      }
    >
      <FormSection title={isAr ? "محتوى البانر والنصوص" : "Content"} className="md:grid-cols-2">
        <TextField control={control} name="title" required label={isAr ? "العنوان الرئيسي للبانر" : "Headline"} placeholder="مثال: عروض الفيتامينات والمكملات" />
        <SelectField
          control={control}
          name="position"
          required
          label={isAr ? "موضع العرض في الموقع" : "Position"}
          options={POSITIONS.map((value) => ({ value, label: value }))}
        />
        <TextField control={control} name="subtitle" className="md:col-span-2" label={isAr ? "النص الفرعي" : "Subtitle"} placeholder="خصومات مختارة لفترة محدودة في جميع فروع السويس" />
        <TextField control={control} name="ctaLabel" required label={isAr ? "نص زر الإجراء (CTA)" : "Button label"} />
        <SelectField
          control={control}
          name="linkedOffer"
          required
          label={isAr ? "الربط بعرض من وحدة العروض" : "Linked offer"}
          options={Array.from(new Set([...OFFERS, ...(banner ? [banner.linkedOffer] : [])])).map((value) => ({ value, label: value }))}
        />
        <TextField control={control} name="ctaHref" required dir="ltr" className="md:col-span-2" label={isAr ? "رابط الزر" : "Button link"} />
      </FormSection>

      <FormSection title={isAr ? "صورة البانر (سطح المكتب والجوال)" : "Images (desktop and mobile)"} className="md:grid-cols-2">
        <MediaPickerField control={control} name="imageUrl" label={isAr ? "صورة سطح المكتب (\u20661440×480\u2069)" : "Desktop image (\u20661440×480\u2069)"} />
        <MediaPickerField control={control} name="mobileImageUrl" label={isAr ? "صورة الجوال (\u2066750×400\u2069)" : "Mobile image (\u2066750×400\u2069)"} />
      </FormSection>
    </AdminFormPage>
  );
}
