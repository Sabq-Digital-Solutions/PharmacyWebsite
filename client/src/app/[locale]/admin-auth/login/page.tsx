import { setRequestLocale } from "next-intl/server";
import { AdminLoginView } from "@/features/admin/admin-auth-views";

export default async function AdminLoginPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AdminLoginView />;
}
