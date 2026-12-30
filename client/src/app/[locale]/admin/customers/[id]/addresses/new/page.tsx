import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminCustomerAddressView } from "@/features/admin/customers/customer-address-view";

export default async function AdminCustomerAddressPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="customers">
      <AdminCustomerAddressView customerId={id} />
    </AdminModuleGuard>
  );
}
