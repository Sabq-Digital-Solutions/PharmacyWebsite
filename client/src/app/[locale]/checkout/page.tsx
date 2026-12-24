import { setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/page-shell";
import { CheckoutView } from "@/features/checkout/checkout-view";

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <PageShell>
      <CheckoutView />
    </PageShell>
  );
}
