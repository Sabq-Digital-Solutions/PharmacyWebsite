import { setRequestLocale } from "next-intl/server";
import { TrackOrderView } from "@/features/orders/track-order-view";

export default async function TrackOrderPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <TrackOrderView />;
}
