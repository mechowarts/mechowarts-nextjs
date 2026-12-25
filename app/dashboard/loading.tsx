"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { Lightbulb } from "lucide-react";
import { hintFor } from "@/components/guide/guides";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading({
  address,
}: {
  /** The page being opened, when the menu already knows it. */
  address?: string;
}) {
  const pathname = usePathname();
  const [now] = useState(() => Date.now());
  return (
    <div role="status" aria-label="Loading page">
      <div className="bg-selected fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden">
        <div className="bg-primary h-full w-1/3 motion-safe:animate-[loading-slide_1s_ease-in-out_infinite]" />
      </div>
      <div className="mx-auto grid max-w-[70rem] gap-4">
        <Skeleton className="mb-4 h-8 w-3/5 max-w-md" />
        {[1, 2, 3, 4].map((row) => (
          <Skeleton key={row} className="h-16" />
        ))}
        {/* Waits a moment, so a page that opens fast shows no flash of text. */}
        <p className="text-muted-foreground animate-in fade-in-0 fill-mode-backwards mx-auto mt-4 flex max-w-md items-start gap-2 text-base delay-300">
          <Lightbulb aria-hidden className="mt-0.5 size-5 shrink-0" />
          {/* The minute may turn between the server and the browser. */}
          <span suppressHydrationWarning>
            {hintFor(address ?? pathname ?? "", now)}
          </span>
        </p>
      </div>
    </div>
  );
}
