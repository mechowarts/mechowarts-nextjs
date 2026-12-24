import Link from "next/link";
import ProgressTrack from "@/components/shared/progress-track";
import type { Machine } from "@/lib/schedule/machines";
import { drawings } from "./machine-drawing";

/** The semester as a machine: a drawing, then a list with every course. */
export default function MachineSheet({ machine }: { machine: Machine }) {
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
      className="border-ink bg-sheet @container min-w-0 rounded-sm border-[1.5px]"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 px-4 py-3">
        <h2 id="machine-title" className="text-section text-ink">
          Your {machine.level} {Drawing ? "machine" : "courses"}
        </h2>
        <p className="text-muted-foreground text-sm tabular-nums">
          {machine.done} of {machine.total} topics{" "}
          {Drawing ? "fitted" : "ready"}
        </p>
      </div>
      {Drawing && (
        <div className="mx-auto max-w-xl px-4 pb-3">
          <Drawing progress={progress} />
        </div>
      )}
      <ul className="border-ink border-t-[1.5px]">
        {machine.rows.map((row) => (
          <li key={row.id} className="border-line border-t first:border-t-0">
            <Link
              href={row.href}
              className="group flex min-h-11 items-start gap-2 px-4 py-2 focus-visible:-outline-offset-2"
            >
              {numbered && (
                <span className="text-ink w-5 shrink-0 text-base tabular-nums">
                  {row.number}
                </span>
              )}
              <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 @lg:grid-cols-[minmax(0,1fr)_5rem_6.5rem_4.5rem]">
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
                      {row.done} of {row.total}
                      <span className="sr-only"> topics ready</span>
                    </span>
                  </>
                ) : (
                  <span className="text-muted-foreground text-right text-sm @lg:col-span-2">
                    No topics yet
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
