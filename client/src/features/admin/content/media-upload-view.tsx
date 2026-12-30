"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { FileUp, Save, Trash2 } from "lucide-react";
import { useLocale } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAdminState } from "@/features/admin/admin-context";
import {
  CONTENT_PATH,
  INITIAL_MEDIA,
  type MediaAssetItem,
} from "@/features/admin/content/content-shared";
import { SelectField, TextField } from "@/features/admin/forms/form-fields";
import { AdminFormPage, FormSection } from "@/features/admin/forms/form-page";
import { Link, useRouter } from "@/i18n/navigation";
import { isAcceptedUpload } from "@/lib/validators";

const MEDIA_TAB = `${CONTENT_PATH}?tab=media`;
const FOLDERS = ["البنرات الترويجية", "صور المنتجات", "الصفحات الثابتة"];

const uploadSchema = z.object({
  folder: z.string().min(1, "required"),
  alt: z.string().trim().min(3, "minLength"),
});

type PickedFile = { name: string; size: number; url: string };

export function AdminMediaUploadView() {
  const isAr = useLocale() === "ar";
  const router = useRouter();
  const [, setMedia] = useAdminState<MediaAssetItem[]>("content.media", INITIAL_MEDIA);
  const [files, setFiles] = React.useState<PickedFile[]>([]);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const form = useForm<z.infer<typeof uploadSchema>>({
    resolver: zodResolver(uploadSchema),
    defaultValues: { folder: FOLDERS[0], alt: "" },
  });
  const { control } = form;

  const add = (list: FileList | null) => {
    const chosen = Array.from(list ?? []);
    const accepted = chosen.filter((file) => file.type.startsWith("image/") && isAcceptedUpload(file));
    if (accepted.length < chosen.length) {
      toast.error(isAr ? "صور JPG أو PNG أو WebP بحد أقصى 5 ميجابايت" : "JPG, PNG or WebP images up to 5 MB");
    }
    setFiles((prev) => [
      ...prev,
      ...accepted.map((file) => ({ name: file.name, size: file.size, url: URL.createObjectURL(file) })),
    ]);
  };

  const save = (values: z.infer<typeof uploadSchema>) => {
    if (files.length === 0) {
      toast.error(isAr ? "اختار ملف الأول" : "Choose a file first");
      return;
    }
    setMedia((prev) => [
      ...files.map((file, index) => ({
        id: `med-${prev.length}-${index}`,
        filename: file.name,
        url: file.url,
        dimensions: "—",
        size: `${Math.ceil(file.size / 1024)} KB`,
        alt: values.alt,
        folder: values.folder,
        usedIn: [],
        uploadedAt: "2026-12-29",
      })),
      ...prev,
    ]);
    toast.success(isAr ? "تمت إضافة الملفات لمكتبة الوسائط" : "Added to the media library");
    router.push(MEDIA_TAB);
  };

  return (
    <AdminFormPage
      back={{ href: MEDIA_TAB, label: isAr ? "العودة إلى مكتبة الوسائط" : "Back to media library" }}
      crumbs={[isAr ? "إدارة محتوى الموقع" : "Website content", isAr ? "رفع وسائط" : "Upload media"]}
      title={isAr ? "رفع وسائط جديدة" : "Upload media"}
      description={
        isAr
          ? "رفع صور البنرات والصفحات مع إدخال النص البديل (Alt Text) لتحسين إمكانية الوصول والسيو."
          : "Upload banner and page images with alt text for accessibility and SEO."
      }
      dirty={files.length > 0}
      onSubmit={form.handleSubmit(save)}
      footer={
        <>
          <Button type="submit">
            <Save />
            {isAr ? "رفع وحفظ" : "Upload and save"}
          </Button>
          <Button asChild variant="ghost">
            <Link href={MEDIA_TAB}>{isAr ? "إلغاء" : "Cancel"}</Link>
          </Button>
        </>
      }
    >
      <Card
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          add(event.dataTransfer.files);
        }}
        className="items-center gap-3 border-dashed p-8 text-center"
      >
        <FileUp className="size-9 text-info" />
        <p className="font-bold text-primary">
          {isAr ? "اسحب الصور وأفلتها هنا أو اختر من جهازك" : "Drop images here or choose them"}
        </p>
        <p className="text-xs text-muted-foreground">
          {isAr ? "الصيغ المدعومة: JPG, PNG, WebP (بحد أقصى 5 ميجابايت للملف)" : "JPG, PNG or WebP, up to 5 MB each"}
        </p>
        <Button type="button" onClick={() => inputRef.current?.click()}>
          {isAr ? "اختيار ملفات" : "Choose files"}
        </Button>
        <Input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          className="hidden"
          onChange={(event) => {
            add(event.target.files);
            event.target.value = "";
          }}
        />
        {files.length > 0 ? (
          <ul className="flex w-full flex-col gap-2 text-sm">
            {files.map((file) => (
              <li key={file.url} className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2">
                <span className="truncate">{file.name}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label={isAr ? "إزالة" : "Remove"}
                  onClick={() => setFiles((prev) => prev.filter((item) => item.url !== file.url))}
                >
                  <Trash2 />
                </Button>
              </li>
            ))}
          </ul>
        ) : null}
      </Card>

      <FormSection title={isAr ? "بيانات الملف قبل الحفظ" : "File details"} className="md:grid-cols-2">
        <SelectField
          control={control}
          name="folder"
          label={isAr ? "التصنيف / المجلد" : "Folder"}
          options={FOLDERS.map((value) => ({ value, label: value }))}
        />
        <TextField
          control={control}
          name="alt"
          required
          label={isAr ? "النص البديل (Alt Text)" : "Alt text"}
          placeholder={isAr ? "وصف مختصر للصورة باللغة العربية..." : "Short description of the image..."}
        />
      </FormSection>
    </AdminFormPage>
  );
}
