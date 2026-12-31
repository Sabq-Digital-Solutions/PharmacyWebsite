import { setRequestLocale } from "next-intl/server";
import { NotificationsView } from "@/features/support/support-views";

export default async function NotificationsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <NotificationsView />;
}
