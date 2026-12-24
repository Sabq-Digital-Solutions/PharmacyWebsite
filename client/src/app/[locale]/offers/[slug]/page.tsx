import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/page-shell";
import { OfferDetailsView } from "@/features/catalog/offers-view";
import { SEED_OFFERS } from "@/data/seed";

export default async function OfferDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const offer = SEED_OFFERS.find((o) => o.slug === slug);
  if (!offer) notFound();

  return (
    <PageShell>
      <OfferDetailsView offer={offer} />
    </PageShell>
  );
}
