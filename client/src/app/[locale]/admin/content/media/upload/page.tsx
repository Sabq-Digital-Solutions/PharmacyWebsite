import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminMediaUploadView } from "@/features/admin/content/media-upload-view";

export default async function AdminMediaUploadPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="content">
      <AdminMediaUploadView />
    </AdminModuleGuard>
  );
}
