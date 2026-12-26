"use client";

import { ResourceSection, ResourceRow } from "./resource-section";
import { useEffect, useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import Choice from "@/components/shared/choice";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAskFirst } from "@/components/shared/use-ask-first";
import { driveLinkIssue } from "@/lib/schedule/drive";
import {
  deleteLectureSlideAction,
  saveLectureSlideAction,
  swapSlidesAction,
} from "@/lib/schedule/actions";
import {
  topicStudySummary,
  type TopicStudy,
  type Chapter,
} from "@/lib/schedule/topics";
import { listed } from "@/lib/schedule/names";
import type { LectureSlideView, TeacherView } from "@/lib/schedule/types";
import ActionError from "./action-error";
import SyllabusTopicsPicker from "./syllabus-topics-picker";
import TeacherAvatar from "./teacher-avatar";
import { teacherOptions } from "./teacher-names";
import SlideProgress from "./slide-progress";
import TheirVersion from "./their-version";
import { useScheduleAction } from "./use-schedule-action";

type EditorInfo = {
  semesterId: string;
  seriesCode: string;
  courseId: string;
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
        className="flex min-w-0 flex-wrap gap-x-1"
      >
        {(expanded ? slide.topicKeys : slide.topicKeys.slice(0, 2)).map(
          (key) => (
            <li
              key={key}
              className="text-muted-foreground max-w-full text-sm wrap-anywhere not-last:after:content-[',_']"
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
          className="text-action h-auto min-h-6 px-1.5"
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
    if (!resources.length) return [];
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
  empty = "No slides yet.",
  show,
}: Resources & {
  slides: LectureSlideView[];
  canStudy?: boolean;
  study?: TopicStudy;
  assignments?: Assignment[];
  editor?: EditorInfo;
  /** What to say while the course has no slides. */
  empty?: string;
  /** The slide a link leads to. */
  show?: string;
}) {
  const action = useScheduleAction();
  const [editing, setEditing] = useState<LectureSlideView | "new" | null>(null);
  // The chapter of this slide starts open.
  const [shown, setShown] = useState(show);
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  useEffect(() => {
    if (show)
      document
        .getElementById("slide-" + show)
        ?.scrollIntoView({ block: "center" });
  }, [show]);

  /** Opens the chapter of a slide that was just saved. */
  function reveal(id?: string) {
    setEditing(null);
    if (!id) return;
    setShown(id);
    setToggled((all) =>
      Object.fromEntries(Object.entries(all).filter(([, open]) => open)),
    );
  }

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
    if (!editor) return;
    void action.run(() =>
      deleteLectureSlideAction({
        id,
        semesterId: editor.semesterId,
        seriesCode: editor.seriesCode,
      }),
    );
  }

  /** Changes places with the slide above or below it in the chapter. */
  function move(slide: LectureSlideView, other?: LectureSlideView) {
    if (!editor || !other) return;
    return () =>
      void action.run(() =>
        swapSlidesAction({ ...editor, slides: [slide.id, other.id] }),
      );
  }

  function renderSlide(
    slide: LectureSlideView,
    index: number,
    chapter: LectureSlideView[],
  ) {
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
        id={"slide-" + slide.id}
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
                up: move(slide, chapter[index - 1]),
                down: move(slide, chapter[index + 1]),
                pending: action.pending,
              }
            : undefined
        }
      >
        <SlideProgress
          slide={{ ...slide, studyStatus }}
          labels={labels}
          taught={taught}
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
      {!slides.length && (
        <p className="text-muted-foreground text-sm">{empty}</p>
      )}
      <div className="flex flex-col gap-8">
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
          if (!groups.length) return null;
          const start = groups.find((group) =>
            group.resources.some((slide) => slide.id === shown),
          );
          return (
            <section key={teacher.id} className="min-w-0">
              <h3 className="flex items-center gap-3 pb-3">
                <TeacherAvatar
                  name={teacher.teacherName}
                  photo={teacher.photo}
                />
                <span className="min-w-0 flex-1 text-base font-semibold wrap-anywhere">
                  {teacher.teacherName}
                </span>
                <span className="text-muted-foreground shrink-0 text-sm font-normal tabular-nums">
                  {resources.length}{" "}
                  {resources.length === 1 ? "slide" : "slides"}
                </span>
              </h3>
              <div className="border-line divide-line divide-y border-y">
                {groups.map((group) => (
                  <Collapsible
                    key={group.key}
                    open={toggled[teacher.id + group.key] ?? group === start}
                    onOpenChange={(open) =>
                      setToggled((all) => ({
                        ...all,
                        [teacher.id + group.key]: open,
                      }))
                    }
                  >
                    <h4>
                      <CollapsibleTrigger className="group/chapter flex min-h-12 w-full items-center gap-3 py-3 text-left text-base">
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className="font-semibold wrap-anywhere group-hover/chapter:underline">
                            {group.title}
                          </span>
                          <span className="text-muted-foreground flex flex-wrap gap-x-3 text-sm font-normal tabular-nums">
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
                                You:{" "}
                                {
                                  topicStudySummary(group.topicKeys, study)
                                    .learned
                                }
                                /{group.topicKeys.length} topics learned
                              </span>
                            )}
                          </span>
                        </span>
                        <span className="text-muted-foreground shrink-0 text-sm font-normal tabular-nums">
                          {group.resources.length}{" "}
                          {group.resources.length === 1 ? "slide" : "slides"}
                        </span>
                        <ChevronDown
                          aria-hidden
                          className="text-muted-foreground size-4 shrink-0 transition-transform group-data-[state=open]/chapter:rotate-180"
                        />
                      </CollapsibleTrigger>
                    </h4>
                    <CollapsibleContent className="border-line mb-3 border-l-2 pl-4">
                      <ul className="divide-line divide-y">
                        {group.resources.map(renderSlide)}
                      </ul>
                    </CollapsibleContent>
                  </Collapsible>
                ))}
              </div>
            </section>
          );
        })}
      </div>
      {editor && editing && (
        <SlideEditor
          assignments={assignments}
          editor={editor}
          teachers={teachers}
          topics={topics}
          labels={labels}
          slide={editing === "new" ? undefined : editing}
          latest={
            editing === "new"
              ? undefined
              : (slides.find(({ id }) => id === editing.id) ?? editing)
          }
          close={reveal}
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
  labels,
  slide,
  latest,
  close,
}: Resources & {
  assignments: Assignment[];
  editor: EditorInfo;
  /** The text of every topic. */
  labels: Map<string, string>;
  slide?: LectureSlideView;
  /** The slide as the page has it now. Somebody else may have changed it. */
  latest?: LectureSlideView;
  close: (saved?: string) => void;
}) {
  const action = useScheduleAction();
  const ask = useAskFirst(true, () => close());
  const [teacherId, setTeacherId] = useState(
    slide?.teacherAssignmentId ?? teachers[0]?.id ?? "",
  );
  /** The version that the last save knew. */
  const [sent, setSent] = useState<number>();
  /** Whether the topics of another teacher come along. */
  const [take, setTake] = useState<boolean>();
  const owners = new Map(
    assignments.map((row) => [row.topicKey, row.teacherId]),
  );
  const eligible = topics.flatMap((chapter) => {
    const available = chapter.topics.filter(
      (topic) => !owners.get(topic.key) || owners.get(topic.key) === teacherId,
    );
    return available.length ? [{ ...chapter, topics: available }] : [];
  });
  const [selected, setSelected] = useState(
    () => slide?.topicKeys.filter((key) => labels.has(key)) ?? [],
  );
  const nameOf = (id?: string | null) =>
    teachers.find((teacher) => teacher.id === id)?.teacherName ??
    "another teacher";
  const textOf = (key: string) => labels.get(key)?.replace(/\.$/, "");
  /** What is chosen and belongs to somebody else. */
  const others = selected.filter(
    (key) => owners.get(key) && owners.get(key) !== teacherId,
  );
  const them = others.length === 1 ? "it" : "them";
  const theirs = latest?.version !== slide?.version ? latest : undefined;

  function save(form: FormData) {
    const driveUrl = String(form.get("driveUrl")).trim();
    const issue = driveLinkIssue(driveUrl);
    if (issue) {
      action.setError({ message: issue });
      return;
    }
    setSent(latest?.version);
    void action.run(
      () =>
        saveLectureSlideAction({
          ...editor,
          id: slide?.id,
          version: latest?.version,
          title: String(form.get("title")).trim(),
          driveUrl,
          teacherAssignmentId: String(form.get("teacher")),
          topicKeys: take
            ? selected
            : selected.filter((key) => !others.includes(key)),
          takeTopics: take && others.length > 0,
        }),
      (saved) => close(saved?.id),
    );
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!action.pending) ask.onOpenChange(open);
      }}
    >
      <DialogContent
        className="gap-4 overflow-y-auto sm:max-w-xl"
        onChange={ask.onChange}
      >
        {ask.question}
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
              <Choice
                name="teacher"
                id="slide-teacher"
                label="Teacher"
                className="w-full"
                value={teacherId}
                options={teacherOptions(teachers)}
                onChange={(next) => {
                  setTeacherId(next);
                  setTake(undefined);
                }}
              />
            </div>
          </div>
          {others.length > 0 && (
            <fieldset className="border-line grid gap-1 border-y py-3">
              <legend className="sr-only">
                Topics that belong to another teacher
              </legend>
              <p className="text-base wrap-anywhere">
                {others.length === 1
                  ? "This topic belongs to "
                  : `These ${others.length} topics belong to `}
                {listed([
                  ...new Set(others.map((key) => nameOf(owners.get(key)))),
                ])}
                : {others.map(textOf).join(", ")}
              </p>
              {(
                [
                  [true, `Give ${them} to ${nameOf(teacherId)} instead`],
                  [false, `Take ${them} off this slide`],
                ] as const
              ).map(([value, text]) => (
                <label
                  key={text}
                  className="flex min-h-11 cursor-pointer items-center gap-3 text-base"
                >
                  <input
                    type="radio"
                    name="take"
                    required
                    checked={take === value}
                    onChange={() => setTake(value)}
                    className="accent-action size-4 shrink-0"
                  />
                  {text}
                </label>
              ))}
            </fieldset>
          )}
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
          <p className="text-muted-foreground text-sm">
            Only this teacher’s topics and unassigned topics are shown. Saving
            assigns selected topics to this teacher.
          </p>
          <SyllabusTopicsPicker
            key={teacherId}
            chapters={eligible}
            value={selected}
            onChange={setSelected}
          />
          {theirs && (
            <TheirVersion
              kind="slide"
              title={theirs.title}
              url={theirs.driveUrl}
              details={[
                nameOf(theirs.teacherAssignmentId),
                ...theirs.topicKeys.map(textOf),
              ]}
            />
          )}
          {/* Their version says it better, once it is here. */}
          <ActionError
            error={
              action.error?.stale && latest?.version !== sent
                ? null
                : action.error
            }
          />
          <DialogFooter>
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={action.pending}
              >
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" size="sm" disabled={action.pending}>
              {action.pending ? "Saving…" : "Save slide"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
