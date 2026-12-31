import { setRequestLocale } from "next-intl/server";
import { AboutView } from "@/features/support/support-views";

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AboutView />;
}
