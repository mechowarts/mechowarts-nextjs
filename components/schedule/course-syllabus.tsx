"use client";

import { Fragment, useState, type ComponentProps } from "react";
import { BookOpen, ChevronDown, ListChecks } from "lucide-react";
import TopicRow from "@/components/shared/topic-row";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { setTopicStudyAction } from "@/lib/schedule/actions";
import type { Chapter, TopicStudy } from "@/lib/schedule/topics";
import { cn } from "@/lib/utils";
import ActionError from "./action-error";
import TopicTracker from "./topic-tracker";
import { useScheduleAction } from "./use-schedule-action";

const classColors: Record<string, string> = {
  Planned: "bg-muted",
  "In progress": "bg-selected",
  Taught: "bg-earned/25",
  "Needs review": "bg-chart-1/20",
  Skipped: "bg-muted line-through",
};
const learned = "underline decoration-2 decoration-earned underline-offset-4";
const studying =
  "underline decoration-dotted decoration-2 decoration-dash underline-offset-4";

export default function CourseSyllabus({
  code,
  syllabus,
  study,
  tick,
  topic,
  ...tracker
}: ComponentProps<typeof TopicTracker> & {
  code: string;
  syllabus?: string | null;
  study?: TopicStudy;
  /** The course whose topics the student can mark as learned here. */
  tick?: string;
  /** The topic a link leads to. */
  topic?: string;
}) {
  const statuses = new Map(
    tracker.progress.map((row) => [row.topicKey, row.status]),
  );
  const personal = study && study.size > 0;
  return (
    <>
      <Dialog defaultOpen={!!topic}>
        <DialogTrigger asChild>
          <Button variant="outline" disabled={!syllabus?.trim()}>
            <BookOpen aria-hidden />
            {syllabus?.trim() ? "Syllabus" : "No syllabus yet"}
          </Button>
        </DialogTrigger>
        <DialogContent
          className="flex flex-col gap-4 sm:max-w-3xl"
          onOpenAutoFocus={(event) => {
            const mark = topic && document.getElementById("topic-" + topic);
            if (!mark) return;
            event.preventDefault();
            mark.focus();
          }}
        >
          <DialogHeader className="pr-8">
            <DialogTitle>{code} · Syllabus</DialogTitle>
            <DialogDescription>
              {tick
                ? "Tick a topic when you know it. Only you see your ticks."
                : "Expand a chapter to read the original syllabus."}
            </DialogDescription>
          </DialogHeader>
          {tick && tracker.chapters.length ? (
            <TopicTicks
              courseId={tick}
              chapters={tracker.chapters}
              study={study}
              statuses={statuses}
              topic={topic}
            />
          ) : (
            original()
          )}
        </DialogContent>
      </Dialog>
      {tracker.editor && tracker.chapters.length > 0 && (
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">
              <ListChecks aria-hidden />
              Manage topics
            </Button>
          </DialogTrigger>
          <DialogContent className="flex flex-col gap-4 sm:max-w-3xl">
            <DialogHeader className="pr-8">
              <DialogTitle>{code} · Manage topics</DialogTitle>
              <DialogDescription>
                Tick topics, then choose their teacher or how far the class is.
                A topic that goes back to planned is not taught on its slides
                either.
              </DialogDescription>
            </DialogHeader>
            <div className="min-h-0 overflow-y-auto overscroll-contain">
              <TopicTracker {...tracker} />
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );

  /** The words of the syllabus, coloured by what happened in class. */
  function original() {
    return (
      <>
        {tracker.tracked && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted-foreground">Class</span>
            {Object.entries(classColors).map(([name, color]) =>
              (name === "Skipped" || name === "Needs review") &&
              !tracker.progress.some((row) => row.status === name) ? null : (
                <span className={cn("rounded px-1.5 py-1", color)} key={name}>
                  {name}
                </span>
              ),
            )}
            {personal && (
              <>
                <span className="text-muted-foreground ml-2">You</span>
                <span className={studying}>Studying</span>
                <span className={learned}>Learned</span>
              </>
            )}
          </div>
        )}
        <div className="border-line divide-line min-h-0 divide-y overflow-y-auto overscroll-contain border-y">
          {!tracker.chapters.length && (
            <p className="py-4 leading-7 whitespace-pre-line">{syllabus}</p>
          )}
          {tracker.chapters.map((chapter) => {
            const taught = chapter.topics.filter(
              (topic) => statuses.get(topic.key) === "Taught",
            ).length;
            return (
              <Collapsible key={chapter.topics[0]?.key ?? chapter.title}>
                <CollapsibleTrigger className="group flex min-h-12 w-full items-center gap-3 py-3 text-left text-base font-semibold hover:underline">
                  <span className="min-w-0 flex-1 wrap-anywhere">
                    {chapter.title}
                  </span>
                  {tracker.tracked && (
                    <span className="text-muted-foreground text-sm font-normal tabular-nums">
                      {taught}/{chapter.topics.length} taught
                    </span>
                  )}
                  <ChevronDown
                    aria-hidden
                    className="size-4 shrink-0 transition-transform group-data-[state=open]:rotate-180"
                  />
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <p className="pb-4 leading-8 wrap-anywhere whitespace-pre-wrap">
                    {chapter.topics.map((topic, index) => {
                      const status = tracker.tracked
                        ? (statuses.get(topic.key) ?? "Planned")
                        : undefined;
                      const mine = study?.get(topic.key);
                      const description = [status, mine]
                        .filter(Boolean)
                        .join(" · ");
                      return (
                        <Fragment key={topic.key}>
                          {topic.separator ?? (index ? ", " : "")}
                          <span
                            title={description || undefined}
                            className={cn(
                              "rounded-sm py-0.5",
                              status && classColors[status],
                              mine === "Learned"
                                ? learned
                                : mine
                                  ? studying
                                  : undefined,
                            )}
                          >
                            {topic.original ?? topic.text}
                            {description && (
                              <span className="sr-only"> ({description})</span>
                            )}
                          </span>
                        </Fragment>
                      );
                    })}
                  </p>
                </CollapsibleContent>
              </Collapsible>
            );
          })}
        </div>
      </>
    );
  }
}

/** The topics of the student's own course, each with a mark to tap. */
function TopicTicks({
  courseId,
  chapters,
  study,
  statuses,
  topic: wanted,
}: {
  courseId: string;
  chapters: Chapter[];
  study?: TopicStudy;
  /** What happened in class, by topic. */
  statuses: ReadonlyMap<string, string>;
  topic?: string;
}) {
  const action = useScheduleAction();
  const known = (key: string) => study?.get(key) === "Learned";
  // A tap shows at once, and gives way when the page brings the same answer.
  const [taps, setTaps] = useState<ReadonlyMap<string, boolean>>(new Map());
  const waiting = [...taps].filter(([key, learned]) => learned !== known(key));
  if (waiting.length < taps.size) setTaps(new Map(waiting));
  const learned = (key: string) => taps.get(key) ?? known(key);
  // Decided once, so that the last tick of a chapter does not close it.
  const [start] = useState(() =>
    chapters.find(({ topics }) =>
      topics.some(({ key }) => (wanted ? key === wanted : !known(key))),
    ),
  );

  async function toggle(topicKey: string) {
    const next = !learned(topicKey);
    setTaps((all) => new Map(all).set(topicKey, next));
    const ok = await action.run(() =>
      setTopicStudyAction({
        courseId,
        topicKey,
        status: next ? "Learned" : null,
      }),
    );
    if (!ok)
      setTaps((all) => {
        const rest = new Map(all);
        rest.delete(topicKey);
        return rest;
      });
  }

  return (
    <>
      <ActionError error={action.error} />
      <div className="border-line divide-line min-h-0 divide-y overflow-y-auto overscroll-contain border-y">
        {chapters.map((chapter) => (
          <Collapsible
            key={chapter.topics[0]?.key ?? chapter.title}
            defaultOpen={chapter === start}
          >
            <CollapsibleTrigger className="group flex min-h-12 w-full items-center gap-3 py-3 text-left text-base font-semibold hover:underline">
              <span className="min-w-0 flex-1 wrap-anywhere">
                {chapter.title}
              </span>
              <span className="text-muted-foreground text-sm font-normal tabular-nums">
                {chapter.topics.filter(({ key }) => learned(key)).length} of{" "}
                {chapter.topics.length} learned
              </span>
              <ChevronDown
                aria-hidden
                className="size-4 shrink-0 transition-transform group-data-[state=open]:rotate-180"
              />
            </CollapsibleTrigger>
            <CollapsibleContent className="pl-2.5">
              {chapter.topics.map(({ key, text }) => (
                <TopicRow
                  key={key}
                  id={"topic-" + key}
                  name={text.replace(/\.$/, "")}
                  detail={inClass(statuses.get(key))}
                  state={
                    learned(key) ? "done" : key === wanted ? "next" : "todo"
                  }
                  onToggle={() => toggle(key)}
                />
              ))}
            </CollapsibleContent>
          </Collapsible>
        ))}
      </div>
    </>
  );
}

function inClass(status = "Planned") {
  if (status === "Planned") return undefined;
  return status === "In progress"
    ? "Being taught in class"
    : status + " in class";
}
