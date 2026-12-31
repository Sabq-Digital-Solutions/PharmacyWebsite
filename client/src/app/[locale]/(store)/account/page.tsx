import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { AccountDashboardView } from "@/features/account/account-dashboard-view";

export default async function AccountPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <Suspense fallback={null}>
      <AccountDashboardView />
    </Suspense>
  );
}
