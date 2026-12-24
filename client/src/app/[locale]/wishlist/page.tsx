import { setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/page-shell";
import { WishlistView } from "@/features/catalog/wishlist-view";

export default async function WishlistPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <PageShell>
      <WishlistView />
    </PageShell>
  );
}
