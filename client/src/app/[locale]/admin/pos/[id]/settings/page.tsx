import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminPosSettingsView } from "@/features/admin/pos/pos-settings-view";

export default async function AdminPosSettingsPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="pos">
      <AdminPosSettingsView branchId={id} />
    </AdminModuleGuard>
  );
}
