import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminOrderDetailsView } from "@/features/admin/orders/order-details-view";

export default async function AdminOrdersDetailsPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="orders">
      <AdminOrderDetailsView orderId={id} />
    </AdminModuleGuard>
  );
}
