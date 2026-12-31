import { setRequestLocale } from "next-intl/server";
import { ResetPasswordView } from "@/features/auth/auth-views";

export default async function ResetPasswordPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <ResetPasswordView />;
}
