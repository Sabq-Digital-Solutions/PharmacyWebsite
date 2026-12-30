import { setRequestLocale } from "next-intl/server";
import { AdminModuleGuard } from "@/features/admin/admin-module-guard";
import { AdminCouponGenerateView } from "@/features/admin/offers/coupon-generate-view";

export default async function AdminCouponGeneratePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <AdminModuleGuard locale={locale} moduleId="offers">
      <AdminCouponGenerateView />
    </AdminModuleGuard>
  );
}
