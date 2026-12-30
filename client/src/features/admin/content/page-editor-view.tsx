"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Bold, CheckCircle2, Eye, Italic, Link2, List } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useController, useForm, useWatch, type Control } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAdminState } from "@/features/admin/admin-context";
import {
  CONTENT_PATH,
  INITIAL_PAGES,
  type StaticPageItem,
} from "@/features/admin/content/content-shared";
import { MediaPickerField } from "@/features/admin/content/media-picker-field";
import { TextareaField, TextField } from "@/features/admin/forms/form-fields";
import { AdminFormPage, FormSection, RecordNotFound } from "@/features/admin/forms/form-page";
import { useRouter } from "@/i18n/navigation";

const PAGES_TAB = `${CONTENT_PATH}?tab=pages`;

const pageSchema = z.object({
  title: z.string().trim().min(3, "minLength"),
  body: z.string().trim().min(10, "minLength"),
  seoTitle: z.string().trim().min(3, "minLength"),
  seoDescription: z.string().trim(),
  imageUrl: z.string(),
});

type PageValues = z.infer<typeof pageSchema>;

export function AdminStaticPageEditorView({ pageId }: { pageId: string }) {
  const isAr = useLocale() === "ar";
  const [pages] = useAdminState<StaticPageItem[]>("content.pages", INITIAL_PAGES);
  const page = pages.find((item) => item.id === pageId);
  if (!page) {
    return (
      <RecordNotFound back={{ href: PAGES_TAB, label: isAr ? "العودة إلى الصفحات الثابتة" : "Back to pages" }} />
    );
  }
  return <PageForm page={page} />;
}

function PageForm({ page }: { page: StaticPageItem }) {
  const isAr = useLocale() === "ar";
  const router = useRouter();
  const [, setPages] = useAdminState<StaticPageItem[]>("content.pages", INITIAL_PAGES);
  const [preview, setPreview] = React.useState<PageValues | null>(null);

  const form = useForm<PageValues>({
    resolver: zodResolver(pageSchema),
    defaultValues: {
      title: page.title,
      body: page.body,
      seoTitle: page.seoTitle,
      seoDescription: page.seoDescription,
      imageUrl: page.imageUrl ?? "",
    },
  });
  const { control } = form;

  const save = (values: PageValues) => {
    setPages((prev) =>
      prev.map((item) =>
        item.id === page.id
          ? { ...item, ...values, status: "published", updatedAt: "2026-12-29 12:00" }
          : item,
      ),
    );
    toast.success(isAr ? "تم حفظ ونشر الصفحة" : "Page saved and published");
    router.push(PAGES_TAB);
  };

  return (
    <AdminFormPage
      back={{ href: PAGES_TAB, label: isAr ? "العودة إلى الصفحات الثابتة" : "Back to pages" }}
      crumbs={[isAr ? "إدارة محتوى الموقع" : "Website content", isAr ? "الصفحات الثابتة" : "Static pages", page.title]}
      title={`${isAr ? "محرر الصفحة الثابتة:" : "Edit page:"} ${page.title} (${page.slug})`}
      dirty={form.formState.isDirty}
      onSubmit={form.handleSubmit(save)}
      actions={
        <>
          <Button type="submit">
            <CheckCircle2 />
            {isAr ? "حفظ ونشر التعديلات" : "Save and publish"}
          </Button>
          <Button type="button" variant="outline" onClick={() => setPreview(form.getValues())}>
            <Eye />
            {isAr ? "معاينة الصفحة" : "Preview"}
          </Button>
        </>
      }
      aside={
        <>
          <FormSection title={isAr ? "صورة الصفحة التعريفية" : "Page image"}>
            <MediaPickerField control={control} name="imageUrl" label={isAr ? "تغيير الصورة" : "Change image"} />
          </FormSection>
          <FormSection title={isAr ? "بيانات السيو (SEO)" : "SEO"}>
            <SeoWarning control={control} />
            <TextField control={control} name="seoTitle" required label={isAr ? "عنوان السيو (Meta Title)" : "Meta title"} />
            <TextareaField control={control} name="seoDescription" label={isAr ? "الوصف التعريفي (Meta Description)" : "Meta description"} />
          </FormSection>
        </>
      }
    >
      <FormSection title={isAr ? "محتوى الصفحة" : "Page content"} className="md:grid-cols-2">
        <TextField control={control} name="title" required label={isAr ? "عنوان الصفحة (H1)" : "Heading (H1)"} />
        <Field className="gap-1.5">
          <FieldLabel htmlFor="page-slug">{isAr ? "الرابط (Slug)" : "Slug"}</FieldLabel>
          <Input id="page-slug" dir="ltr" readOnly value={page.slug} />
        </Field>
        <BodyEditor control={control} />
      </FormSection>

      <Dialog open={preview !== null} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{preview?.title}</DialogTitle>
          </DialogHeader>
          <p className="text-sm leading-6 whitespace-pre-wrap">{preview?.body}</p>
        </DialogContent>
      </Dialog>
    </AdminFormPage>
  );
}

function SeoWarning({ control }: { control: Control<PageValues> }) {
  const isAr = useLocale() === "ar";
  const description = useWatch({ control, name: "seoDescription" });
  if (description.trim()) return null;
  return (
    <p className="rounded-lg bg-warning-soft p-3 text-xs text-warning-soft-foreground">
      {isAr
        ? "تنبيه: الوصف التعريفي (Meta Description) غير مكتمل."
        : "The meta description is empty."}
    </p>
  );
}

/** Plain text with a small markdown toolbar. */
function BodyEditor({ control }: { control: Control<PageValues> }) {
  const isAr = useLocale() === "ar";
  const t = useTranslations("validation");
  const {
    field: { ref: inputRef, value: body, onChange, onBlur },
    fieldState,
  } = useController({ control, name: "body" });
  const message = fieldState.error?.message;

  const wrap = (before: string, after = before) => {
    const element = document.getElementById("page-body") as HTMLTextAreaElement | null;
    if (!element) return;
    const { selectionStart, selectionEnd, value } = element;
    onChange(
      value.slice(0, selectionStart) +
        before +
        value.slice(selectionStart, selectionEnd) +
        after +
        value.slice(selectionEnd),
    );
    element.focus();
  };

  const tools = [
    { label: isAr ? "عريض" : "Bold", icon: Bold, run: () => wrap("**") },
    { label: isAr ? "مائل" : "Italic", icon: Italic, run: () => wrap("*") },
    { label: isAr ? "قائمة" : "List", icon: List, run: () => wrap("\n- ", "") },
    { label: isAr ? "رابط" : "Link", icon: Link2, run: () => wrap("[", "](https://)") },
  ];

  return (
    <Field data-invalid={message ? true : undefined} className="gap-1.5 md:col-span-2">
      <FieldLabel htmlFor="page-body">{isAr ? "المحتوى التعريفي" : "Body"}</FieldLabel>
      <div className="flex gap-1 rounded-t-lg border border-border bg-muted/40 p-1">
        {tools.map(({ label, icon: Icon, run }) => (
          <Button key={label} type="button" variant="ghost" size="icon-xs" aria-label={label} onClick={run}>
            <Icon />
          </Button>
        ))}
      </div>
      <Textarea
        value={body}
        onChange={onChange}
        onBlur={onBlur}
        ref={inputRef}
        id="page-body"
        rows={10}
        aria-invalid={message ? true : undefined}
      />
      <FieldError>{message ? (t.has(message) ? t(message) : message) : undefined}</FieldError>
    </Field>
  );
}
