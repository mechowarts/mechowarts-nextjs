"use client";

import { ResourceSection, ResourceRow } from "./resource-section";
import { useId, useState } from "react";
import { ChevronDown, Folder } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { parseDriveLink } from "@/lib/schedule/drive";
import {
  deleteLectureSlideAction,
  saveLectureSlideAction,
} from "@/lib/schedule/actions";
import {
  topicStudySummary,
  type TopicStudy,
  type Chapter,
} from "@/lib/schedule/topics";
import type { LectureSlideView, TeacherView } from "@/lib/schedule/types";
import ActionError from "./action-error";
import SyllabusTopicsPicker from "./syllabus-topics-picker";
import TeacherAvatar from "./teacher-avatar";
import SlideProgress from "./slide-progress";
import { useScheduleAction } from "./use-schedule-action";

type EditorInfo = {
  semesterId: string;
  seriesCode: string;
  courseId: string;
  expectedVersion: number;
};

type Resources = {
  teachers: Pick<TeacherView, "id" | "teacherName" | "photo">[];
  topics: Chapter[];
};

type Assignment = {
  topicKey: string;
  teacherId: string | null;
  status?: string;
};

function SlideTopics({
  slide,
  labels,
}: {
  slide: LectureSlideView;
  labels: Map<string, string>;
}) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const extra = slide.topicKeys.length - 2;
  if (!slide.topicKeys.length) return null;
  return (
    <div className="flex max-w-full min-w-0 flex-wrap items-center gap-1">
      <ul
        id={id}
        aria-label={"Topics for " + slide.title}
        className="flex min-w-0 flex-wrap gap-1"
      >
        {(expanded ? slide.topicKeys : slide.topicKeys.slice(0, 2)).map(
          (key) => (
            <li
              key={key}
              className="bg-secondary text-secondary-foreground max-w-full rounded-md px-2 py-0.5 text-xs wrap-anywhere"
            >
              {labels.get(key) ?? "Topic removed from syllabus"}
            </li>
          ),
        )}
      </ul>
      {extra > 0 && (
        <Button
          variant="ghost"
          size="xs"
          className="text-primary h-6 px-1.5 text-xs"
          aria-expanded={expanded}
          aria-controls={id}
          aria-label={
            expanded
              ? "Show fewer topics for " + slide.title
              : "Show " +
                extra +
                (extra === 1 ? " more topic for " : " more topics for ") +
                slide.title
          }
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Show less" : "+" + extra}
        </Button>
      )}
    </div>
  );
}

function groupChapters(
  teacherId: string,
  chapters: Chapter[],
  assignments: Assignment[],
  slides: LectureSlideView[],
) {
  const assigned = new Set(
    assignments
      .filter((row) => row.teacherId === teacherId)
      .map((row) => row.topicKey),
  );
  const placed = new Set<string>();
  const groups = chapters.flatMap((chapter) => {
    const keys = new Set(chapter.topics.map((topic) => topic.key));
    const resources = slides.filter((slide) =>
      slide.topicKeys.some((key) => keys.has(key)),
    );
    if (
      !resources.length &&
      !chapter.topics.some((topic) => assigned.has(topic.key))
    )
      return [];
    for (const resource of resources) placed.add(resource.id);
    const linked = new Set(resources.flatMap((resource) => resource.topicKeys));
    const topicKeys = [...keys].filter(
      (key) => assigned.has(key) || linked.has(key),
    );
    return [
      {
        key: chapter.topics[0].key,
        title: chapter.title,
        resources,
        topicKeys,
      },
    ];
  });
  const other = slides.filter((slide) => !placed.has(slide.id));
  if (other.length)
    groups.push({
      key: "other",
      title: "Other resources",
      resources: other,
      topicKeys: [],
    });
  return groups;
}

