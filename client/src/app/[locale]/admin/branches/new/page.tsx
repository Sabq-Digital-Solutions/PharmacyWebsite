import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminBranchCreateView } from "@/features/admin/branches/branch-form-view";

export default async function AdminBranchCreatePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="branches">
      <AdminBranchCreateView />
    </AdminModuleGuard>
  );
}
