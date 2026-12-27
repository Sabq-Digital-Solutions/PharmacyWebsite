import { setRequestLocale } from "next-intl/server";
import { AdminSettingsView } from "@/features/admin/admin-secondary-views";

export default async function AdminSettingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AdminSettingsView />;
}
