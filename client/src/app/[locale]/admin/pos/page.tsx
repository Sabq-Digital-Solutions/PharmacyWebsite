import { setRequestLocale } from "next-intl/server";
import { AdminPosIntegrationView } from "@/features/admin/pos-integration-view";

export default async function AdminPosPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AdminPosIntegrationView />;
}
