import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminReportBuilderView } from "@/features/admin/reports/report-builder-view";

export default async function AdminReportBuilderPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="reports">
      <AdminReportBuilderView />
    </AdminModuleGuard>
  );
}
