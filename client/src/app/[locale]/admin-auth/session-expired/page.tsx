import { setRequestLocale } from "next-intl/server";
import { AdminSessionExpiredView } from "@/features/admin/admin-auth-views";

export default async function AdminSessionExpiredPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AdminSessionExpiredView />;
}
