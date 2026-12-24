import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/page-shell";
import { AccountDashboardView } from "@/features/account/account-dashboard-view";

export default async function AccountPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <PageShell>
      <Suspense fallback={null}>
        <AccountDashboardView />
      </Suspense>
    </PageShell>
  );
}
