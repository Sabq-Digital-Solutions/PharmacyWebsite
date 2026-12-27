import { setRequestLocale } from "next-intl/server";
import { AdminContentManagementView } from "@/features/admin/admin-secondary-views";

export default async function AdminContentPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AdminContentManagementView />;
}
