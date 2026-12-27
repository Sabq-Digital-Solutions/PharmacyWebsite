import { setRequestLocale } from "next-intl/server";
import { AdminOrdersManagementView } from "@/features/admin/orders-management-view";

export default async function AdminOrdersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AdminOrdersManagementView />;
}
