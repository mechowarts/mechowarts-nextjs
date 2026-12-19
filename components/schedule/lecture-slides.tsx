"use client";

import { useState } from "react";
import {
  ChevronDown,
  Folder,
  Download,
  ExternalLink,
  FileText,
  Pencil,
  Plus,
  Presentation,
  Trash2,
} from "lucide-react";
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
import {
  parseDriveLink,
  drivePreviewUrl,
  driveDownloadUrl,
} from "@/lib/schedule/drive";
import {
  deleteLectureSlideAction,
  saveLectureSlideAction,
} from "@/lib/schedule/actions";
import type { Chapter } from "@/lib/schedule/topics";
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

type Assignment = { topicKey: string; teacherId: string | null };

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
    return [{ key: chapter.topics[0].key, title: chapter.title, resources }];
  });
  const other = slides.filter((slide) => !placed.has(slide.id));
  if (other.length)
    groups.push({ key: "other", title: "Other resources", resources: other });
  return groups;
}

export default function LectureSlides({
  canStudy = false,
  slides,
  assignments = [],
  teachers,
  topics,
  editor,
}: Resources & {
  slides: LectureSlideView[];
  canStudy?: boolean;
  assignments?: Assignment[];
  editor?: EditorInfo;
}) {
  const action = useScheduleAction();
  const [editing, setEditing] = useState<LectureSlideView | "new" | null>(null);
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
    const preview = drivePreviewUrl(slide.driveUrl);
    const download = driveDownloadUrl(slide.driveUrl);
    return (
      <li
        key={slide.id}
        className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3"
      >
        <div className="flex min-w-0 flex-[1_1_14rem] items-start gap-3">
          <span className="bg-primary/10 text-primary grid size-9 shrink-0 place-items-center rounded-lg">
            <FileText aria-hidden className="size-4" />
          </span>
          <div className="min-w-0 self-center">
            <p className="text-sm font-medium wrap-anywhere">{slide.title}</p>
            {!!slide.topicKeys.length && (
              <ul
                aria-label={"Topics for " + slide.title}
                className="mt-1.5 flex flex-wrap gap-1"
              >
                {slide.topicKeys.map((key) => (
                  <li
                    key={key}
                    className="bg-secondary text-secondary-foreground max-w-full rounded-md px-2 py-0.5 text-xs wrap-anywhere"
                  >
                    {labels.get(key) ?? "Topic removed from syllabus"}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div className="ml-auto flex items-center gap-1">
          {preview && (
            <Button size="xs" variant="secondary" asChild>
              <a
                href={preview}
                target="_blank"
                rel="noreferrer"
                aria-label={"Preview " + slide.title}
              >
                <ExternalLink aria-hidden /> Preview
              </a>
            </Button>
          )}
          {download && (
            <Button variant="ghost" size="icon-sm" asChild>
              <a
                href={download}
                title="Download"
                aria-label={"Download " + slide.title}
              >
                <Download />
              </a>
            </Button>
          )}
          {editor && (
            <>
              <Button
                variant="ghost"
                size="icon-sm"
                title="Edit slide"
                aria-label={"Edit " + slide.title}
                onClick={() => setEditing(slide)}
              >
                <Pencil />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                title="Delete slide"
                aria-label={"Delete " + slide.title}
                className="hover:text-destructive"
                disabled={action.pending}
                onClick={() => removeSlide(slide.id)}
              >
                <Trash2 />
              </Button>
            </>
          )}
        </div>
        <SlideProgress
          slide={slide}
          labels={labels}
          editor={editor}
          canStudy={canStudy}
        />
      </li>
    );
  }

  return (
    <section className="space-y-4" aria-label="Lecture slides">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <Presentation className="text-primary size-5" aria-hidden />
          Lecture slides
          <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-xs tabular-nums">
            {slides.length}
          </span>
        </h3>
        {editor && teachers.length > 0 && (
          <Button size="sm" variant="outline" onClick={() => setEditing("new")}>
            <Plus aria-hidden /> Add slide
          </Button>
        )}
      </div>
      <ActionError error={action.error} />
      {slides.some((slide) => slide.studyStatus) && (
        <p className="text-muted-foreground text-xs">
          My progress ·{" "}
          {slides.filter((slide) => slide.studyStatus === "Done").length} of{" "}
          {slides.length} slides done ·{" "}
          {slides.filter((slide) => slide.studyStatus === "In progress").length}{" "}
          in progress
        </p>
      )}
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
                        <span className="min-w-0 flex-1 font-medium wrap-anywhere">
                          {group.title}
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
          editor={editor}
          teachers={teachers}
          topics={topics}
          slide={editing === "new" ? undefined : editing}
          close={() => setEditing(null)}
        />
      )}
    </section>
  );
}

function SlideEditor({
  editor,
  teachers,
  topics,
  slide,
  close,
}: Resources & {
  editor: EditorInfo;
  slide?: LectureSlideView;
  close: () => void;
}) {
  const action = useScheduleAction();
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
                defaultValue={slide?.teacherAssignmentId ?? teachers[0]?.id}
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
          <SyllabusTopicsPicker
            chapters={topics}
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
