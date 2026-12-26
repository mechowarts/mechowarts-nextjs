import {
  Bolt,
  Bot,
  CalendarCheck,
  Cog,
  Flag,
  Hourglass,
  ListChecks,
  Metronome,
  SearchCheck,
  Shield,
  Timer,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import type { loadBadges } from "@/lib/badges/data";
import type { BadgeId } from "@/lib/badges/list";
import { DHAKA_TIME_ZONE } from "@/lib/schedule/dates";
import { cn } from "@/lib/utils";

const drawings: Record<BadgeId, LucideIcon> = {
  "first-fit": Bolt,
  "part-complete": Cog,
  "full-assembly": Bot,
  "ready-early": CalendarCheck,
  "ten-hours": Timer,
  "hundred-hours": Hourglass,
  "ten-steady-weeks": Metronome,
  contender: Flag,
  "full-marks": ListChecks,
  champion: Trophy,
  titanium: Shield,
  inspector: SearchCheck,
};

const day = new Intl.DateTimeFormat("en-GB", {
  timeZone: DHAKA_TIME_ZONE,
  day: "numeric",
  month: "short",
  year: "numeric",
});

/** Plates of a machine: solid brass when earned, a dashed outline until then. */
export default function Badges({
  badges,
}: {
  badges: Awaited<ReturnType<typeof loadBadges>>;
}) {
  const earned = badges.filter((badge) => badge.earnedAt).length;
  return (
    <section
      aria-labelledby="badges-title"
      data-guide="badges"
      className="grid gap-4"
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="badges-title" className="text-section">
          Badges
        </h2>
        <p className="text-base tabular-nums">
          {earned} of {badges.length}
        </p>
      </div>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(8.5rem,100%),1fr))] gap-2">
        {badges.map(({ id, name, todo, earnedAt }) => {
          const Drawing = drawings[id];
          return (
            <li
              key={id}
              className={cn(
                "flex flex-col gap-2 rounded-sm border-[1.5px] p-3",
                earnedAt
                  ? // Black is the one ink that reads on brass in both themes.
                    // The line inside is the engraved edge of a plate.
                    "border-earned bg-earned text-black outline -outline-offset-5 outline-black/50"
                  : "border-dash border-dashed",
              )}
            >
              <Drawing
                aria-hidden
                className={cn("size-6", !earnedAt && "text-muted-foreground")}
              />
              <p className="text-base leading-tight font-semibold">{name}</p>
              {earnedAt ? (
                <p className="text-sm tabular-nums">
                  <span className="sr-only">Earned on </span>
                  <time dateTime={earnedAt.toISOString()}>
                    {day.format(earnedAt)}
                  </time>
                </p>
              ) : (
                <p className="text-muted-foreground text-sm">{todo}</p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
