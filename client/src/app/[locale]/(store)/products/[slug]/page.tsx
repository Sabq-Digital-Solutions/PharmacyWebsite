import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { ProductDetailsView } from "@/features/catalog/product-details-view";
import { SEED_PRODUCTS } from "@/data/seed";

export function generateStaticParams() {
  return SEED_PRODUCTS.map((p) => ({ slug: p.slug }));
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const product = SEED_PRODUCTS.find((p) => p.slug === slug);
  if (!product) notFound();

  return <ProductDetailsView product={product} />;
}
