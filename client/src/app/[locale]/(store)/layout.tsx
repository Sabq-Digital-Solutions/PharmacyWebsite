import { setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/page-shell";

/**
 * Shared storefront shell. It lives in a layout so the header, footer and bottom
 * bar stay mounted between pages, and loading.tsx only replaces the content.
 */
export default async function StoreLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <PageShell>{children}</PageShell>;
}
