import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/page-shell";
import { BrandDetailsView } from "@/features/catalog/brands-view";
import { SEED_BRANDS } from "@/data/seed";

export default async function BrandDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const brand = SEED_BRANDS.find((b) => b.slug === slug);
  if (!brand) notFound();

  return (
    <PageShell>
      <BrandDetailsView brand={brand} />
    </PageShell>
  );
}
