import { Skeleton } from "@/components/ui/skeleton";

/** Shown while a storefront page loads: header, title block and a product grid. */
export default function Loading() {
  return (
    <div aria-busy="true" className="mx-auto flex w-full max-w-330 flex-col gap-6 px-4 py-6 sm:px-8">
      <span className="sr-only" role="status">
        جارٍ التحميل…
      </span>
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-40 w-full rounded-xl" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <Skeleton key={index} className="aspect-4/5 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
