import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminTransferFormView } from "@/features/admin/inventory/transfer-form-view";

export default async function AdminTransferFormPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="inventory">
      <AdminTransferFormView />
    </AdminModuleGuard>
  );
}
