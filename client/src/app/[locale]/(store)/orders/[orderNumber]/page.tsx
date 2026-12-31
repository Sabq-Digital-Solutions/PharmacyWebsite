import { setRequestLocale } from "next-intl/server";
import { OrderDetailsView } from "@/features/orders/order-details-view";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ locale: string; orderNumber: string }>;
}) {
  const { locale, orderNumber } = await params;
  setRequestLocale(locale);
  return <OrderDetailsView orderNumber={orderNumber} />;
}
