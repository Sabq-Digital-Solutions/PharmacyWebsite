import { setRequestLocale } from "next-intl/server";
import { AdminAccountLockedView } from "@/features/admin/admin-auth-views";

export default async function AdminAccountLockedPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AdminAccountLockedView />;
}
