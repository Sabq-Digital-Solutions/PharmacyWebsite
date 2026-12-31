import { setRequestLocale } from "next-intl/server";
import { MyOrdersView } from "@/features/orders/my-orders-view";

export default async function MyOrdersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <MyOrdersView />;
}
