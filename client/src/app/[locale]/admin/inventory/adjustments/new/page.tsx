import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminAdjustmentFormView } from "@/features/admin/inventory/adjustment-form-view";

export default async function AdminAdjustmentFormPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="inventory">
      <AdminAdjustmentFormView />
    </AdminModuleGuard>
  );
}
