import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminBrandFormView } from "@/features/admin/products/taxonomy-form-views";

export default async function AdminBrandFormPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="products">
      <AdminBrandFormView brandId={id} />
    </AdminModuleGuard>
  );
}
