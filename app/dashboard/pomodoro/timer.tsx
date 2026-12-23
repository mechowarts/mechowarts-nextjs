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
import { countdown } from "@/lib/focus/format";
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
  const [session, setSession] = useState(initial);
  const [minutes, setMinutes] = useState<15 | 25 | 50>(
    (initial?.minutes as 15 | 25 | 50) ?? 25,
  );
  const [course, setCourse] = useState(initial?.courseId ?? selected ?? "none");
  const [rest, setRest] = useState<number | null>(null);
  const [now, setNow] = useState(serverNow);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const end = session?.endsAt?.getTime() ?? rest;
  const total = rest ? 300000 : (session?.minutes ?? minutes) * 60000;
  const left = session?.pausedMs ?? (end ? Math.max(0, end - now) : total);
  useEffect(() => {
    if (!end) return;
    function tick() {
      const time = Date.now();
      setNow(time);
      if (end && time >= end) {
        setRest(null);
        setSession(null);
        setNotice(
          rest
            ? "Break over. Ready to focus?"
            : "Focus complete. Your study time has been recorded.",
        );
        router.refresh();
      }
    }
    const timer = setInterval(tick, 500);
    tick();
    return () => clearInterval(timer);
  }, [end, rest, router]);
  async function run(action: Parameters<typeof changeTimer>[1]) {
    setPending(true);
    setNotice("");
    try {
      const result = await changeTimer(roll, action);
      setSession(result);
      setNow(Date.now());
      if (result) {
        setCourse(result.courseId ?? "none");
        setMinutes(result.minutes as 15 | 25 | 50);
      } else router.refresh();
    } catch {
      setNotice("Couldn’t update the timer. Refresh and try again.");
    } finally {
      setPending(false);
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
            onClick={() => setMinutes(m)}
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
          onValueChange={setCourse}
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
          <Button variant="outline" onClick={() => setRest(null)}>
            End break
          </Button>
        ) : (
          <>
            <Button
              disabled={pending}
              onClick={() =>
                run({
                  type: "start",
                  minutes,
                  courseId: course === "none" ? null : course,
                })
              }
            >
              <Play />
              Start focus
            </Button>
            <Button
              variant="outline"
              disabled={pending}
              onClick={() => {
                const start = Date.now();
                setNotice("");
                setNow(start);
                setRest(start + 300000);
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
