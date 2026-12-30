import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminCountFormView } from "@/features/admin/inventory/count-form-view";

export default async function AdminCountFormPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="inventory">
      <AdminCountFormView />
    </AdminModuleGuard>
  );
}
