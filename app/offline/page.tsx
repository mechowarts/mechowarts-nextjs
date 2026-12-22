import Link from "next/link";
import { WifiOff } from "lucide-react";
import Brand from "@/components/shared/brand";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Offline | Mechowarts",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <main className="bg-background flex min-h-dvh flex-col items-center justify-center gap-6 px-5 text-center">
      <Brand />
      <div className="bg-card flex max-w-md flex-col items-center gap-3 rounded-2xl border p-7">
        <span className="bg-secondary text-secondary-foreground grid size-12 place-items-center rounded-xl">
          <WifiOff className="size-5" aria-hidden />
        </span>
        <h1 className="text-xl font-semibold tracking-tight">
          You&apos;re offline
        </h1>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Mechowarts needs a connection to load schedules, messages and
          attendance. Check your network and try again.
        </p>
        <Button asChild className="mt-2">
          <Link href="/dashboard">Try again</Link>
        </Button>
      </div>
    </main>
  );
}
