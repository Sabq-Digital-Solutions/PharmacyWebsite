import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminUserEditView } from "@/features/admin/users/user-form-view";

export default async function AdminUserEditPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="users">
      <AdminUserEditView userId={id} />
    </AdminModuleGuard>
  );
}
