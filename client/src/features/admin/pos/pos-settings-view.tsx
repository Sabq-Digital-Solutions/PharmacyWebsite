"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, PlugZap, Save } from "lucide-react";
import { useLocale } from "next-intl";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAdmin, useAdminState } from "@/features/admin/admin-context";
import { CheckboxField, SelectField, TextField } from "@/features/admin/forms/form-fields";
import { AdminFormPage, FormSection, RecordNotFound } from "@/features/admin/forms/form-page";
import { defaultPosEndpoint, POS_PATH, type PosBranchConfig } from "@/features/admin/pos/pos-shared";
import { Link, useRouter } from "@/i18n/navigation";
import type { AdminBranch } from "@/types/admin";

const BRANCHES_TAB = `${POS_PATH}?tab=branches`;

const httpsUrl = z.url({ protocol: /^https$/, error: "invalidUrl" });

const settingsSchema = z.object({
  provider: z.string().trim().min(2, "required"),
  mode: z.enum(["api", "webhook", "file"]),
  endpoint: httpsUrl,
  externalBranchId: z.string().trim(),
  authType: z.enum(["api_key", "oauth", "none"]),
  webhook: z.union([z.literal(""), httpsUrl], { error: "invalidUrl" }),
  autoSync: z.boolean(),
});

type SettingsValues = z.infer<typeof settingsSchema>;

export function AdminPosSettingsView({ branchId }: { branchId: string }) {
  const isAr = useLocale() === "ar";
  const { branches } = useAdmin();
  const branch = branches.find((item) => item.id === branchId);
  if (!branch) {
    return <RecordNotFound back={{ href: BRANCHES_TAB, label: isAr ? "العودة إلى تكامل الفروع" : "Back to integrations" }} />;
  }
  return <SettingsForm branch={branch} />;
}

function SettingsForm({ branch }: { branch: AdminBranch }) {
  const isAr = useLocale() === "ar";
  const router = useRouter();
  const { updateBranch } = useAdmin();
  const [configs, setConfigs] = useAdminState<Record<string, PosBranchConfig>>("pos.config", {});
  const saved = configs[branch.id];
  const [keySuffix, setKeySuffix] = React.useState("7F2A");
  const [testResult, setTestResult] = React.useState<"idle" | "ok" | "failed">("idle");
  const form = useForm<SettingsValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      provider: branch.posSystem,
      mode: saved?.mode ?? "api",
      endpoint: saved?.endpoint ?? defaultPosEndpoint(branch.code),
      externalBranchId: saved?.externalBranchId ?? branch.code,
      authType: saved?.authType ?? "api_key",
      webhook: saved?.webhook ?? "",
      autoSync: saved?.autoSync ?? true,
    },
  });
  const { control } = form;

  const save = ({ provider, ...config }: SettingsValues) => {
    updateBranch(branch.id, { posSystem: provider });
    setConfigs((prev) => ({ ...prev, [branch.id]: config }));
    toast.success(isAr ? "تم حفظ إعدادات تكامل الفرع" : "Branch POS settings saved");
    router.push(BRANCHES_TAB);
  };

  const test = async () => setTestResult((await form.trigger()) ? "ok" : "failed");

  const rotate = () => {
    const [next] = crypto.getRandomValues(new Uint16Array(1));
    setKeySuffix(next.toString(16).toUpperCase().padStart(4, "0"));
    toast.info(isAr ? "تم تدوير المفتاح (محاكاة)" : "Key rotated (mock)");
  };

  return (
    <AdminFormPage
      back={{ href: BRANCHES_TAB, label: isAr ? "العودة إلى تكامل الفروع" : "Back to integrations" }}
      crumbs={[isAr ? "تكامل POS" : "POS integration", branch.name]}
      title={`${isAr ? "إعدادات ربط POS:" : "POS connection:"} ${branch.name}`}
      description={isAr ? "مبيعات POS منفصلة تماماً عن طلبات الموقع." : "POS sales stay separate from website orders."}
      dirty={form.formState.isDirty}
      onSubmit={form.handleSubmit(save)}
      actions={
        <>
          <Button type="submit">
            <Save />
            {isAr ? "حفظ الإعدادات" : "Save settings"}
          </Button>
          <Button type="button" variant="outline" onClick={test}>
            <PlugZap />
            {isAr ? "اختبار الاتصال" : "Test connection"}
          </Button>
          <Button asChild variant="ghost">
            <Link href={BRANCHES_TAB}>{isAr ? "إلغاء" : "Cancel"}</Link>
          </Button>
        </>
      }
      aside={
        <Card className="gap-2 p-4" aria-live="polite">
          <h2 className="text-sm font-bold text-primary">{isAr ? "نتيجة اختبار الاتصال" : "Connection test"}</h2>
          <p className="text-xs text-muted-foreground">
            {testResult === "idle"
              ? isAr ? "لم يتم الاختبار بعد." : "Not tested yet."
              : testResult === "ok"
                ? isAr ? "الإعدادات صالحة (محاكاة بدون اتصال فعلي حتى ربط الخادم)." : "Settings are valid (mock; no real call until the backend exists)."
                : isAr ? "فشل الاختبار: راجع الحقول المطلوبة." : "Test failed: check the highlighted fields."}
          </p>
        </Card>
      }
    >
      <FormSection title={isAr ? "بيانات المزوّد" : "Provider"} className="md:grid-cols-2">
        <TextField control={control} name="provider" required label={isAr ? "مزوّد POS الخارجي" : "POS provider"} />
        <SelectField
          control={control}
          name="mode"
          label={isAr ? "نمط الربط" : "Mode"}
          options={[
            { value: "api", label: "REST API" },
            { value: "webhook", label: "Webhook" },
            { value: "file", label: isAr ? "ملفات Excel/CSV" : "Excel/CSV files" },
          ]}
        />
        <TextField control={control} name="endpoint" required dir="ltr" className="md:col-span-2" label={isAr ? "رابط الـ API" : "Endpoint URL"} />
        <TextField control={control} name="externalBranchId" dir="ltr" label={isAr ? "معرف الفرع في النظام الخارجي" : "External branch ID"} />
        <SelectField
          control={control}
          name="authType"
          label={isAr ? "نوع المصادقة" : "Authentication"}
          options={[
            { value: "api_key", label: "API Key" },
            { value: "oauth", label: "OAuth 2.0" },
            { value: "none", label: isAr ? "بدون" : "None" },
          ]}
        />
        <Field className="gap-1.5 md:col-span-2">
          <FieldLabel htmlFor="pos-key">{isAr ? "مفتاح الربط (مخفي)" : "API key (masked)"}</FieldLabel>
          <div className="flex gap-2">
            <Input id="pos-key" dir="ltr" readOnly value={`••••••••••••${keySuffix}`} />
            <Button type="button" variant="outline" onClick={rotate}>
              <KeyRound />
              {isAr ? "تدوير المفتاح" : "Rotate"}
            </Button>
          </div>
        </Field>
        <TextField control={control} name="webhook" dir="ltr" className="md:col-span-2" label={isAr ? "رابط Webhook (اختياري)" : "Webhook URL (optional)"} />
        <CheckboxField control={control} name="autoSync" label={isAr ? "تفعيل المزامنة التلقائية كل 15 دقيقة" : "Auto-sync every 15 minutes"} />
      </FormSection>
    </AdminFormPage>
  );
}
