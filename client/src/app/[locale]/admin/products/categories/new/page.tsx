import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminCategoryFormView } from "@/features/admin/products/taxonomy-form-views";

export default async function AdminCategoryFormPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="products">
      <AdminCategoryFormView />
    </AdminModuleGuard>
  );
}
