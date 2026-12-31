import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { OfferDetailsView } from "@/features/catalog/offers-view";
import { SEED_OFFERS } from "@/data/seed";

export function generateStaticParams() {
  return SEED_OFFERS.map((o) => ({ slug: o.slug }));
}

export default async function OfferDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const offer = SEED_OFFERS.find((o) => o.slug === slug);
  if (!offer) notFound();

  return <OfferDetailsView offer={offer} />;
}
