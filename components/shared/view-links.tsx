"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { showWhole } from "./show-whole";

/** Two or three views of one page, each with its own address. */
export default function ViewLinks({
  label,
  guide,
  links,
}: {
  label: string;
  /** The name a page guide finds it by. */
  guide?: string;
  links: { label: string; href: string; open: boolean }[];
}) {
  return (
    <nav aria-label={label} className="flex gap-2" data-guide={guide}>
      {links.map(({ label, href, open }) => (
        <Link
          key={href}
          ref={open ? showWhole : undefined}
          href={href}
          aria-current={open ? "page" : undefined}
          className={cn(
            "flex h-10 items-center rounded-full border px-4 text-sm font-medium max-lg:h-11",
            open
              ? "border-action bg-selected text-action"
              : "border-line text-ink hover:border-dash",
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
