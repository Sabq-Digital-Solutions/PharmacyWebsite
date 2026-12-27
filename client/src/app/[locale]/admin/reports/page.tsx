import { setRequestLocale } from "next-intl/server";
import { AdminReportsAnalyticsView } from "@/features/admin/reports-analytics-view";

export default async function AdminReportsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AdminReportsAnalyticsView />;
}
