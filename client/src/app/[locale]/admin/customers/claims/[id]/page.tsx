import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminClaimDetailsView } from "@/features/admin/customers/claim-details-view";

export default async function AdminCustomersInsuranceClaimDetailsPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="customers">
      <AdminClaimDetailsView claimId={id} />
    </AdminModuleGuard>
  );
}
