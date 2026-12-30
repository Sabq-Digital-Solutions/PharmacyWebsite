import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminStockRecordView } from "@/features/admin/inventory/stock-record-view";

export default async function AdminInventoryDetailsPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="inventory">
      <AdminStockRecordView recordId={id} />
    </AdminModuleGuard>
  );
}
