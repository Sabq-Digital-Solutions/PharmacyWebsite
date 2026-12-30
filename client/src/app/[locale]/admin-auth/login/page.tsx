import { setRequestLocale } from "next-intl/server";
import { AdminLoginView } from "@/features/admin/admin-auth-views";
import { getAdminReturnPath } from "@/lib/admin-return-path";

export default async function AdminLoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
}) {
  const [{ locale }, { callbackUrl }] = await Promise.all([params, searchParams]);
  setRequestLocale(locale);
  return <AdminLoginView returnPath={getAdminReturnPath(callbackUrl)} />;
}
