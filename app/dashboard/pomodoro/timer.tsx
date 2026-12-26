"use client";
import ConfirmAction from "@/components/shared/confirm-action";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Coffee, Pause, Play, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import Choice from "@/components/shared/choice";
import { changeTimer } from "@/lib/focus/actions";
import { prepareChime } from "@/lib/focus/chime";
import { countdown, duration } from "@/lib/focus/format";
import {
  BREAK_MS,
  LENGTHS,
  restoreChoice,
  useFocus,
  useFocusSession,
  type FocusChoice,
  type FocusSession,
} from "@/lib/focus/store";
import type { activeTimer, focusToday, tags } from "@/lib/focus/data";
import { FOCUS_XP_LIMIT } from "@/lib/xp/levels";

const TICKS = 60;

/** A dial with sixty marks. They go out one by one as the time runs down. */
function Dial({ share }: { share: number }) {
  const left = Math.ceil(share * TICKS);
  return (
    <svg
      viewBox="0 0 200 200"
      className="absolute inset-0 size-full"
      strokeLinecap="round"
      aria-hidden
    >
      {Array.from({ length: TICKS }, (_, i) => (
        <line
          key={i}
          x1="100"
          x2="100"
          y1="3"
          y2={i % 5 ? 11 : 16}
          strokeWidth="2"
          transform={`rotate(${(i * 360) / TICKS} 100 100)`}
          className={
            "transition-colors duration-300 " +
            (i < left ? "stroke-action" : "stroke-line")
          }
        />
      ))}
    </svg>
  );
}

/** The one big round button of the timer, with its name under it. */
function RoundButton({
  icon: Icon,
  label,
  ...props
}: { icon: LucideIcon; label: string } & Pick<
  React.ComponentProps<"button">,
  "disabled" | "onClick"
>) {
  return (
    <button
      type="button"
      data-guide="timer"
      className="group text-ink flex flex-col items-center gap-2 rounded-xl text-base font-semibold disabled:opacity-60"
      {...props}
    >
      <span className="bg-action text-on-action group-hover:bg-primary-hover grid size-18 place-items-center rounded-full transition-colors">
        <Icon aria-hidden className="size-7 fill-current" />
      </span>
      {label}
    </button>
  );
}

