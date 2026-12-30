"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, Save } from "lucide-react";
import { useLocale } from "next-intl";
import { useForm, useWatch, type Control } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAdminState } from "@/features/admin/admin-context";
import { TextareaField, TextField } from "@/features/admin/forms/form-fields";
import { AdminFormPage, FormSection, RecordNotFound } from "@/features/admin/forms/form-page";
import {
  INITIAL_TEMPLATES,
  NOTIFICATIONS_PATH,
  type NotifTemplate,
} from "@/features/admin/notifications/notification-shared";
import { Link, useRouter } from "@/i18n/navigation";

const TEMPLATES_TAB = `${NOTIFICATIONS_PATH}?tab=templates`;
const SAMPLE: Record<string, string> = {
  order_number: "ORD-2026-4189",
  branch_name: "فرع شارع الجيش",
  created_at: "2026-12-29 14:00",
  claim_ref: "CLM-2026-118",
  provider: "نيكست كير",
  customer_name: "منى السيد",
  card_number: "NC-44821",
  batch_code: "IMP-2026-031",
  error_reason: "انتهاء مهلة الاتصال",
};

const templateSchema = z.object({
  title: z.string().trim().min(3, "minLength"),
  subject: z.string().trim().min(3, "minLength"),
  body: z.string().trim().min(10, "minLength"),
});

type TemplateValues = z.infer<typeof templateSchema>;

const fill = (text: string) => text.replace(/\{\{(\w+)\}\}/g, (match, key: string) => SAMPLE[key] ?? match);

export function AdminNotificationTemplateView({ templateId }: { templateId: string }) {
  const isAr = useLocale() === "ar";
  const [templates] = useAdminState<NotifTemplate[]>("notifications.templates", INITIAL_TEMPLATES);
  const template = templates.find((item) => item.id === templateId);
  if (!template) {
    return <RecordNotFound back={{ href: TEMPLATES_TAB, label: isAr ? "العودة إلى القوالب" : "Back to templates" }} />;
  }
  return <TemplateForm template={template} />;
}

function TemplateForm({ template }: { template: NotifTemplate }) {
  const isAr = useLocale() === "ar";
  const router = useRouter();
  const [, setTemplates] = useAdminState<NotifTemplate[]>("notifications.templates", INITIAL_TEMPLATES);
  const form = useForm<TemplateValues>({
    resolver: zodResolver(templateSchema),
    defaultValues: { title: template.title, subject: template.subject, body: template.body },
  });
  const { control } = form;

  const save = (values: TemplateValues) => {
    setTemplates((prev) => prev.map((item) => (item.id === template.id ? { ...item, ...values } : item)));
    toast.success(isAr ? "تم تحديث القالب" : "Template saved");
    router.push(TEMPLATES_TAB);
  };

  const insert = (name: string) =>
    form.setValue("body", `${form.getValues("body")} {{${name}}}`, { shouldDirty: true, shouldValidate: true });

  return (
    <AdminFormPage
      back={{ href: TEMPLATES_TAB, label: isAr ? "العودة إلى القوالب" : "Back to templates" }}
      crumbs={[isAr ? "مركز الإشعارات" : "Notifications", isAr ? "القوالب" : "Templates", template.title]}
      title={`${isAr ? "تعديل قالب:" : "Edit template:"} ${template.title}`}
      dirty={form.formState.isDirty}
      onSubmit={form.handleSubmit(save)}
      actions={
        <>
          <Button type="submit">
            <Save />
            {isAr ? "حفظ القالب" : "Save template"}
          </Button>
          <Button asChild variant="ghost">
            <Link href={TEMPLATES_TAB}>{isAr ? "إلغاء" : "Cancel"}</Link>
          </Button>
        </>
      }
      aside={<Preview control={control} />}
    >
      <FormSection title={isAr ? "محتوى القالب" : "Template content"}>
        <TextField control={control} name="title" required label={isAr ? "اسم القالب" : "Template name"} />
        <TextField control={control} name="subject" required label={isAr ? "العنوان" : "Subject"} />
        <TextareaField control={control} name="body" required rows={6} label={isAr ? "نص القالب" : "Body"} />
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">{isAr ? "إدراج متغير:" : "Insert variable:"}</span>
          {["order_number", "branch_name", "created_at"].map((name) => (
            <Button key={name} type="button" variant="outline" size="xs" dir="ltr" onClick={() => insert(name)}>
              {`{{${name}}}`}
            </Button>
          ))}
        </div>
      </FormSection>
    </AdminFormPage>
  );
}

function Preview({ control }: { control: Control<TemplateValues> }) {
  const isAr = useLocale() === "ar";
  const [subject, body] = useWatch({ control, name: ["subject", "body"] });
  return (
    <Card className="gap-2 p-4">
      <h2 className="flex items-center gap-1.5 text-sm font-bold text-primary">
        <Eye className="size-4 text-info" />
        {isAr ? "معاينة حية" : "Live preview"}
      </h2>
      <p className="text-sm font-semibold">{fill(subject)}</p>
      <p className="text-xs leading-5 text-muted-foreground">{fill(body)}</p>
    </Card>
  );
}
