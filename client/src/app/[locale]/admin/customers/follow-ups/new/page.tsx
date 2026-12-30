import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminFollowUpFormView } from "@/features/admin/customers/follow-up-form-view";

export default async function AdminFollowUpFormPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="customers">
      <AdminFollowUpFormView />
    </AdminModuleGuard>
  );
}
