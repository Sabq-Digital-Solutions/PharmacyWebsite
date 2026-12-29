import { setRequestLocale } from "next-intl/server";
import { AdminForgotPasswordView } from "@/features/admin/admin-auth-views";

export default async function AdminForgotPasswordPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AdminForgotPasswordView />;
}
