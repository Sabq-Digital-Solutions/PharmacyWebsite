import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminNotificationTemplateView } from "@/features/admin/notifications/template-form-view";

export default async function AdminNotificationTemplatePage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="settings">
      <AdminNotificationTemplateView templateId={id} />
    </AdminModuleGuard>
  );
}
