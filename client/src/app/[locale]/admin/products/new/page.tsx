import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminProductCreateView } from "@/features/admin/products/product-form-view";

export default async function AdminProductCreatePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="products">
      <AdminProductCreateView />
    </AdminModuleGuard>
  );
}
