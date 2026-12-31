import { setRequestLocale } from "next-intl/server";
import { OtpVerificationView } from "@/features/auth/auth-views";

export default async function OtpPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <OtpVerificationView />;
}
