import { setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/page-shell";
import { SignInView } from "@/features/auth/auth-views";
import { getAdminReturnPath } from "@/lib/admin-return-path";

export default async function SignInPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
}) {
  const [{ locale }, { callbackUrl }] = await Promise.all([params, searchParams]);
  setRequestLocale(locale);
  return (
    <PageShell>
      <SignInView returnPath={getAdminReturnPath(callbackUrl)} />
    </PageShell>
  );
}
