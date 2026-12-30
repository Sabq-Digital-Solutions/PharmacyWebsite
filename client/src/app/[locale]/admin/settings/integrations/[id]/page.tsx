import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminIntegrationFormView } from "@/features/admin/settings/integration-form-view";

export default async function AdminIntegrationFormPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="settings">
      <AdminIntegrationFormView integrationId={id} />
    </AdminModuleGuard>
  );
}
