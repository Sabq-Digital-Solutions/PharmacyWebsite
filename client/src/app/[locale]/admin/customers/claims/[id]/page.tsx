import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminCustomersInsuranceView } from "@/features/admin/customers-insurance-view";

export default async function AdminCustomersInsuranceClaimDetailsPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="customers">
      <AdminCustomersInsuranceView claimId={id} />
    </AdminModuleGuard>
  );
}
