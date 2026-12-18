export default function DashboardLoading() {
  return (
    <div role="status" aria-label="Loading page" className="space-y-3">
      <div className="bg-secondary fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden">
        <div className="bg-primary h-full w-1/3 motion-safe:animate-[loading-slide_1s_ease-in-out_infinite]" />
      </div>
      <div
        className="grid gap-3 p-3 motion-safe:animate-pulse"
        aria-hidden="true"
      >
        {[1, 2, 3, 4].map((row) => (
          <div key={row} className="bg-muted h-14 rounded-md" />
        ))}
      </div>
    </div>
  );
}
