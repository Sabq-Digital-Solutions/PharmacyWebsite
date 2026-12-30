"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { useLocale } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { useAdminState } from "@/features/admin/admin-context";
import {
  CheckboxField,
  CheckboxGroupField,
  SelectField,
  TextField,
} from "@/features/admin/forms/form-fields";
import { AdminFormPage, FormSection, RecordNotFound } from "@/features/admin/forms/form-page";
import {
  INITIAL_RULES,
  INITIAL_TEMPLATES,
  NOTIFICATIONS_PATH,
  type NotifRule,
  type NotifTemplate,
} from "@/features/admin/notifications/notification-shared";
import { Link, useRouter } from "@/i18n/navigation";

const RULES_TAB = `${NOTIFICATIONS_PATH}?tab=rules`;
const ROLES = [
  { value: "Owner", ar: "مدير النظام (المالك)" },
  { value: "Manager", ar: "مشرف الفرع" },
  { value: "Pharmacist", ar: "صيدلي المراجعة" },
  { value: "Inventory Staff", ar: "مسؤول المخزون" },
  { value: "Customer Service", ar: "خدمة العملاء" },
];

const ruleSchema = z.object({
  name: z.string().trim().min(3, "minLength"),
  trigger: z.string().trim().min(3, "minLength"),
  priority: z.enum(["urgent", "high", "normal"]),
  templateId: z.string(),
  roles: z.array(z.string()).min(1, "selectOne"),
  enabled: z.boolean(),
});

type RuleValues = z.infer<typeof ruleSchema>;

export function AdminNotificationRuleView({ ruleId }: { ruleId: string }) {
  const isAr = useLocale() === "ar";
  const [rules] = useAdminState<NotifRule[]>("notifications.rules", INITIAL_RULES);
  const rule = rules.find((item) => item.id === ruleId);
  if (!rule) {
    return <RecordNotFound back={{ href: RULES_TAB, label: isAr ? "العودة إلى القواعد" : "Back to rules" }} />;
  }
  return <RuleForm rule={rule} />;
}

function RuleForm({ rule }: { rule: NotifRule }) {
  const isAr = useLocale() === "ar";
  const router = useRouter();
  const [, setRules] = useAdminState<NotifRule[]>("notifications.rules", INITIAL_RULES);
  const [templates] = useAdminState<NotifTemplate[]>("notifications.templates", INITIAL_TEMPLATES);
  const form = useForm<RuleValues>({
    resolver: zodResolver(ruleSchema),
    defaultValues: {
      name: rule.name,
      trigger: rule.trigger,
      priority: rule.priority,
      templateId: rule.templateId ?? "",
      roles: rule.roles.split(",").map((role) => role.trim()),
      enabled: rule.enabled,
    },
  });
  const { control } = form;

  const save = (values: RuleValues) => {
    setRules((prev) =>
      prev.map((item) => (item.id === rule.id ? { ...item, ...values, roles: values.roles.join(", ") } : item)),
    );
    toast.success(isAr ? "تم حفظ تعديلات القاعدة" : "Rule saved");
    router.push(RULES_TAB);
  };

  return (
    <AdminFormPage
      back={{ href: RULES_TAB, label: isAr ? "العودة إلى القواعد" : "Back to rules" }}
      crumbs={[isAr ? "مركز الإشعارات" : "Notifications", isAr ? "قواعد التنبيه" : "Rules", rule.name]}
      title={`${isAr ? "تعديل قاعدة:" : "Edit rule:"} ${rule.name}`}
      dirty={form.formState.isDirty}
      onSubmit={form.handleSubmit(save)}
      actions={
        <>
          <Button type="submit">
            <Save />
            {isAr ? "حفظ التعديلات" : "Save changes"}
          </Button>
          <Button asChild variant="ghost">
            <Link href={RULES_TAB}>{isAr ? "إلغاء" : "Cancel"}</Link>
          </Button>
        </>
      }
    >
      <FormSection title={isAr ? "بيانات القاعدة" : "Rule"} className="md:grid-cols-2">
        <TextField control={control} name="name" required label={isAr ? "اسم القاعدة" : "Rule name"} />
        <SelectField
          control={control}
          name="priority"
          label={isAr ? "الأولوية" : "Priority"}
          options={[
            { value: "urgent", label: isAr ? "عاجلة جداً" : "Urgent" },
            { value: "high", label: isAr ? "عالية" : "High" },
            { value: "normal", label: isAr ? "عادية" : "Normal" },
          ]}
        />
        <TextField control={control} name="trigger" required className="md:col-span-2" label={isAr ? "الحدث المشغِّل" : "Trigger"} />
        <SelectField
          control={control}
          name="templateId"
          label={isAr ? "قالب الرسالة" : "Message template"}
          placeholder={isAr ? "بدون قالب" : "No template"}
          options={templates.map((template) => ({ value: template.id, label: template.title }))}
        />
        <CheckboxField control={control} name="enabled" label={isAr ? "القاعدة مفعّلة" : "Rule enabled"} />
      </FormSection>

      <FormSection title={isAr ? "المستلمون والقنوات" : "Recipients and channels"}>
        <CheckboxGroupField
          control={control}
          name="roles"
          required
          label={isAr ? "الأدوار المستلمة" : "Target roles"}
          optionsClassName="md:grid-cols-2"
          options={ROLES.map((role) => ({ value: role.value, label: isAr ? role.ar : role.value }))}
        />
        <p className="rounded-lg bg-info-soft p-3 text-xs">
          {isAr
            ? "القناة المتصلة حالياً: إشعارات لوحة التحكم الداخلية. البريد وSMS وواتساب غير متصلة."
            : "Connected channel: in-app only. Email, SMS and WhatsApp are not connected."}
        </p>
      </FormSection>
    </AdminFormPage>
  );
}
