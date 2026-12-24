import { setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/page-shell";
import { PharmacyServicesHubView } from "@/features/services/pharmacy-services-hub-view";

export default async function ServicesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <PageShell>
      <PharmacyServicesHubView />
    </PageShell>
  );
}
