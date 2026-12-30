import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminInventoryManagementView } from "@/features/admin/inventory-management-view";

export default async function AdminInventoryDetailsPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="inventory">
      <AdminInventoryManagementView recordId={id} />
    </AdminModuleGuard>
  );
}
