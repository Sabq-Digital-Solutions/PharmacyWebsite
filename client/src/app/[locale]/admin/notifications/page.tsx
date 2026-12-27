import { setRequestLocale } from "next-intl/server";
import { AdminNotificationsCenterView } from "@/features/admin/admin-secondary-views";

export default async function AdminNotificationsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AdminNotificationsCenterView />;
}
