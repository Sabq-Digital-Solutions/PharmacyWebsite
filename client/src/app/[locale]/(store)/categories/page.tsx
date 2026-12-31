import { setRequestLocale } from "next-intl/server";
import { AllCategoriesView } from "@/features/catalog/all-categories-view";

export default async function CategoriesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AllCategoriesView />;
}
