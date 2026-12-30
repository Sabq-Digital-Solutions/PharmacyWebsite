import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminBranchEditView } from "@/features/admin/branches/branch-form-view";

export default async function AdminBranchEditPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="branches">
      <AdminBranchEditView branchId={id} />
    </AdminModuleGuard>
  );
}
