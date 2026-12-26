"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent,
} from "react";
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from "lucide-react";
import QuestionText from "@/components/questions/question-text";
import { Button } from "@/components/ui/button";
import type { ReadyLesson } from "@/lib/lessons/lessons";
import {
  askAt,
  clock,
  lineAt,
  resumeAt,
  startOf,
  type Time,
} from "@/lib/lessons/timeline";
import { cn } from "@/lib/utils";
import { ABOVE_TABS, bringIntoView, useInView } from "./bring-into-view";
import QuickCheck from "./quick-check";
import Stage from "./stage";

const SPEEDS = [1, 1.25, 1.5, 0.8];
/** Part of the lines someone has to hear before the lesson counts. */
const HEARD_ENOUGH = 0.8;

/**
 * A lesson that is drawn here instead of being a video file. The track is the
 * clock: the picture is worked out from its time, so jumping, slowing down and
 * a slow connection can never put the voice and the picture out of step.
 */
export default function Player({
  lesson,
  Scene,
  from = 0,
  finished: over,
  open = false,
  onFinish,
}: {
  lesson: Pick<ReadyLesson, "title" | "scenes" | "stages" | "track">;
  /** Draws the stage, in a lesson that has its own drawings. */
  Scene?: ComponentType<{ cue?: string }>;
  /** The number of the scene to begin with. */
  from?: number;
  /** There is a next step now, so the button of this one steps back. */
  finished: boolean;
  /** Hearing it is still to do, so say so when most of it was skipped. */
  open?: boolean;
  onFinish: () => void;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const { scenes, track } = lesson;
  const times: Time[] = track.lines;
  const lines = scenes.flatMap((scene, index) =>
    scene.lines.map((line) => ({ ...line, scene: index })),
  );
  const lastOf = scenes.map((_, index) =>
    lines.findLastIndex((line) => line.scene === index),
  );

  const first = lines.findIndex((line) => line.scene === from);
  const begin = first ? startOf(times, first) : track.begin;
  const [at, setAt] = useState(first);
  const [seconds, setSeconds] = useState(begin);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [failed, setFailed] = useState(false);
  /** It is over, and too little of it was heard. */
  const [skipped, setSkipped] = useState(false);
  const skip = useInView(skipped);
  const [asking, setAsking] = useState<number>();
  const answered = useRef(new Set<number>());
  const heard = useRef(new Set<number>());
  const finished = useRef(false);

  const line = lines[at];
  const scene = scenes[line.scene];
  // A formula stays until the next one of its scene, which may be empty.
  const formula = lines
    .slice(0, at + 1)
    .findLast((one) => one.scene === line.scene && one.formula)?.formula;

  const follow = useCallback(() => {
    const player = audio.current;
    if (!player) return;
    const now = player.currentTime;
    const next = lineAt(times, now);
    setSeconds(now);
    setAt(next);
    if (player.paused) return;
    const { start, end } = times[next];
    if (now > (start + end) / 2) heard.current.add(next);
    const index = lines[next].scene;
    if (
      scenes[index].stop &&
      !answered.current.has(index) &&
      next === lastOf[index] &&
      now >= askAt(times, next)
    ) {
      player.pause();
      setAsking(index);
    }
    // The lists come from the lesson, which never changes while it is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!playing) return;
    let frame = requestAnimationFrame(function step() {
      follow();
      frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, follow]);

  const play = async (to?: number) => {
    const player = audio.current;
    if (!player) return;
    setAsking(undefined);
    setFailed(false);
    setSkipped(false);
    const now = started ? player.currentTime : begin;
    if (!started) {
      setStarted(true);
      // The keys work from here, and the button that was pressed is gone.
      stage.current?.focus({ preventScroll: true });
      bringIntoView(stage.current);
    }
    player.currentTime = resumeAt(times, to ?? now);
    player.playbackRate = speed;
    try {
      await player.play();
    } catch (error) {
      // Pausing right after playing is not a problem.
      if ((error as Error).name !== "AbortError") setFailed(true);
    }
  };
  const goTo = (target: number) => {
    const to = Math.max(0, Math.min(times.length - 1, target));
    const player = audio.current;
    if (!player) return;
    const wasPlaying = !player.paused;
    setStarted(true);
    player.currentTime = startOf(times, to);
    setAsking(undefined);
    setSkipped(false);
    setAt(to);
    setSeconds(player.currentTime);
    if (wasPlaying) void play();
  };
  const toggle = () => {
    if (audio.current?.paused === false) audio.current.pause();
    else if (skipped)
      void play(
        startOf(
          times,
          times.findIndex((_, i) => !heard.current.has(i)),
        ),
      );
    else void play(ended ? track.begin : undefined);
  };
  const length = track.seconds - begin;
  /** The browser rounds, so it may be a little before the beginning. */
  const passed = Math.max(0, seconds - track.begin);
  const ended = !playing && seconds >= track.seconds - 0.2;

  const keys = (event: KeyboardEvent) => {
    // Buttons and answers keep their own keys.
    if (event.target !== event.currentTarget) return;
    if (event.key === " " || event.key === "k") toggle();
    else if (event.key === "ArrowLeft") goTo(at - 1);
    else if (event.key === "ArrowRight") goTo(at + 1);
    else return;
    event.preventDefault();
  };

  return (
    <section aria-label={lesson.title} className="grid gap-4">
      <div
        ref={stage}
        role="group"
        aria-label="Lesson. Space plays and pauses, the arrow keys move by one sentence."
        tabIndex={0}
        onKeyDown={keys}
        // Like any video. Without a mouse there are the keys and the button.
        onClick={() => {
          if (started && asking === undefined) toggle();
        }}
        data-guide="lesson-stage"
        // Leaves room for the buttons below it.
        className="border-line focus-visible:ring-ring/30 grid scroll-mt-4 scroll-mb-16 grid-cols-1 overflow-hidden rounded-xl border outline-none focus-visible:ring-2"
      >
        <div className="flex items-baseline justify-between gap-4 px-4 pt-4 lg:px-6">
          <p className="text-muted-foreground text-sm">
            {scene.title}
            <span className="sr-only">
              , part {line.scene + 1} of {scenes.length}
            </span>
          </p>
          <p className="text-muted-foreground text-sm tabular-nums">
            {clock(passed)} / {clock(track.seconds - track.begin)}
          </p>
        </div>
        <div className="relative flex min-h-20 items-center justify-center-safe overflow-x-auto overflow-y-hidden px-4 text-lg lg:text-xl">
          {formula && <QuestionText pieces={formula} />}
        </div>
        {/* Never so tall that Play falls off a small laptop screen. */}
        <div className="relative mx-auto flex aspect-[340/217] w-full max-w-[min(42rem,75svh)] flex-col justify-center px-3 lg:px-6">
          <div className={cn(!started && "opacity-20")}>
            {Scene ? (
              <Scene cue={line.cue} />
            ) : (
              <Stage stages={lesson.stages} cue={line.cue} />
            )}
          </div>
          {!started && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Button size="lg" onClick={() => void play()}>
                <Play aria-hidden /> Play,{" "}
                {length < 90
                  ? Math.round(length / 10) * 10 + " seconds"
                  : Math.round(length / 60) + " minutes"}
              </Button>
            </div>
          )}
        </div>
        {/* What is said, for a quiet room and for a noisy one. */}
        <p
          data-guide="lesson-words"
          className="border-line flex min-h-24 items-center justify-center border-t px-4 py-3 text-center text-base text-balance lg:min-h-20 lg:text-lg"
        >
          <span>
            <QuestionText pieces={line.text} />
          </span>
        </p>
      </div>

      {asking !== undefined && scenes[asking].stop ? (
        <QuickCheck
          key={asking}
          check={scenes[asking].stop}
          onDone={() => {
            answered.current.add(asking);
            void play();
          }}
        />
      ) : started ? (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={over ? "outline" : "default"}
            onClick={toggle}
            className="min-w-28"
          >
            {playing ? (
              <>
                <Pause aria-hidden /> Pause
              </>
            ) : skipped ? (
              <>
                <Play aria-hidden /> Play what you skipped
              </>
            ) : ended ? (
              <>
                <RotateCcw aria-hidden /> Watch again
              </>
            ) : (
              <>
                <Play aria-hidden /> Play
              </>
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Hear the last sentence again"
            disabled={at === 0 && seconds < times[0].start}
            onClick={() => goTo(seconds - times[at].start > 1.5 ? at : at - 1)}
          >
            <SkipBack aria-hidden />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Next sentence"
            disabled={at === times.length - 1}
            onClick={() => goTo(at + 1)}
          >
            <SkipForward aria-hidden />
          </Button>
          <Button
            variant="ghost"
            aria-label={`Speed ${speed} times`}
            className="tabular-nums"
            onClick={() => {
              const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
              setSpeed(next);
              if (audio.current) audio.current.playbackRate = next;
            }}
          >
            {speed}×
          </Button>
        </div>
      ) : null}
      {skipped && (
        <p ref={skip} role="status" className={cn("text-base", ABOVE_TABS)}>
          This step is done once you have heard most of the lesson. You skipped
          a part of it.
        </p>
      )}
      {failed && (
        <p role="alert" className="text-destructive text-base">
          The voice could not start. Check your connection and press Play again.
        </p>
      )}

      <nav aria-label="Parts of the lesson">
        <ol className="flex gap-1">
          {scenes.map((part, index) => {
            const opens = lines.findIndex((one) => one.scene === index);
            const start = times[opens].start;
            const length = times[lastOf[index]].end - start;
            const done = Math.max(0, Math.min(1, (seconds - start) / length));
            return (
              <li
                key={part.id}
                style={{ flexGrow: length }}
                className="basis-0"
              >
                <button
                  type="button"
                  aria-label={part.title}
                  aria-current={index === line.scene ? "step" : undefined}
                  title={part.title}
                  onClick={() => goTo(opens)}
                  className="group flex h-11 w-full items-center outline-none"
                >
                  <span className="bg-steel group-hover:bg-dash group-focus-visible:ring-ring block h-2 w-full overflow-hidden rounded-xs group-focus-visible:ring-2">
                    <span
                      className="bg-action block h-full"
                      style={{ width: done * 100 + "%" }}
                    />
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <audio
        ref={audio}
        src={track.src}
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
        // Goes on when another tab is open, and then no frames are drawn.
        onTimeUpdate={follow}
        onEnded={() => {
          setPlaying(false);
          setSeconds(track.seconds);
          if (finished.current) return;
          if (heard.current.size >= times.length * HEARD_ENOUGH) {
            finished.current = true;
            onFinish();
          } else setSkipped(open);
        }}
      />
    </section>
  );
}
