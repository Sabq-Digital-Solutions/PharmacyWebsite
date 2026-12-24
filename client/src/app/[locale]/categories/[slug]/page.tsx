import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/page-shell";
import { CategoryListingView } from "@/features/catalog/category-listing-view";
import { SEED_CATEGORIES } from "@/data/seed";

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const category = SEED_CATEGORIES.find((c) => c.slug === slug);
  if (!category) notFound();

  return (
    <PageShell>
      <CategoryListingView category={category} />
    </PageShell>
  );
}