export default function LectureSlides({
  canStudy = false,
  study,
  slides,
  assignments = [],
  teachers,
  topics,
  editor,
}: Resources & {
  slides: LectureSlideView[];
  canStudy?: boolean;
  study?: TopicStudy;
  assignments?: Assignment[];
  editor?: EditorInfo;
}) {
  const action = useScheduleAction();
  const [editing, setEditing] = useState<LectureSlideView | "new" | null>(null);
  const taught = new Set([
    ...assignments
      .filter((item) => item.status === "Taught")
      .map((item) => item.topicKey),
    ...slides.flatMap((slide) => slide.taughtTopicKeys),
  ]);
  const labels = new Map(
    topics.flatMap((chapter) =>
      chapter.topics.map((topic) => [topic.key, topic.text] as const),
    ),
  );

  function removeSlide(id: string) {
    if (!editor || !window.confirm("Delete this lecture slide?")) return;
    void action.run(() =>
      deleteLectureSlideAction({
        id,
        semesterId: editor.semesterId,
        seriesCode: editor.seriesCode,
        expectedVersion: editor.expectedVersion,
      }),
    );
  }

  function renderSlide(slide: LectureSlideView) {
    const keys = slide.topicKeys.filter((key) => labels.has(key));
    const { learned, studying } = topicStudySummary(keys, study ?? new Map());
    const studyStatus =
      study && keys.length
        ? learned === keys.length
          ? "Done"
          : learned || studying
            ? "In progress"
            : null
        : slide.studyStatus;
    return (
      <ResourceRow
        key={slide.id}
        kind="slide"
        title={slide.title}
        url={slide.driveUrl}
        details={
          slide.topicKeys.length > 0 && (
            <SlideTopics slide={slide} labels={labels} />
          )
        }
        controls={
          editor
            ? {
                edit: () => setEditing(slide),
                remove: () => removeSlide(slide.id),
                pending: action.pending,
              }
            : undefined
        }
      >
        <SlideProgress
          slide={{ ...slide, studyStatus }}
          labels={labels}
          editor={editor}
          canStudy={canStudy}
        />
      </ResourceRow>
    );
  }
  return (
    <ResourceSection
      kind="slide"
      count={slides.length}
      onAdd={editor && teachers.length ? () => setEditing("new") : undefined}
    >
      <ActionError error={action.error} />
      {!teachers.length && (
        <p className="text-muted-foreground text-sm">
          {editor
            ? "Assign a teacher in Semester setup before adding slides."
            : "No lecture slides yet."}
        </p>
      )}
      <div className="space-y-3">
        {teachers.map((teacher) => {
          const resources = slides.filter(
            (slide) => slide.teacherAssignmentId === teacher.id,
          );
          const groups = groupChapters(
            teacher.id,
            topics,
            assignments,
            resources,
          );
          const chapterCount = groups.filter(
            (group) => group.key !== "other",
          ).length;
          return (
            <Collapsible
              key={teacher.id}
              className="bg-card min-w-0 rounded-xl border"
            >
              <h4>
                <CollapsibleTrigger className="group/teacher hover:bg-muted/50 focus-visible:ring-ring flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left focus-visible:ring-2">
                  <TeacherAvatar
                    name={teacher.teacherName}
                    photo={teacher.photo}
                  />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                    <span className="text-sm font-semibold wrap-anywhere">
                      {teacher.teacherName}
                    </span>
                    <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
                      {chapterCount}{" "}
                      {chapterCount === 1 ? "chapter" : "chapters"} ·{" "}
                      {resources.length}{" "}
                      {resources.length === 1 ? "slide" : "slides"}
                    </span>
                  </span>
                  <ChevronDown
                    aria-hidden
                    className="text-muted-foreground size-4 shrink-0 transition-transform group-data-[state=open]/teacher:rotate-180"
                  />
                </CollapsibleTrigger>
              </h4>
              <CollapsibleContent className="divide-y border-t">
                {!groups.length && (
                  <p className="text-muted-foreground px-4 py-4 text-sm">
                    No chapters or slides assigned yet.
                  </p>
                )}
                {groups.map((group) => (
                  <Collapsible key={group.key}>
                    <h5>
                      <CollapsibleTrigger className="group/chapter bg-muted/30 hover:bg-muted/60 focus-visible:ring-ring flex w-full items-center gap-2 px-4 py-3 text-left text-sm focus-visible:ring-2 focus-visible:ring-inset sm:pl-10">
                        <Folder
                          aria-hidden
                          className="text-primary size-4 shrink-0"
                        />
                        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1">
                          <span className="font-medium wrap-anywhere">
                            {group.title}
                          </span>
                          <span className="text-muted-foreground flex flex-wrap gap-x-3 text-xs tabular-nums">
                            {group.topicKeys.length > 0 ? (
                              <span>
                                {
                                  group.topicKeys.filter((key) =>
                                    taught.has(key),
                                  ).length
                                }
                                /{group.topicKeys.length} topics taught
                              </span>
                            ) : (
                              <span>
                                {
                                  group.resources.filter(
                                    (resource) => resource.taughtWithoutTopics,
                                  ).length
                                }
                                /{group.resources.length} taught
                              </span>
                            )}
                            {study && group.topicKeys.length > 0 && (
                              <span className="text-primary">
                                You ·{" "}
                                {
                                  topicStudySummary(group.topicKeys, study)
                                    .learned
                                }
                                /{group.topicKeys.length} topics learned
                              </span>
                            )}
                          </span>
                        </span>
                        <span className="text-muted-foreground text-xs tabular-nums">
                          {group.resources.length}{" "}
                          {group.resources.length === 1 ? "slide" : "slides"}
                        </span>
                        <ChevronDown
                          aria-hidden
                          className="text-muted-foreground size-4 shrink-0 transition-transform group-data-[state=open]/chapter:rotate-180"
                        />
                      </CollapsibleTrigger>
                    </h5>
                    <CollapsibleContent className="sm:pl-12">
                      {group.resources.length ? (
                        <ul className="divide-y">
                          {group.resources.map(renderSlide)}
                        </ul>
                      ) : (
                        <p className="text-muted-foreground px-4 py-4 text-sm">
                          No resources for this chapter yet.
                        </p>
                      )}
                    </CollapsibleContent>
                  </Collapsible>
                ))}
              </CollapsibleContent>
            </Collapsible>
          );
        })}
      </div>
      {editor && editing && (
        <SlideEditor
          assignments={assignments}
          editor={editor}
          teachers={teachers}
          topics={topics}
          slide={editing === "new" ? undefined : editing}
          close={() => setEditing(null)}
        />
      )}
    </ResourceSection>
  );
}

