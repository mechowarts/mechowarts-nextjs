import Link from "next/link";
import EmptyNote from "@/components/shared/empty-note";
import { Button } from "@/components/ui/button";

export default function DashboardNotFound() {
  return (
    <div className="mx-auto max-w-[70rem]">
      <EmptyNote
        level="h1"
        title="Page not found"
        action={
          <Button asChild>
            <Link href="/dashboard">Go to Today</Link>
          </Button>
        }
      >
        This page does not exist or has moved. Use the menu to find what you
        need.
      </EmptyNote>
    </div>
  );
}
