"use client";

import { useState } from "react";
import { ExternalLink, FileText, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import type { Chapter, LectureSlideView } from "@/lib/schedule/types";
import { useScheduleAction } from "./use-schedule-action";

type EditorInfo = {
  semesterId: string;
  seriesCode: string;
  courseId: string;
  expectedVersion: number;
};

export default function LectureSlides({
  slides,
  teachers,
  topics,
  canEdit = false,
  editor,
}: {
  slides: LectureSlideView[];
  teachers: { id: string; teacherName: string }[];
  topics: Chapter[];
  canEdit?: boolean;
  editor?: EditorInfo;
}) {
  const action = useScheduleAction();
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [driveUrl, setDriveUrl] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [selectedTopicKeys, setSelectedTopicKeys] = useState<string[]>([]);
  const allTopicKeys = topics.flatMap((c) => c.topics.map((t) => t.key));
  const topicTextByKey = new Map<string, string>();
  for (const c of topics) {
    for (const t of c.topics) topicTextByKey.set(t.key, t.text);
  }

  function openAdd() {
    setEditingId(null);
    setTitle("");
    setDriveUrl("");
    setTeacherId(teachers[0]?.id ?? "");
    setSelectedTopicKeys([]);
    setFormOpen(true);
  }

  function openEdit(slide: LectureSlideView) {
    setEditingId(slide.id);
    setTitle(slide.title);
    setDriveUrl(slide.driveUrl);
    setTeacherId(
      teachers.find((t) => t.id === slide.teacherAssignmentId)?.id ?? "",
    );
    setSelectedTopicKeys(slide.topicKeys ?? []);
    setFormOpen(true);
  }

  function toggleTopic(key: string, checked: boolean) {
    setSelectedTopicKeys((current) =>
      checked
        ? [...new Set([...current, key])]
        : current.filter((item) => item !== key),
    );
  }

  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
  }

  async function saveSlide() {
    if (!editor || !teacherId) return;
    if (!title.trim()) {
      action.setError({ message: "Enter a slide title." });
      return;
    }
    if (!parseDriveLink(driveUrl)) {
      action.setError({ message: "Enter a valid Google Drive link." });
      return;
    }
    const ok = await action.run(() =>
      saveLectureSlideAction({
        id: editingId ?? undefined,
        semesterId: editor.semesterId,
        seriesCode: editor.seriesCode,
        courseId: editor.courseId,
        teacherAssignmentId: teacherId,
        title: title.trim(),
        driveUrl: driveUrl.trim(),
        topicKeys: selectedTopicKeys,
        expectedVersion: editor.expectedVersion,
      }),
    );
    if (ok) closeForm();
  }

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

  function renderTopicChips(keys: string[]) {
    return keys.map((key) => (
      <span
        key={key}
        className="bg-secondary text-secondary-foreground rounded-md px-1.5 py-0.5 text-xs font-medium"
      >
        {topicTextByKey.get(key) ?? key}
      </span>
    ));
  }

  const groups = new Map<string, LectureSlideView[]>();
  for (const slide of slides) {
    const group = groups.get(slide.teacherAssignmentId) ?? [];
    group.push(slide);
    groups.set(slide.teacherAssignmentId, group);
  }

  return (
    <div className="space-y-4">
      {slides.length === 0 ? (
        <p className="text-muted-foreground text-sm">No lecture slides yet.</p>
      ) : (
        [...groups.entries()].map(([teacherId, group]) => {
          const teacher = teachers.find((t) => t.id === teacherId);
          return (
            <section key={teacherId} className="space-y-2">
              <h4 className="text-sm font-semibold">
                {teacher ? teacher.teacherName : "Teacher"}
              </h4>
              <ul className="space-y-2">
                {group.map((slide) => {
                  const preview = drivePreviewUrl(slide.driveUrl);
                  const download = driveDownloadUrl(slide.driveUrl);
                  return (
                    <li
                      key={slide.id}
                      className="bg-card rounded-xl border p-3 text-sm"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <FileText
                          className="text-primary size-4 shrink-0"
                          aria-hidden
                        />
                        <span className="min-w-0 flex-1 font-semibold">
                          {slide.title}
                        </span>
                        {renderTopicChips(slide.topicKeys ?? [])}
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {preview ? (
                          <a
                            className="text-primary inline-flex items-center gap-1 text-sm underline underline-offset-4"
                            href={preview}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <ExternalLink className="size-3.5" aria-hidden />{" "}
                            Preview
                          </a>
                        ) : null}
                        {download ? (
                          <a
                            className="text-primary inline-flex items-center gap-1 text-sm underline underline-offset-4"
                            href={download}
                          >
                            Download
                          </a>
                        ) : null}
                        {canEdit && (
                          <span className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEdit(slide)}
                            >
                              <Pencil className="size-3.5" aria-hidden /> Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive"
                              onClick={() => removeSlide(slide.id)}
                            >
                              <Trash2 className="size-3.5" aria-hidden /> Delete
                            </Button>
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })
      )}
      {canEdit && (
        <div className="flex gap-2">
          {!formOpen && (
            <Button size="sm" variant="outline" onClick={openAdd}>
              <Plus className="size-3.5" aria-hidden /> Add slide
            </Button>
          )}
        </div>
      )}
      {formOpen && canEdit && editor ? (
        <form
          className="space-y-4 rounded-xl border p-4"
          onSubmit={(event) => {
            event.preventDefault();
            void saveSlide();
          }}
        >
          <h4 className="text-sm font-semibold">
            {editingId ? "Edit lecture slide" : "Add lecture slide"}
          </h4>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="slide-title">Title</Label>
              <Input
                id="slide-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="slide-drive">Google Drive link</Label>
              <Input
                id="slide-drive"
                value={driveUrl}
                onChange={(event) => setDriveUrl(event.target.value)}
                placeholder="https://drive.google.com/file/d/…/view"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="slide-teacher">Teacher</Label>
              <select
                id="slide-teacher"
                className="bg-card w-full rounded-md border p-2"
                value={teacherId}
                onChange={(event) => setTeacherId(event.target.value)}
              >
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.teacherName}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Syllabus topics</Label>
              <div className="flex max-h-40 flex-wrap gap-1 overflow-y-auto rounded-md border p-2">
                {allTopicKeys.map((key) => (
                  <label
                    key={key}
                    className="bg-muted inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs"
                  >
                    <input
                      type="checkbox"
                      checked={selectedTopicKeys.includes(key)}
                      onChange={(event) =>
                        toggleTopic(key, event.target.checked)
                      }
                    />
                    {topicTextByKey.get(key) ?? key}
                  </label>
                ))}
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={action.pending}>
              {action.pending ? "Saving…" : "Save slide"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={closeForm}
              disabled={action.pending}
            >
              Cancel
            </Button>
          </div>
          <p className="text-muted-foreground text-xs">
            Topics are chosen from the course syllabus. Slide links must be
            Google Drive files or documents.
          </p>
        </form>
      ) : null}
      <ActionErrorInline error={action.error} />
    </div>
  );
}

function ActionErrorInline({
  error,
}: {
  error: { message: string; stale?: boolean } | null;
}) {
  if (!error) return null;
  return <p className="text-destructive text-sm">{error.message}</p>;
}
