import { setRequestLocale } from "next-intl/server";
import { AdminBranchesManagementView } from "@/features/admin/branches-management-view";

export default async function AdminBranchesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AdminBranchesManagementView />;
}
