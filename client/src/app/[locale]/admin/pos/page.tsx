import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminPosIntegrationView } from "@/features/admin/pos-integration-view";

export default async function AdminPosPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="pos">
      <AdminPosIntegrationView />
    </AdminModuleGuard>
  );
}
