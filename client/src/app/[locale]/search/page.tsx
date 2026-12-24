import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { PageShell } from "@/components/layout/page-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { SearchResultsView } from "@/features/catalog/search-results-view";

export default async function SearchPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <PageShell>
      <Suspense
        fallback={
          <div className="mx-auto max-w-330 px-4 py-8 sm:px-8">
            <Skeleton className="mb-6 h-24 w-full rounded-xl" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-80 w-full rounded-xl" />
              ))}
            </div>
          </div>
        }
      >
        <SearchResultsView />
      </Suspense>
    </PageShell>
  );
}
