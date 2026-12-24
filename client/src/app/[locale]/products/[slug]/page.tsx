import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/page-shell";
import { ProductDetailsView } from "@/features/catalog/product-details-view";
import { SEED_PRODUCTS } from "@/data/seed";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const product = SEED_PRODUCTS.find((p) => p.slug === slug);
  if (!product) notFound();

  return (
    <PageShell>
      <ProductDetailsView product={product} />
    </PageShell>
  );
}
