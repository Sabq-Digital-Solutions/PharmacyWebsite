import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminProductDetailsView } from "@/features/admin/products/product-details-view";

export default async function AdminProductDetailsPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="products">
      <AdminProductDetailsView productId={id} />
    </AdminModuleGuard>
  );
}