export default function FocusTimer({
  roll,
  courses,
  initial,
  selected,
  today,
  serverNow,
}: {
  roll: string;
  courses: Awaited<ReturnType<typeof tags>>;
  initial: Awaited<ReturnType<typeof activeTimer>>["session"];
  selected?: string;
  /** Sessions finished today. */
  today: Awaited<ReturnType<typeof focusToday>>;
  serverNow: number;
}) {
  const router = useRouter();
  const current = useFocusSession({ session: initial, now: serverNow });
  const { breakEndsAt, finished, endedId, choice, setBreak, choose, sync } =
    useFocus();
  // Buttons respond at once. The server's answer replaces this guess.
  const [guess, setGuess] = useState<{ session: FocusSession | null }>();
  const session = guess ? guess.session : current;
  const rest = session ? null : breakEndsAt;
  // The course in the address comes first, until another one is chosen.
  const [linked, setLinked] = useState(selected);
  const last = linked ?? choice?.courseId;
  const tag = courses.find((c) => c.id === last)?.id ?? null;
  const length = choice?.minutes ?? 25;
  const pick = (part: Partial<FocusChoice>) => {
    setLinked(undefined);
    choose({ minutes: length, courseId: tag, ...part });
  };
  const minutes = session?.minutes ?? length;
  const course = session ? (session.courseId ?? "none") : (tag ?? "none");
  const [now, setNow] = useState(serverNow);
  const pending = !!guess;
  const [error, setError] = useState("");
  // Until the server has counted the session, its XP is not known.
  const earned = today.lastId && today.lastId === endedId ? today.lastXp : 0;
  const limit =
    today.minutes >= FOCUS_XP_LIMIT
      ? " You have earned all the focus XP for today."
      : "";
  const notice =
    error ||
    (finished === "focus"
      ? "Focus complete." +
        (earned
          ? ` You earned ${earned} XP.`
          : " Your study time has been recorded.") +
        limit
      : finished === "break"
        ? "Break over. Ready to focus?"
        : "");
  const end = session?.endsAt?.getTime() ?? rest;
  const total = rest ? BREAK_MS : minutes * 60000;
  const left =
    session?.pausedMs ??
    (end ? Math.min(total, Math.max(0, end - now)) : total);
  useEffect(restoreChoice, []);
  useEffect(
    () => sync({ session: initial, now: serverNow }),
    [initial, serverNow, sync],
  );
  // FocusClock in the layout ends the session. This only redraws the dial.
  useEffect(() => {
    if (!end) return;
    const tick = () => setNow(Date.now());
    const timer = setInterval(tick, 250);
    tick();
    return () => clearInterval(timer);
  }, [end]);
  async function run(action: Parameters<typeof changeTimer>[1]) {
    if (pending) return;
    if (action.type !== "cancel") prepareChime();
    setError("");
    const time = Date.now();
    setNow(time);
    let next: FocusSession | null = null;
    if (action.type === "start")
      next = {
        id: "",
        courseId: action.courseId,
        minutes: action.minutes,
        endsAt: new Date(time + action.minutes * 60000),
        pausedMs: null,
      };
    else if (session && action.type === "pause")
      next = {
        ...session,
        endsAt: null,
        pausedMs: Math.max(0, (session.endsAt?.getTime() ?? 0) - time),
      };
    else if (session && action.type === "resume")
      next = {
        ...session,
        endsAt: new Date(time + (session.pausedMs ?? 0)),
        pausedMs: null,
      };
    setGuess({ session: next });
    try {
      const result = await changeTimer(roll, action);
      sync(result);
      if (!result.session) router.refresh();
    } catch {
      setError("Couldn’t update the timer. Refresh and try again.");
    } finally {
      setGuess(undefined);
    }
  }
  const active = !!session || !!rest;
  function startFocus() {
    pick({});
    void run({ type: "start", minutes: length, courseId: tag });
  }
  function startBreak() {
    prepareChime();
    setError("");
    const time = Date.now();
    setNow(time);
    setBreak(time + BREAK_MS);
  }
  const breakFirst = finished === "focus";
  return (
    <section className="mx-auto flex min-h-full max-w-md flex-col items-center justify-center gap-6">
      <h1 className="sr-only">Focus timer</h1>
      <Choice
        label="Studying for"
        className="hover:border-dash border-line max-w-full rounded-full px-4 text-base font-medium"
        value={course}
        onChange={(id) => pick({ courseId: id === "none" ? null : id })}
        disabled={active || pending}
        options={[
          ["none", "General study"],
          ...courses.map((c) => [c.id, c.code + " · " + c.title] as const),
        ]}
      />
      <div className="relative grid aspect-square w-full max-w-[clamp(12rem,calc(100dvh-30rem),24rem)] place-items-center">
        <Dial share={Math.min(1, left / total)} />
        <div className="text-center">
          <p className="text-muted-foreground text-base">
            {rest ? "Short break" : session?.pausedMs ? "Paused" : "Focus"}
          </p>
          <div
            role="timer"
            className="text-[clamp(3.25rem,min(17vw,11dvh),5.5rem)] leading-none font-semibold tracking-tight tabular-nums"
          >
            {countdown(left)}
          </div>
        </div>
      </div>
      {/* Hidden rather than removed, so the dial never jumps. */}
      <div
        role="group"
        aria-label="Session length"
        className={"flex gap-2 " + (active ? "invisible" : "")}
      >
        {LENGTHS.map((m) => (
          <button
            type="button"
            key={m}
            aria-pressed={minutes === m}
            disabled={active || pending}
            onClick={() => pick({ minutes: m })}
            className="text-muted-foreground aria-pressed:bg-selected aria-pressed:text-action hover:text-ink h-11 rounded-full px-4 text-base aria-pressed:font-semibold"
          >
            {m} min
          </button>
        ))}
      </div>
      <div className="flex min-h-36 flex-col items-center gap-2">
        {session ? (
          <>
            <RoundButton
              icon={session.endsAt ? Pause : Play}
              label={session.endsAt ? "Pause" : "Resume"}
              disabled={pending}
              onClick={() =>
                run({
                  type: session.endsAt ? "pause" : "resume",
                  id: session.id,
                })
              }
            />
            <ConfirmAction
              title="Reset this focus session?"
              description="This stops the timer. Time from an unfinished session won’t count toward your study totals."
              confirm="Reset timer"
              onConfirm={() => void run({ type: "cancel", id: session.id })}
            >
              <Button
                disabled={pending}
                variant="ghost"
                className="text-muted-foreground text-base"
              >
                Reset
              </Button>
            </ConfirmAction>
          </>
        ) : rest ? (
          <Button
            size="lg"
            variant="outline"
            className="text-base"
            onClick={() => setBreak(null)}
          >
            End break
          </Button>
        ) : (
          <>
            <RoundButton
              icon={breakFirst ? Coffee : Play}
              label={breakFirst ? "5 min break" : "Start focus"}
              disabled={pending}
              onClick={breakFirst ? startBreak : startFocus}
            />
            <Button
              variant="ghost"
              className="text-muted-foreground text-base"
              disabled={pending}
              onClick={breakFirst ? startFocus : startBreak}
            >
              {breakFirst ? "Start focus" : "5 min break"}
            </Button>
          </>
        )}
      </div>
      <p role="status" className="text-muted-foreground text-center text-base">
        {notice ||
          (today.count
            ? duration(today.minutes) +
              " today in " +
              today.count +
              (today.count === 1 ? " session." : " sessions.") +
              limit
            : "Only finished sessions count toward your totals.")}
      </p>
    </section>
  );
}
