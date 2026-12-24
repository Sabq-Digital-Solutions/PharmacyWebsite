import { setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/page-shell";
import { PrescriptionRequestView } from "@/features/services/prescription-request-view";

export default async function PrescriptionPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <PageShell><PrescriptionRequestView /></PageShell>;
}
