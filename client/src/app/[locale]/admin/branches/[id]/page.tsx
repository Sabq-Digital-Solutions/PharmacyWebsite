import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminBranchesManagementView } from "@/features/admin/branches-management-view";

export default async function AdminBranchesDetailsPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="branches">
      <AdminBranchesManagementView branchId={id} />
    </AdminModuleGuard>
  );
}
