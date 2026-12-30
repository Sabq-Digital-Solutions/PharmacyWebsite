import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminCustomersInsuranceView } from "@/features/admin/customers-insurance-view";

export default async function AdminCustomersInsuranceDetailsPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="customers">
      <AdminCustomersInsuranceView customerId={id} />
    </AdminModuleGuard>
  );
}
