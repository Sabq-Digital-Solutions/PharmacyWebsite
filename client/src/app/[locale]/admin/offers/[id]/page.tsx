import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminOfferDetailsView } from "@/features/admin/offers/offer-details-view";

export default async function AdminOffersCouponsDetailsPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="offers">
      <AdminOfferDetailsView offerId={id} />
    </AdminModuleGuard>
  );
}
