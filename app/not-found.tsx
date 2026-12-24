import Link from "next/link";
import { Compass } from "lucide-react";
import Brand from "@/components/shared/brand";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Page not found | Mechowarts" };

export default function NotFound() {
  return (
    <main className="bg-background flex min-h-dvh flex-col items-center justify-center gap-6 px-5 text-center">
      <Brand />
      <div className="bg-card flex max-w-md flex-col items-center gap-3 rounded-2xl border p-7">
        <span className="bg-secondary text-secondary-foreground grid size-12 place-items-center rounded-xl">
          <Compass className="size-5" aria-hidden />
        </span>
        <h1 className="text-xl font-semibold tracking-tight">Page not found</h1>
        <p className="text-muted-foreground text-sm leading-relaxed">
          This page doesn’t exist or has moved.
        </p>
        <Button asChild className="mt-2">
          <Link href="/dashboard">Open the dashboard</Link>
        </Button>
      </div>
    </main>
  );
}
