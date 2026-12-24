"use client";
import ConfirmAction from "@/components/shared/confirm-action";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Coffee, Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { Field, FieldLabel } from "@/components/ui/field";
import { changeTimer } from "@/lib/focus/actions";
import { prepareChime } from "@/lib/focus/chime";
import { countdown } from "@/lib/focus/format";
import {
  BREAK_MS,
  useFocus,
  useFocusSession,
  type FocusSession,
} from "@/lib/focus/store";
import type { activeTimer, tags } from "@/lib/focus/data";

export default function FocusTimer({
  roll,
  courses,
  initial,
  selected,
  serverNow,
}: {
  roll: string;
  courses: Awaited<ReturnType<typeof tags>>;
  initial: Awaited<ReturnType<typeof activeTimer>>["session"];
  selected?: string;
  serverNow: number;
}) {
  const router = useRouter();
  const current = useFocusSession({ session: initial, now: serverNow });
  const { breakEndsAt, finished, setBreak, sync } = useFocus();
  // Buttons respond at once. The server's answer replaces this guess.
  const [guess, setGuess] = useState<{ session: FocusSession | null }>();
  const session = guess ? guess.session : current;
  const rest = session ? null : breakEndsAt;
  const [length, setLength] = useState<15 | 25 | 50>(
    (initial?.minutes as 15 | 25 | 50) ?? 25,
  );
  const [tag, setTag] = useState(initial?.courseId ?? selected ?? "none");
  const minutes = session?.minutes ?? length;
  const course = session ? (session.courseId ?? "none") : tag;
  const [now, setNow] = useState(serverNow);
  const pending = !!guess;
  const [error, setError] = useState("");
  const notice =
    error ||
    (finished === "focus"
      ? "Focus complete. Your study time has been recorded."
      : finished === "break"
        ? "Break over. Ready to focus?"
        : "");
  const end = session?.endsAt?.getTime() ?? rest;
  const total = rest ? BREAK_MS : minutes * 60000;
  const left =
    session?.pausedMs ??
    (end ? Math.min(total, Math.max(0, end - now)) : total);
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
  return (
    <section className="bg-card mx-auto flex min-h-[calc(100dvh-var(--bar-height)-2.5rem)] max-w-3xl flex-col items-center justify-center gap-5 rounded-xl border p-4 sm:p-6">
      <div className="bg-muted flex max-w-full gap-1 rounded-lg p-1 [&_button]:min-w-0 [&_button]:shrink [&_button]:px-2 sm:[&_button]:px-4">
        {([15, 25, 50] as const).map((m) => (
          <Button
            type="button"
            key={m}
            variant={minutes === m ? "default" : "ghost"}
            size="sm"
            aria-pressed={minutes === m}
            disabled={active || pending}
            onClick={() => setLength(m)}
          >
            {m} min
          </Button>
        ))}
      </div>
      <div className="relative grid aspect-square w-full max-w-[clamp(13rem,calc(100dvh-26rem),27rem)] place-items-center">
        <svg
          viewBox="0 0 200 200"
          className="absolute inset-0 size-full -rotate-90"
          fill="none"
          aria-hidden
        >
          <circle
            cx="100"
            cy="100"
            r="94"
            stroke="currentColor"
            className="text-secondary"
            strokeWidth="7"
          />
          <circle
            cx="100"
            cy="100"
            r="94"
            stroke="currentColor"
            className="text-primary"
            strokeWidth="7"
            strokeLinecap="round"
            pathLength="100"
            strokeDasharray="100"
            strokeDashoffset={100 - 100 * Math.min(1, left / total)}
          />
        </svg>
        <div className="text-center">
          <p className="text-muted-foreground text-sm">
            {rest ? "Short break" : session?.pausedMs ? "Paused" : "Focus"}
          </p>
          <div
            role="timer"
            className="text-[clamp(2.5rem,min(13vw,8dvh),7rem)] font-semibold tracking-tight tabular-nums"
          >
            {countdown(left)}
          </div>
        </div>
      </div>
      <Field className="max-w-sm">
        <FieldLabel htmlFor="tag">Course tag</FieldLabel>
        <Select
          value={course}
          onValueChange={setTag}
          disabled={active || pending}
        >
          <SelectTrigger className="w-full" id="tag">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">General study</SelectItem>
            {courses.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.code}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <div className="flex flex-wrap justify-center gap-2">
        {session ? (
          <>
            <Button
              disabled={pending}
              onClick={() =>
                run({
                  type: session.endsAt ? "pause" : "resume",
                  id: session.id,
                })
              }
            >
              {session.endsAt ? (
                <>
                  <Pause />
                  Pause
                </>
              ) : (
                <>
                  <Play />
                  Resume
                </>
              )}
            </Button>
            <ConfirmAction
              title="Reset this focus session?"
              description="This stops the timer. Time from an unfinished session won’t count toward your study totals."
              confirm="Reset timer"
              onConfirm={() => void run({ type: "cancel", id: session.id })}
            >
              <Button disabled={pending} variant="outline">
                <RotateCcw data-icon="inline-start" />
                Reset
              </Button>
            </ConfirmAction>
          </>
        ) : rest ? (
          <Button variant="outline" onClick={() => setBreak(null)}>
            End break
          </Button>
        ) : (
          <>
            <Button
              disabled={pending}
              variant={finished === "focus" ? "outline" : "default"}
              onClick={() =>
                run({
                  type: "start",
                  minutes: length,
                  courseId: tag === "none" ? null : tag,
                })
              }
            >
              <Play />
              Start focus
            </Button>
            <Button
              variant={finished === "focus" ? "default" : "outline"}
              className={finished === "focus" ? "order-first" : undefined}
              disabled={pending}
              onClick={() => {
                prepareChime();
                setError("");
                const time = Date.now();
                setNow(time);
                setBreak(time + BREAK_MS);
              }}
            >
              <Coffee />5 min break
            </Button>
          </>
        )}
      </div>
      <p role="status" className="text-muted-foreground text-center text-xs">
        {notice || "Only completed focus sessions count toward your totals."}
      </p>
    </section>
  );
}
