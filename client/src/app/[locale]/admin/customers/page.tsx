import { setRequestLocale } from "next-intl/server";
import { AdminCustomersInsuranceView } from "@/features/admin/customers-insurance-view";

export default async function AdminCustomersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AdminCustomersInsuranceView />;
}
