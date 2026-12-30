import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminOffersCouponsView } from "@/features/admin/offers-coupons-view";

export default async function AdminOffersCouponsDetailsPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="offers">
      <AdminOffersCouponsView offerId={id} />
    </AdminModuleGuard>
  );
}
