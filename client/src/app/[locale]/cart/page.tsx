import { setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/page-shell";
import { CartView } from "@/features/cart/cart-view";

export default async function CartPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <PageShell>
      <CartView />
    </PageShell>
  );
}
