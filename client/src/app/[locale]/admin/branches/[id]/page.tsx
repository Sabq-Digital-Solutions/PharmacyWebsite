import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminBranchDetailsView } from "@/features/admin/branches/branch-details-view";

export default async function AdminBranchesDetailsPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="branches">
      <AdminBranchDetailsView branchId={id} />
    </AdminModuleGuard>
  );
}
