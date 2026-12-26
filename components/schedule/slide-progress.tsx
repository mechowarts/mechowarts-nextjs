"use client";

import { useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  setSlideCoverageAction,
  setStudyProgressAction,
} from "@/lib/schedule/actions";
import type { LectureSlideView } from "@/lib/schedule/types";
import { cn } from "@/lib/utils";
import ActionError from "./action-error";
import { useScheduleAction } from "./use-schedule-action";

type Editor = Omit<
  Parameters<typeof setSlideCoverageAction>[0],
  "slideId" | "taught" | "planned" | "taughtWithoutTopics"
>;

function classStatus(
  covered: number,
  total: number,
  taughtWithoutTopics: boolean,
) {
  if (total === 0) return taughtWithoutTopics ? "Taught" : "Planned";
  return covered === total ? "Taught" : covered ? "In progress" : "Planned";
}

export default function SlideProgress({
  slide,
  labels,
  taught,
  editor,
  canStudy,
}: {
  slide: LectureSlideView;
  labels: Map<string, string>;
  /** Every topic of the course that was taught, with or without this slide. */
  taught: ReadonlySet<string>;
  editor?: Editor;
  canStudy: boolean;
}) {
  const action = useScheduleAction();
  const [open, setOpen] = useState(false);
  /** The marks that were changed here. The others follow the page. */
  const [marks, setMarks] = useState(new Map<string, boolean>());
  const keys = slide.topicKeys.filter((key) => labels.has(key));
  const selected = keys.filter((key) => marks.get(key) ?? taught.has(key));
  const all = selected.length === keys.length;
  const covered = keys.filter((key) => taught.has(key));
  const status = classStatus(
    covered.length,
    keys.length,
    slide.taughtWithoutTopics,
  );
  const badge = (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm font-medium",
        status === "Taught"
          ? "bg-earned/20"
          : status === "In progress"
            ? "bg-selected"
            : "bg-muted text-muted-foreground",
      )}
    >
      {status === "Taught" && <Check className="size-3.5" aria-hidden />}
      {status}
      {keys.length > 0 && " · " + covered.length + "/" + keys.length}
      {editor && <ChevronDown className="size-3" aria-hidden />}
    </span>
  );

  function save(taught: string[], planned: string[], whole = false) {
    if (!editor) return;
    void action.run(
      () =>
        setSlideCoverageAction({
          ...editor,
          slideId: slide.id,
          taught,
          planned,
          taughtWithoutTopics: whole,
        }),
      () => setOpen(false),
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
      <div className="flex items-center gap-2">
        <span className="text-muted-foreground">Class</span>
        {!editor ? (
          badge
        ) : (
          <Dialog
            open={open}
            onOpenChange={(next) => {
              if (action.pending) return;
              setMarks(new Map());
              action.setError(null);
              setOpen(next);
            }}
          >
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="xs"
                className="h-auto p-0"
                aria-label={"Class progress for " + slide.title + ": " + status}
              >
                {badge}
              </Button>
            </DialogTrigger>
            <DialogContent className="flex flex-col gap-4 sm:max-w-lg">
              <DialogHeader className="pr-8">
                <DialogTitle>Class progress · {slide.title}</DialogTitle>
                <DialogDescription>
                  {keys.length
                    ? "Select the topics covered in class, or mark the whole slide as taught."
                    : "This slide has no linked syllabus topics. You can still mark the entire slide as taught."}
                </DialogDescription>
              </DialogHeader>
              {keys.length > 0 && (
                <>
                  <div className="flex items-center justify-between text-sm">
                    <span aria-live="polite">
                      {classStatus(selected.length, keys.length, false)} ·{" "}
                      {selected.length} of {keys.length} taught
                    </span>
                    <Button
                      size="xs"
                      variant="ghost"
                      disabled={action.pending}
                      onClick={() =>
                        setMarks(new Map(keys.map((key) => [key, !all])))
                      }
                    >
                      {all ? "Clear all" : "Select all"}
                    </Button>
                  </div>
                  <div className="border-line divide-line min-h-0 divide-y overflow-y-auto border-y">
                    {keys.map((key) => (
                      <label
                        key={key}
                        className="hover:bg-muted/50 flex cursor-pointer items-center gap-3 p-3"
                      >
                        <Checkbox
                          checked={selected.includes(key)}
                          disabled={action.pending}
                          onCheckedChange={(checked) =>
                            setMarks((marks) =>
                              new Map(marks).set(key, checked === true),
                            )
                          }
                        />
                        {labels.get(key)}
                      </label>
                    ))}
                  </div>
                </>
              )}
              <ActionError error={action.error} />
              <div className="flex flex-wrap justify-end gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={action.pending}
                  onClick={() =>
                    save(
                      selected.filter((key) => !taught.has(key)),
                      covered.filter((key) => !selected.includes(key)),
                    )
                  }
                >
                  {keys.length ? "Save selection" : "Reset to planned"}
                </Button>
                <Button
                  size="sm"
                  disabled={action.pending}
                  onClick={() => save(keys, [], !keys.length)}
                >
                  <Check aria-hidden />
                  Mark all taught
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
      {(canStudy || slide.studyStatus) && (
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">My progress</span>
          {canStudy ? (
            <Select
              disabled={action.pending}
              value={slide.studyStatus ?? ""}
              onValueChange={(value) =>
                void action.run(() =>
                  setStudyProgressAction({
                    slideId: slide.id,
                    status:
                      value === "Done" || value === "In progress"
                        ? value
                        : null,
                  }),
                )
              }
            >
              <SelectTrigger
                className="gap-1 px-2"
                aria-label={"My progress for " + slide.title}
              >
                <SelectValue placeholder="Set progress" />
              </SelectTrigger>
              <SelectContent>
                {(["In progress", "Done"] as const).map((value) => (
                  <SelectItem key={value} value={value}>
                    {value}
                  </SelectItem>
                ))}
                {slide.studyStatus && (
                  <SelectItem value="clear">Clear progress</SelectItem>
                )}
              </SelectContent>
            </Select>
          ) : (
            <span>{slide.studyStatus}</span>
          )}
        </div>
      )}
      {!open && <ActionError error={action.error} />}
    </div>
  );
}
