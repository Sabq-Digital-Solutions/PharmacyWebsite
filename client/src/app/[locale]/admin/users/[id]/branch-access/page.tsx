import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminUserBranchAccessView } from "@/features/admin/users/user-branch-access-view";

export default async function AdminUserBranchAccessPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="users">
      <AdminUserBranchAccessView userId={id} />
    </AdminModuleGuard>
  );
}
