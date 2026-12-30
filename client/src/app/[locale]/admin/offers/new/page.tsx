import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminOfferCreateView } from "@/features/admin/offers/offer-form-view";

export default async function AdminOfferCreatePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="offers">
      <AdminOfferCreateView />
    </AdminModuleGuard>
  );
}
