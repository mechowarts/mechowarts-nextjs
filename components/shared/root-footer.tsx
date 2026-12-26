import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
export default function RootFooter() {
  return (
    <footer className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm sm:px-10">
      <div>
        <strong>Mechowarts</strong>
        <p className="text-muted-foreground mt-1 text-sm">
          Mechatronics Engineering · Rajshahi University of Engineering &amp;
          Technology
        </p>
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-3 max-lg:gap-y-0 max-lg:[&>a]:min-h-11">
        <Link
          href="/cover"
          className="text-primary inline-flex items-center gap-2"
        >
          Make a report cover
        </Link>
        <a
          href="https://discord.gg/RTSYg9SbFZ"
          target="_blank"
          rel="noreferrer"
          className="text-primary inline-flex items-center gap-2"
        >
          Join the Discord <ArrowUpRight className="size-4" />
        </a>
      </div>
    </footer>
  );
}
