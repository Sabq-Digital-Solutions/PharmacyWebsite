import { setRequestLocale } from "next-intl/server";
import { SignInView } from "@/features/auth/auth-views";

export default async function SignInPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <SignInView />;
}
