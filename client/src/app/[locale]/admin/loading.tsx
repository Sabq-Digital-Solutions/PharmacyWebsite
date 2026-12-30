import { Skeleton } from "@/components/ui/skeleton";

/** Shown inside the dashboard shell while a page loads: header, KPI cards and a table. */
export default function Loading() {
  return (
    <div aria-busy="true" className="mx-auto flex w-full max-w-350 flex-col gap-5">
      <span className="sr-only" role="status">
        جارٍ التحميل…
      </span>
      <Skeleton className="h-8 w-64" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-24 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-96 w-full rounded-xl" />
    </div>
  );
}
