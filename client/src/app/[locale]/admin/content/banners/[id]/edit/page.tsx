import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminBannerFormView } from "@/features/admin/content/banner-form-view";

export default async function AdminBannerFormPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="content">
      <AdminBannerFormView bannerId={id} />
    </AdminModuleGuard>
  );
}
