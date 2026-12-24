import Link from "next/link";
import Brand from "@/components/shared/brand";
import EmptyNote from "@/components/shared/empty-note";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Page not found | Mechowarts" };

export default function NotFound() {
  return (
    <main className="bg-page flex min-h-dvh flex-col items-start justify-center gap-6 px-5 sm:items-center">
      <div className="w-full max-w-md">
        <Brand />
        <EmptyNote
          level="h1"
          title="Page not found"
          action={
            <Button asChild>
              <Link href="/dashboard">Go to Today</Link>
            </Button>
          }
        >
          This page does not exist or has moved.
        </EmptyNote>
      </div>
    </main>
  );
}
