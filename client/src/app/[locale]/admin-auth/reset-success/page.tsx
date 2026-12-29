import { setRequestLocale } from "next-intl/server";
import { AdminResetSuccessView } from "@/features/admin/admin-auth-views";

export default async function AdminResetSuccessPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AdminResetSuccessView />;
}
