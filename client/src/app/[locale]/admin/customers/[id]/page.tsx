import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminCustomerDetailsView } from "@/features/admin/customers/customer-details-view";

export default async function AdminCustomersInsuranceDetailsPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="customers">
      <AdminCustomerDetailsView customerId={id} />
    </AdminModuleGuard>
  );
}
