import { setRequestLocale } from "next-intl/server";
import { AdminUsersManagementView } from "@/features/admin/users-management-view";

export default async function AdminUsersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AdminUsersManagementView />;
}
