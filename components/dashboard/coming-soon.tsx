import Link from "next/link";
import EmptyNote from "@/components/shared/empty-note";
import { Button } from "@/components/ui/button";

export default function ComingSoon({
  title,
  children,
}: {
  title: string;
  children: string;
}) {
  return (
    <div className="mx-auto max-w-[70rem]">
      <EmptyNote
        level="h1"
        title={title}
        action={
          <Button asChild>
            <Link href="/dashboard">Go to Today</Link>
          </Button>
        }
      >
        This page is not ready yet. {children}
      </EmptyNote>
    </div>
  );
}
