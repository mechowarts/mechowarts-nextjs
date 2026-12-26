import Link from "next/link";
import PersonAvatar from "@/components/schedule/teacher-avatar";
import EmptyNote from "@/components/shared/empty-note";
import PageHeader from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { settleDue } from "@/lib/championship/settle";
import { clock } from "@/lib/clock";
import { loadDepartmentLeague, loadLeague } from "@/lib/leagues/data";
import { ordinal, tierName } from "@/lib/leagues/rules";
import {
  addDays,
  daysBetween,
  formatWeekRange,
  todayInDhaka,
} from "@/lib/schedule/dates";
import { cn } from "@/lib/utils";
import { lastWeek, outlook } from "./standing";

type Row = Awaited<ReturnType<typeof loadDepartmentLeague>>["first"][number];

const number = (value: number) => value.toLocaleString("en-US");

/** The week, and how much of it is left. It ends when Friday does. */
function weekLine(week: string) {
  const end = addDays(week, 6);
  const left = daysBetween(todayInDhaka(clock()), end);
  return `${formatWeekRange(week)} · ends ${
    left === 0 ? "tonight" : left === 1 ? "tomorrow" : `in ${left} days`
  }`;
}

function Table({
  rows,
  roll,
  label,
  detail,
}: {
  rows: Row[];
  roll: string;
  /** Written above the rows, when only some of them share a fate. */
  label?: string;
  detail: (row: Row) => string;
}) {
  if (!rows.length) return null;
  return (
    <section className="grid gap-2">
      {label && (
        <h2 className="text-muted-foreground text-sm font-normal">{label}</h2>
      )}
      <ol className="border-line divide-line divide-y border-y tabular-nums">
        {rows.map((row) => {
          const own = row.roll === roll;
          return (
            <li
              key={row.roll}
              className={cn(
                "grid min-h-16 grid-cols-[2rem_2.5rem_minmax(0,1fr)_auto] items-center gap-3 px-2 py-2 text-base",
                own && "bg-selected",
              )}
            >
              <span className="text-muted-foreground">{row.place}</span>
              <PersonAvatar
                size="md"
                name={row.name}
                photo={row.image ?? undefined}
              />
              <span className="min-w-0 wrap-anywhere">
                <span className={cn("block", own && "font-semibold")}>
                  {own ? "You" : row.name}
                </span>
                <span className="text-muted-foreground block text-sm">
                  {detail(row)}
                </span>
              </span>
              <span className={cn(own && "font-semibold")}>
                {number(row.xp)} XP
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

const startFocus = (
  <Button asChild>
    <Link href="/dashboard/pomodoro">Open the timer</Link>
  </Button>
);
const nobody = (where: string) => (
  <EmptyNote title="Nobody has earned XP yet this week" action={startFocus}>
    Finish a focus session and you are the first in {where}.
  </EmptyNote>
);

export async function SeriesLeague({ roll }: { roll: string }) {
  await settleDue(roll.slice(0, 2));
  const { week, tier, rows, upFrom, safeFrom, last } = await loadLeague(roll);
  const own = rows.find((row) => row.roll === roll);
  const name = tierName(tier);
  const group = (move: number) => rows.filter((row) => row.move === move);
  return (
    <>
      <PageHeader
        eyebrow={weekLine(week)}
        title={
          own
            ? `You are ${ordinal(own.place)} in ${name} this week`
            : `You are in ${name}`
        }
        detail={[
          !own && last && lastWeek(last),
          rows.length && outlook({ own, tier, upFrom, safeFrom }),
        ]
          .filter(Boolean)
          .join(" ")}
        actions={rows.length ? startFocus : undefined}
      />
      {rows.length ? (
        <div className="grid gap-6" data-guide="league">
          {([1, 0, -1] as const).map((move) => (
            <Table
              key={move}
              rows={group(move)}
              roll={roll}
              detail={(row) => "Level " + row.level}
              label={
                move
                  ? `Moving ${move > 0 ? "up" : "down"} to ${tierName(tier + move)}`
                  : group(1).length + group(-1).length
                    ? "Staying in " + name
                    : undefined
              }
            />
          ))}
        </div>
      ) : (
        nobody(name)
      )}
      <p className="text-muted-foreground max-w-prose text-sm">
        Focus time, four focus days between Saturday and Friday, and the
        championship count. So do mistakes you find or fix in the question bank.
        Learned topics and lessons raise your level but don’t count here. Your
        series sees your name, level and XP, never what you studied. Everyone
        starts from zero on Saturday.
      </p>
    </>
  );
}

export async function DepartmentLeague({ roll }: { roll: string }) {
  const { week, count, own, first, lower } = await loadDepartmentLeague(roll);
  const detail = (row: Row) => row.roll.slice(0, 2) + " Series";
  return (
    <>
      <PageHeader
        eyebrow={weekLine(week)}
        title={
          own
            ? `You are ${ordinal(own.place)} in the department this week`
            : "The whole department"
        }
        detail={
          !count
            ? undefined
            : own
              ? count === 1
                ? "Nobody else has earned XP yet."
                : `Out of ${count} students who earned XP.`
              : "Finish a focus session to join this week’s table."
        }
        actions={count ? startFocus : undefined}
      />
      {count ? (
        <div className="grid gap-6" data-guide="league">
          <Table rows={first} roll={roll} detail={detail} />
          <Table rows={lower} roll={roll} detail={detail} label="Your place" />
        </div>
      ) : (
        nobody("the department")
      )}
      <p className="text-muted-foreground max-w-prose text-sm">
        Focus time counts, and so do mistakes you find or fix in the question
        bank, because they mean the same in every year. One focus minute is 1
        XP, up to 120 a day.
      </p>
    </>
  );
}
