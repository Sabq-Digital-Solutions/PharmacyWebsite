"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, History, Save, Upload } from "lucide-react";
import { useLocale } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAdminState } from "@/features/admin/admin-context";
import {
  CONTENT_PATH,
  INITIAL_SECTIONS,
  type HomepageSectionItem,
  type SectionCard,
} from "@/features/admin/content/content-shared";
import { MediaPickerField } from "@/features/admin/content/media-picker-field";
import { CheckboxField, SelectField, TextareaField, TextField } from "@/features/admin/forms/form-fields";
import { AdminFormPage, FormSection, RecordNotFound, SummaryRow } from "@/features/admin/forms/form-page";
import { Link, useRouter } from "@/i18n/navigation";

const HOMEPAGE_TAB = `${CONTENT_PATH}?tab=homepage`;

/** The "prescription and insurance" block is made of two cards; other sections are plain copy. */
const SERVICES_SECTION_ID = "sec-3";
const SERVICE_CARDS: SectionCard[] = [
  {
    title: "اطلب بالروشتة",
    ctaLabel: "ارفع الروشتة الآن",
    description: "صوّر روشتتك الطبية وأرسلها مباشرة لصيادلة آل عمران في السويس للتجهيز والتوصيل السريع.",
    href: "/services/prescription",
    imageUrl: "",
  },
  {
    title: "اطلب بالتأمين",
    ctaLabel: "تحقق من تغطية التأمين",
    description: "ندعم معظم شركات التأمين الطبي المتعاقدة مع فروع السويس مع مراجعة فورية للموافقة.",
    href: "/services/insurance",
    imageUrl: "",
  },
];
const PATHS = ["/services/prescription", "/services/insurance", "/offers", "/categories", "/services"];

const sectionSchema = z.object({
  name: z.string().trim().min(3, "minLength"),
  summary: z.string().trim().min(3, "required"),
  cards: z.array(
    z.object({
      title: z.string().trim().min(1, "required"),
      ctaLabel: z.string().trim().min(1, "required"),
      description: z.string().trim().min(1, "required"),
      href: z.string().min(1, "required"),
      imageUrl: z.string(),
    }),
  ),
  visible: z.boolean(),
  order: z.string().regex(/^[1-9]\d*$/, "positiveNumber"),
});

type SectionValues = z.infer<typeof sectionSchema>;

export function AdminSectionEditorView({ sectionId }: { sectionId: string }) {
  const isAr = useLocale() === "ar";
  const [sections] = useAdminState<HomepageSectionItem[]>("content.sections", INITIAL_SECTIONS);
  const section = sections.find((item) => item.id === sectionId);
  if (!section) {
    return (
      <RecordNotFound back={{ href: HOMEPAGE_TAB, label: isAr ? "العودة إلى إدارة الصفحة الرئيسية" : "Back to homepage" }} />
    );
  }
  return <SectionForm section={section} />;
}

