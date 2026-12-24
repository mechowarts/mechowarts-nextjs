import { Fragment, type ComponentProps } from "react";
import { BookOpen, ChevronDown, ListChecks } from "lucide-react";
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
import type { TopicStudy } from "@/lib/schedule/topics";
import { cn } from "@/lib/utils";
import TopicTracker from "./topic-tracker";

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
  ...tracker
}: ComponentProps<typeof TopicTracker> & {
  code: string;
  syllabus?: string | null;
  study?: TopicStudy;
}) {
  const statuses = new Map(
    tracker.progress.map((row) => [row.topicKey, row.status]),
  );
  const personal = study && study.size > 0;
  return (
    <>
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline" disabled={!syllabus?.trim()}>
            <BookOpen aria-hidden />
            {syllabus?.trim() ? "Syllabus" : "No syllabus yet"}
          </Button>
        </DialogTrigger>
        <DialogContent className="flex flex-col gap-4 sm:max-w-3xl">
          <DialogHeader className="pr-8">
            <DialogTitle>{code} · Syllabus</DialogTitle>
            <DialogDescription>
              Expand a chapter to read the original syllabus.
            </DialogDescription>
          </DialogHeader>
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
                                <span className="sr-only">
                                  {" "}
                                  ({description})
                                </span>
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
                Assign teachers or update class progress. Resetting a taught
                topic also clears its coverage on linked slides.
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
}
