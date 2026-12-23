import { Skeleton } from "@/components/ui/skeleton";
export default function DashboardLoading() {
  return (
    <div role="status" aria-label="Loading page" className="space-y-3">
      <div className="bg-secondary fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden">
        <div className="bg-primary h-full w-1/3 motion-safe:animate-[loading-slide_1s_ease-in-out_infinite]" />
      </div>
      <div className="p-gutter mx-auto grid max-w-7xl gap-4" aria-hidden="true">
        <Skeleton className="h-6 w-2/5 rounded-md" />
        {[1, 2, 3, 4].map((row) => (
          <Skeleton key={row} className="h-16 rounded-lg" />
        ))}
      </div>
    </div>
  );
}
