import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminProductImportView } from "@/features/admin/products/product-import-view";

export default async function AdminProductImportPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="products">
      <AdminProductImportView />
    </AdminModuleGuard>
  );
}
