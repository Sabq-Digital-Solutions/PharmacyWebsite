import { setRequestLocale } from "next-intl/server";
import { AdminOtpView } from "@/features/admin/admin-auth-views";

export default async function AdminOtpPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AdminOtpView />;
}
