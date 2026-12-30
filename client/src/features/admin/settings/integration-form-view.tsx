"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { useLocale } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { useAdminState } from "@/features/admin/admin-context";
import { TextField } from "@/features/admin/forms/form-fields";
import { AdminFormPage, FormSection, RecordNotFound } from "@/features/admin/forms/form-page";
import {
  INTEGRATIONS,
  SETTINGS_PATH,
  type IntegrationConfig,
} from "@/features/admin/settings/integrations-shared";
import { Link, useRouter } from "@/i18n/navigation";

const INTEGRATIONS_TAB = `${SETTINGS_PATH}?tab=integrations`;

const integrationSchema = z.object({
  environment: z.string().trim().min(1, "required"),
  endpoint: z.url({ protocol: /^https$/, error: "invalidUrl" }),
});

export function AdminIntegrationFormView({ integrationId }: { integrationId: string }) {
  const isAr = useLocale() === "ar";
  const router = useRouter();
  const [configs, setConfigs] = useAdminState<Record<string, IntegrationConfig>>("settings.integrations", {});
  const integration = INTEGRATIONS.find((item) => item.id === integrationId);
  const form = useForm<IntegrationConfig>({
    resolver: zodResolver(integrationSchema),
    defaultValues: configs[integrationId] ?? {
      environment: "Production (Suez Central)",
      endpoint: "https://api.alomran-pharmacy.eg/v1/integrations",
    },
  });
  const { control } = form;

  if (!integration) {
    return (
      <RecordNotFound back={{ href: INTEGRATIONS_TAB, label: isAr ? "العودة إلى التكاملات" : "Back to integrations" }} />
    );
  }
  const name = isAr ? integration.name.ar : integration.name.en;

  const save = (values: IntegrationConfig) => {
    setConfigs((prev) => ({ ...prev, [integration.id]: values }));
    toast.success(isAr ? "تم حفظ إعدادات التكامل" : "Integration settings saved");
    router.push(INTEGRATIONS_TAB);
  };

  return (
    <AdminFormPage
      back={{ href: INTEGRATIONS_TAB, label: isAr ? "العودة إلى التكاملات" : "Back to integrations" }}
      crumbs={[isAr ? "الإعدادات" : "Settings", isAr ? "التكاملات" : "Integrations", name]}
      title={`${isAr ? "إعدادات ربط:" : "Configure:"} ${name}`}
      description={isAr ? integration.desc.ar : integration.desc.en}
      dirty={form.formState.isDirty}
      onSubmit={form.handleSubmit(save)}
      actions={
        <>
          <Button type="submit">
            <Save />
            {isAr ? "حفظ الإعدادات" : "Save settings"}
          </Button>
          <Button asChild variant="ghost">
            <Link href={INTEGRATIONS_TAB}>{isAr ? "إلغاء" : "Cancel"}</Link>
          </Button>
        </>
      }
    >
      <FormSection title={isAr ? "بيانات الربط" : "Connection"}>
        <TextField control={control} name="environment" required dir="ltr" label={isAr ? "بيئة التشغيل" : "Environment"} />
        <TextField control={control} name="endpoint" required dir="ltr" label={isAr ? "عنوان الربط (Endpoint)" : "Endpoint URL"} />
      </FormSection>
    </AdminFormPage>
  );
}
