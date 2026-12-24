import { setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/page-shell";
import { OrderDetailsView } from "@/features/orders/order-details-view";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ locale: string; orderNumber: string }>;
}) {
  const { locale, orderNumber } = await params;
  setRequestLocale(locale);
  return (
    <PageShell>
      <OrderDetailsView orderNumber={orderNumber} />
    </PageShell>
  );
}
