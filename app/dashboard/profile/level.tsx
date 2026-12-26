import ProgressTrack from "@/components/shared/progress-track";
import type { loadXp } from "@/lib/xp/data";

const sources = {
  focus: "Focus time",
  steady: "Four focus days",
  topic: "Topics learned",
  lesson: "Lessons",
  championship: "Championship",
  cgpa: "Higher CGPA",
  report: "Mistakes you found",
  fix: "Questions you fixed",
} as const;
type Source = keyof typeof sources;

const number = (value: number) => value.toLocaleString("en-US");

/** The student's level, what is left of it, and where this week's XP came from. */
export default function Level({
  xp,
}: {
  xp: Awaited<ReturnType<typeof loadXp>>;
}) {
  const earned = (Object.keys(sources) as Source[]).filter((s) => xp.week[s]);
  return (
    <section aria-labelledby="level-title" className="grid gap-4">
      <div className="grid gap-2">
        <h2 id="level-title" className="text-section">
          Level {xp.level}
        </h2>
        <ProgressTrack plain done={xp.done} total={xp.size} />
        <p className="text-base tabular-nums">
          {number(xp.left)} XP to level {xp.level + 1}
        </p>
      </div>
      {earned.length ? (
        <div className="grid gap-2">
          <h3 className="text-muted-foreground text-sm">Earned this week</h3>
          <dl className="border-line divide-line divide-y border-y text-base tabular-nums">
            {earned.map((source) => (
              <div key={source} className="flex justify-between gap-4 py-2.5">
                <dt>{sources[source]}</dt>
                <dd>{number(xp.week[source])} XP</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : (
        <p className="text-muted-foreground text-sm">
          No XP yet this week. Finish a focus session or learn a topic to earn
          some.
        </p>
      )}
    </section>
  );
}
