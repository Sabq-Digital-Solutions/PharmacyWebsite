import { setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/page-shell";
import { BranchesView } from "@/features/support/support-views";

export default async function BranchesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <PageShell><BranchesView /></PageShell>;
}
