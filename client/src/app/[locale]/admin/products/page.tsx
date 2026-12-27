import { setRequestLocale } from "next-intl/server";
import { AdminProductsManagementView } from "@/features/admin/products-management-view";

export default async function AdminProductsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AdminProductsManagementView />;
}
