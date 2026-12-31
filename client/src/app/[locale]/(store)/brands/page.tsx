import { setRequestLocale } from "next-intl/server";
import { BrandsDirectoryView } from "@/features/catalog/brands-view";

export default async function BrandsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <BrandsDirectoryView />;
}
