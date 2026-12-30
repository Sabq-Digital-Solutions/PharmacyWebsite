import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminUserDetailsView } from "@/features/admin/users/user-details-view";

export default async function AdminUserDetailsPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="users">
      <AdminUserDetailsView userId={id} />
    </AdminModuleGuard>
  );
}
