import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { BrandDetailsView } from "@/features/catalog/brands-view";
import { SEED_BRANDS } from "@/data/seed";

export function generateStaticParams() {
  return SEED_BRANDS.map((b) => ({ slug: b.slug }));
}

export default async function BrandDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const brand = SEED_BRANDS.find((b) => b.slug === slug);
  if (!brand) notFound();

  return <BrandDetailsView brand={brand} />;
}
