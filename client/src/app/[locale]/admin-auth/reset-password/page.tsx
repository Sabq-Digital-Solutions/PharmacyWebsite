import { setRequestLocale } from "next-intl/server";
import { AdminResetPasswordView } from "@/features/admin/admin-auth-views";

export default async function AdminResetPasswordPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AdminResetPasswordView />;
}
