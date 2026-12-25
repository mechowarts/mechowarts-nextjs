"use client";

import { useState } from "react";
import Link from "next/link";
import ProgressTrack from "@/components/shared/progress-track";
import type { Machine } from "@/lib/schedule/machines";
import { cn } from "@/lib/utils";
import { drawings } from "./machine-drawing";

const count = (sum: { done: number; total: number }, unit: string) =>
  sum.done + " of " + sum.total + " " + unit;

/**
 * The semester as a machine: a drawing, then a list with every course. Pointing
 * at a part, in either one, picks it out in both.
 */
export default function MachineSheet({ machine }: { machine: Machine }) {
  const [active, setActive] = useState<number | null>(null);
  const Drawing = drawings[machine.level];
  const numbered = Drawing && machine.rows.some((row) => row.number !== null);
  const progress = new Map(
    machine.rows.flatMap((row) =>
      row.number === null
        ? []
        : [[row.number, row.total ? row.done / row.total : 0] as const],
    ),
  );
  return (
    <section
      aria-labelledby="machine-title"
      data-guide="machine"
      className="blueprint @container min-w-0 rounded-sm"
    >
      {/* The drawing stays in view while the parts scroll under it, unless the
          screen is too short to show both. The offset cancels the padding of
          the page, which would let rows peek out above it. */}
      <div
        className={cn(
          "bg-page border-line rounded-t-sm border-b",
          Drawing &&
            "z-10 [@media(min-height:36rem)]:sticky [@media(min-height:36rem)]:-top-6",
        )}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 px-4 py-3">
          <h2 id="machine-title" className="text-section text-ink">
            Your {machine.level} {Drawing ? "machine" : "courses"}
          </h2>
          <p className="text-muted-foreground text-sm tabular-nums">
            {[machine.topics, machine.labs]
              .map((sum, i) => sum.total && count(sum, i ? "labs" : "topics"))
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        {Drawing && (
          <div className="mx-auto max-w-xl px-4 pb-3">
            <Drawing progress={progress} active={active} onPoint={setActive} />
          </div>
        )}
      </div>
      <ul>
        {machine.rows.map((row) => (
          <li key={row.id} className="border-line border-t first:border-t-0">
            <Link
              href={row.href}
              onPointerEnter={(event) =>
                // A finger that scrolls past isn't pointing at anything.
                event.pointerType === "mouse" && setActive(row.number)
              }
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(row.number)}
              onBlur={() => setActive(null)}
              className={cn(
                "group flex min-h-11 scroll-mt-84 items-start gap-2 px-4 py-2 transition-colors focus-visible:-outline-offset-2",
                active !== null && active === row.number && "bg-steel",
              )}
            >
              {numbered && (
                <span className="text-ink w-5 shrink-0 text-base tabular-nums">
                  {row.number}
                </span>
              )}
              <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 @lg:grid-cols-[minmax(0,1fr)_5rem_6rem_6.5rem]">
                <span className="text-ink text-base font-semibold group-hover:underline group-hover:underline-offset-4">
                  {row.name}
                </span>
                <span className="text-muted-foreground max-@lg:row-start-2 text-sm">
                  {row.code}
                </span>
                {row.total ? (
                  <>
                    <span className="max-@lg:row-start-2 max-@lg:w-24">
                      <ProgressTrack done={row.done} total={row.total} plain />
                    </span>
                    <span className="text-ink max-@lg:col-start-2 max-@lg:row-start-1 text-right text-sm tabular-nums">
                      {count(row, row.unit)}
                    </span>
                  </>
                ) : (
                  <span className="text-muted-foreground text-right text-sm @lg:col-span-2">
                    No {row.unit} yet
                  </span>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {!machine.rows.length && (
        <p className="text-muted-foreground px-4 py-3 text-base">
          Your courses will appear here when they are added.
        </p>
      )}
    </section>
  );
}
