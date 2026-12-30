import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminSectionEditorView } from "@/features/admin/content/section-editor-view";

export default async function AdminSectionEditorPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="content">
      <AdminSectionEditorView sectionId={id} />
    </AdminModuleGuard>
  );
}