function SectionForm({ section }: { section: HomepageSectionItem }) {
  const isAr = useLocale() === "ar";
  const router = useRouter();
  const [sections, setSections] = useAdminState<HomepageSectionItem[]>("content.sections", INITIAL_SECTIONS);
  const position = sections.findIndex((item) => item.id === section.id) + 1;

  const form = useForm<SectionValues>({
    resolver: zodResolver(sectionSchema),
    defaultValues: {
      name: section.name,
      summary: section.summary,
      cards: section.cards ?? (section.id === SERVICES_SECTION_ID ? SERVICE_CARDS : []),
      visible: !section.hidden,
      order: String(section.order ?? position),
    },
  });
  const { control } = form;
  const cards = form.getValues("cards");

  const save = ({ visible, order, ...values }: SectionValues, status: "published" | "draft") => {
    setSections((prev) =>
      prev.map((item) =>
        item.id === section.id
          ? { ...item, ...values, hidden: !visible, order: Number(order), status, updatedAt: "2026-12-29 12:00" }
          : item,
      ),
    );
    toast.success(
      status === "published"
        ? isAr ? "تم نشر القسم" : "Section published"
        : isAr ? "تم حفظ القسم كمسودة" : "Section saved as draft",
    );
    router.push(HOMEPAGE_TAB);
  };

  return (
    <AdminFormPage
      back={{ href: HOMEPAGE_TAB, label: isAr ? "العودة إلى إدارة الصفحة الرئيسية" : "Back to homepage" }}
      crumbs={[isAr ? "إدارة محتوى الموقع" : "Website content", isAr ? "الصفحة الرئيسية" : "Homepage", section.name]}
      title={`${isAr ? "محرر قسم:" : "Edit section:"} ${section.name}`}
      description={
        isAr
          ? "تحديث النصوص الظاهرة، صور البطاقات، وروابط المسارات المعتمدة في الصفحة الرئيسية."
          : "Update the copy, card images and links shown on the homepage."
      }
      dirty={form.formState.isDirty}
      onSubmit={form.handleSubmit((values) => save(values, "published"))}
      actions={
        <>
          <Button type="submit">
            <Upload />
            {isAr ? "نشر القسم" : "Publish section"}
          </Button>
          <Button type="button" variant="outline" onClick={form.handleSubmit((values) => save(values, "draft"))}>
            <Save />
            {isAr ? "حفظ كمسودة" : "Save draft"}
          </Button>
          <Button asChild variant="outline">
            <Link href="/" target="_blank">
              <Eye />
              {isAr ? "معاينة قبل النشر" : "Preview"}
            </Link>
          </Button>
        </>
      }
      aside={
        <FormSection title={isAr ? "إعدادات الظهور والنشر" : "Visibility"}>
          <SummaryRow label={isAr ? "حالة القسم الحالية" : "Current state"}>
            <Badge variant={section.status === "published" ? "success" : "warning"}>
              {section.status === "published" ? (isAr ? "منشور" : "Published") : isAr ? "مسودة" : "Draft"}
            </Badge>
          </SummaryRow>
          <CheckboxField control={control} name="visible" label={isAr ? "إظهار القسم في الصفحة الرئيسية" : "Show on the homepage"} />
          <TextField control={control} name="order" dir="ltr" inputMode="numeric" label={isAr ? "ترتيب القسم" : "Order"} />
          <Button asChild variant="link" size="sm">
            <Link href={`${CONTENT_PATH}?tab=publishing`}>
              <History />
              {isAr ? "عرض سجل إصدارات هذا القسم" : "Version history"}
            </Link>
          </Button>
        </FormSection>
      }
    >
      {cards.length === 0 ? (
        <FormSection title={isAr ? "محتوى القسم" : "Section content"}>
          <TextField control={control} name="name" required label={isAr ? "اسم القسم" : "Section name"} />
          <TextareaField control={control} name="summary" required rows={4} label={isAr ? "المحتوى النصي للقسم" : "Section copy"} />
        </FormSection>
      ) : (
        cards.map((card, index) => (
          <FormSection
            key={index}
            title={
              index === 0
                ? isAr ? "البطاقة الأولى: اطلب بالروشتة" : "First card: order by prescription"
                : isAr ? "البطاقة الثانية: اطلب بالتأمين" : "Second card: order with insurance"
            }
            className="md:grid-cols-2"
          >
            <TextField control={control} name={`cards.${index}.title`} required label={isAr ? "العنوان الرئيسي للبطاقة" : "Card title"} />
            <TextField control={control} name={`cards.${index}.ctaLabel`} required label={isAr ? "نص زر الإجراء (CTA)" : "Button label"} />
            <TextareaField control={control} name={`cards.${index}.description`} required className="md:col-span-2" label={isAr ? "الوصف المختصر" : "Short description"} />
            <SelectField
              control={control}
              name={`cards.${index}.href`}
              required
              label={isAr ? "المسار المستهدف (مقيد بصفحات الموقع)" : "Target page"}
              options={PATHS.map((path) => ({ value: path, label: `\u2066${path}\u2069` }))}
            />
            <MediaPickerField control={control} name={`cards.${index}.imageUrl`} label={isAr ? "صورة البطاقة" : "Card image"} />
          </FormSection>
        ))
      )}
    </AdminFormPage>
  );
}
