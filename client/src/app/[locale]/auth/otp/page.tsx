import { setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/page-shell";
import { OtpVerificationView } from "@/features/auth/auth-views";

export default async function OtpPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <PageShell><OtpVerificationView /></PageShell>;
}
