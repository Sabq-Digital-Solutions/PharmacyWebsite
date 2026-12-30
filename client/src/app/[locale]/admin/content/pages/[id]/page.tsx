import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminStaticPageEditorView } from "@/features/admin/content/page-editor-view";

export default async function AdminStaticPageEditorPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="content">
      <AdminStaticPageEditorView pageId={id} />
    </AdminModuleGuard>
  );
}
