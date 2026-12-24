import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <div role="status" aria-label="Loading page">
      <div className="bg-selected fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden">
        <div className="bg-primary h-full w-1/3 motion-safe:animate-[loading-slide_1s_ease-in-out_infinite]" />
      </div>
      <div className="mx-auto grid max-w-[70rem] gap-4" aria-hidden="true">
        <Skeleton className="mb-4 h-8 w-3/5 max-w-md" />
        {[1, 2, 3, 4].map((row) => (
          <Skeleton key={row} className="h-16" />
        ))}
      </div>
    </div>
  );
}
