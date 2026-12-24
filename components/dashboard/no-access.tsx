import Link from "next/link";
import EmptyNote from "@/components/shared/empty-note";
import { Button } from "@/components/ui/button";

/** Shown when someone opens a page that is not for them. */
export default function NoAccess({
  title = "This page is for representatives",
  children = "Your class representative and the administrators manage it.",
  href = "/dashboard",
  link = "Go to Today",
}: {
  title?: string;
  children?: string;
  href?: string;
  link?: string;
}) {
  return (
    <div className="mx-auto max-w-[70rem]">
      <EmptyNote
        level="h1"
        title={title}
        action={
          <Button asChild>
            <Link href={href}>{link}</Link>
          </Button>
        }
      >
        {children}
      </EmptyNote>
    </div>
  );
}
