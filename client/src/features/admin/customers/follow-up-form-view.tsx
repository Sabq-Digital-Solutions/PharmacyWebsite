"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { useLocale } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { useAdmin, useAdminState } from "@/features/admin/admin-context";
import {
  CUSTOMERS_PATH,
  INITIAL_FOLLOWUPS,
  type FollowUpTask,
} from "@/features/admin/customers/customer-shared";
import { SelectField, TextareaField, TextField } from "@/features/admin/forms/form-fields";
import { AdminFormPage, FormSection } from "@/features/admin/forms/form-page";
import { Link, useRouter } from "@/i18n/navigation";
import { egyptianPhoneRegex } from "@/lib/validators";

const FOLLOWUP_TAB = `${CUSTOMERS_PATH}?tab=followup`;

const followUpSchema = z.object({
  customerName: z.string().trim().min(3, "minLength"),
  customerPhone: z.string().trim().regex(egyptianPhoneRegex, "invalidPhone"),
  reason: z.string().trim().min(3, "required"),
  channel: z.string().min(1, "required"),
  priority: z.enum(["high", "normal"]),
  assignee: z.string().min(1, "required"),
});

export function AdminFollowUpFormView() {
  const isAr = useLocale() === "ar";
  const router = useRouter();
  const { users } = useAdmin();
  const [, setFollowUps] = useAdminState<FollowUpTask[]>("customers.followUps", INITIAL_FOLLOWUPS);
  const form = useForm<z.infer<typeof followUpSchema>>({
    resolver: zodResolver(followUpSchema),
    defaultValues: {
      customerName: "",
      customerPhone: "",
      reason: "",
      channel: "مكالمة هاتفية",
      priority: "normal",
      assignee: "إيمان خالد",
    },
  });
  const { control } = form;

  const save = (values: z.infer<typeof followUpSchema>) => {
    setFollowUps((prev) => [
      {
        ...values,
        id: `FU-${205 + prev.length}`,
        dueLabel: values.priority === "high" ? "اليوم • عاجل" : "خلال 3 أيام",
        status: "open",
      },
      ...prev,
    ]);
    toast.success(isAr ? "تمت إضافة مهمة المتابعة" : "Follow-up task added");
    router.push(FOLLOWUP_TAB);
  };

  const title = isAr ? "إضافة مهمة متابعة عميل" : "Add a follow-up task";

  return (
    <AdminFormPage
      back={{ href: FOLLOWUP_TAB, label: isAr ? "العودة إلى قائمة المتابعة" : "Back to follow-ups" }}
      crumbs={[isAr ? "العملاء" : "Customers", isAr ? "المتابعة" : "Follow-up", title]}
      title={title}
      dirty={form.formState.isDirty}
      onSubmit={form.handleSubmit(save)}
      actions={
        <>
          <Button type="submit">
            <Save />
            {isAr ? "حفظ المهمة" : "Save task"}
          </Button>
          <Button asChild variant="ghost">
            <Link href={FOLLOWUP_TAB}>{isAr ? "إلغاء" : "Cancel"}</Link>
          </Button>
        </>
      }
    >
      <FormSection title={isAr ? "تفاصيل المهمة" : "Task details"} className="md:grid-cols-2">
        <TextField control={control} name="customerName" required label={isAr ? "اسم العميل" : "Customer name"} />
        <TextField control={control} name="customerPhone" required dir="ltr" inputMode="tel" placeholder="010XXXXXXXX" label={isAr ? "رقم الموبايل" : "Mobile"} />
        <TextareaField control={control} name="reason" required className="md:col-span-2" label={isAr ? "سبب المتابعة" : "Reason"} />
        <SelectField
          control={control}
          name="channel"
          label={isAr ? "قناة التواصل" : "Channel"}
          options={[
            { value: "مكالمة هاتفية", label: isAr ? "مكالمة هاتفية" : "Phone call" },
            { value: "واتساب", label: isAr ? "واتساب" : "WhatsApp" },
            { value: "رسالة SMS", label: isAr ? "رسالة SMS" : "SMS" },
          ]}
        />
        <SelectField
          control={control}
          name="priority"
          label={isAr ? "الأولوية" : "Priority"}
          options={[
            { value: "high", label: isAr ? "عاجلة" : "High" },
            { value: "normal", label: isAr ? "عادية" : "Normal" },
          ]}
        />
        <SelectField
          control={control}
          name="assignee"
          label={isAr ? "المسؤول" : "Assignee"}
          options={Array.from(new Set(["إيمان خالد", ...users.map((u) => u.name)])).map((name) => ({ value: name, label: name }))}
        />
      </FormSection>
    </AdminFormPage>
  );
}
