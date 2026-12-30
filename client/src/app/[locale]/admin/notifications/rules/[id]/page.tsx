import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminNotificationRuleView } from "@/features/admin/notifications/rule-form-view";

export default async function AdminNotificationRulePage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="settings">
      <AdminNotificationRuleView ruleId={id} />
    </AdminModuleGuard>
  );
}
