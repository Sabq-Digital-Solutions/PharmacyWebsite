import { setRequestLocale } from "next-intl/server";
import { FaqView } from "@/features/support/support-views";

export default async function FaqPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <FaqView />;
}
