import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminUserCreateView } from "@/features/admin/users/user-form-view";

export default async function AdminUserCreatePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="users">
      <AdminUserCreateView />
    </AdminModuleGuard>
  );
}
