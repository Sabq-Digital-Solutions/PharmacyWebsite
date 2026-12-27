import { setRequestLocale } from "next-intl/server";
import { AdminInventoryManagementView } from "@/features/admin/inventory-management-view";

export default async function AdminInventoryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AdminInventoryManagementView />;
}
