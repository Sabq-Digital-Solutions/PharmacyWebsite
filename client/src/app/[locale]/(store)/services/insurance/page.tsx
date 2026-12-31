import { setRequestLocale } from "next-intl/server";
import { InsuranceRequestView } from "@/features/services/insurance-request-view";

export default async function InsurancePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <InsuranceRequestView />;
}