function SlideEditor({
  assignments,
  editor,
  teachers,
  topics,
  slide,
  close,
}: Resources & {
  assignments: Assignment[];
  editor: EditorInfo;
  slide?: LectureSlideView;
  close: () => void;
}) {
  const action = useScheduleAction();
  const [teacherId, setTeacherId] = useState(
    slide?.teacherAssignmentId ?? teachers[0]?.id ?? "",
  );
  const owners = new Map(
    assignments.map((row) => [row.topicKey, row.teacherId]),
  );
  const eligible = topics.flatMap((chapter) => {
    const available = chapter.topics.filter(
      (topic) => !owners.get(topic.key) || owners.get(topic.key) === teacherId,
    );
    return available.length ? [{ ...chapter, topics: available }] : [];
  });
  const [selected, setSelected] = useState(() => {
    const valid = new Set(
      topics.flatMap((chapter) => chapter.topics.map((topic) => topic.key)),
    );
    return slide?.topicKeys.filter((key) => valid.has(key)) ?? [];
  });

  function save(form: FormData) {
    const driveUrl = String(form.get("driveUrl")).trim();
    if (!parseDriveLink(driveUrl)) {
      action.setError({ message: "Enter a valid Google Drive file link." });
      return;
    }
    void action.run(
      () =>
        saveLectureSlideAction({
          ...editor,
          id: slide?.id,
          title: String(form.get("title")).trim(),
          driveUrl,
          teacherAssignmentId: String(form.get("teacher")),
          topicKeys: selected,
        }),
      close,
    );
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !action.pending) close();
      }}
    >
      <DialogContent className="max-h-[88dvh] gap-4 overflow-y-auto sm:max-w-xl">
        <DialogHeader className="pr-8">
          <DialogTitle>
            {slide ? "Edit lecture slide" : "Add lecture slide"}
          </DialogTitle>
          <DialogDescription>
            Use a Google Drive file link that students can open.
          </DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            save(new FormData(event.currentTarget));
          }}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="slide-title">Title</Label>
              <Input
                id="slide-title"
                name="title"
                required
                maxLength={160}
                defaultValue={slide?.title}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="slide-teacher">Teacher</Label>
              <select
                name="teacher"
                id="slide-teacher"
                required
                className="bg-card min-w-0 rounded-lg border p-2 text-sm"
                value={teacherId}
                onChange={(event) => {
                  const next = event.target.value;
                  setTeacherId(next);
                  setSelected((current) =>
                    current.filter(
                      (key) => !owners.get(key) || owners.get(key) === next,
                    ),
                  );
                }}
              >
                {teachers.map((teacher) => (
                  <option key={teacher.id} value={teacher.id}>
                    {teacher.teacherName}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="slide-drive">Google Drive link</Label>
            <Input
              id="slide-drive"
              name="driveUrl"
              required
              defaultValue={slide?.driveUrl}
              placeholder="https://drive.google.com/file/d/…/view"
            />
          </div>
          <p className="text-muted-foreground text-xs">
            Only this teacher’s topics and unassigned topics are shown. Saving
            assigns selected topics to this teacher.
          </p>
          <SyllabusTopicsPicker
            key={teacherId}
            chapters={eligible}
            value={selected}
            onChange={setSelected}
          />
          <ActionError error={action.error} />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={close}
              disabled={action.pending}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={action.pending}>
              {action.pending ? "Saving…" : "Save slide"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
