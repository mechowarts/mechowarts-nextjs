import Link from "next/link";
import Brand from "@/components/shared/brand";
import EmptyNote from "@/components/shared/empty-note";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Offline | Mechowarts",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <main className="bg-page flex min-h-dvh flex-col items-start justify-center gap-6 px-5 sm:items-center">
      <div className="w-full max-w-md">
        <Brand />
        <EmptyNote
          level="h1"
          title="You are offline"
          action={
            <Button asChild>
              <Link href="/dashboard">Try again</Link>
            </Button>
          }
        >
          Mechowarts needs a connection to load your schedule and messages.
        </EmptyNote>
      </div>
    </main>
  );
}
