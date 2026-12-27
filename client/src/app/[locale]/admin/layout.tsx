import { setRequestLocale } from "next-intl/server";
import { AdminProvider } from "@/features/admin/admin-context";
import { AdminShell } from "@/features/admin/admin-shell";
import { requireStaff } from "@/lib/admin-session";

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const staff = await requireStaff(locale, "/admin");

  return (
    <AdminProvider staff={staff}>
      <AdminShell>{children}</AdminShell>
    </AdminProvider>
  );
}
