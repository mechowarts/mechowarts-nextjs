"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ChevronRight, Plus, Settings2 } from "lucide-react";
import { useState } from "react";

import type { DirectoryEntry } from "@/components/admin/teacher-directory";
import { CourseFields, readCourseFields } from "./course-fields";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  activateSemesterAction,
  addCourseAction,
  addTeacherAction,
  deleteCourseAction,
  deleteTeacherAction,
  updateCourseAction,
  updateSemesterAction,
  updateTeacherAction,
} from "@/lib/schedule/actions";
import { formatDateLabel } from "@/lib/schedule/dates";
import type { CourseType, SemesterData } from "@/lib/schedule/types";

import ActionError from "./action-error";
import { useScheduleAction } from "./use-schedule-action";

function semesterStateLabel(state: string) {
  if (state === "active") return "Active";
  if (state === "draft") return "Draft";
  return "Archived";
}

export default function SemesterSetup({
  directory,
  data,
  seriesCode,
}: {
  directory: DirectoryEntry[];
  data: SemesterData;
  seriesCode: string;
}) {
  const semester = data.semester;
  const archived = semester.state === "archived";

  const [level, setLevel] = useState(semester.level);
  const [session, setSession] = useState(semester.academicSession);
  const [firstDate, setFirstDate] = useState(semester.firstTeachingDate);
  const [targetWeeks, setTargetWeeks] = useState(
    String(semester.targetTeachingWeeks),
  );

  const [newCourseCode, setNewCourseCode] = useState("");
  const [newCourseTitle, setNewCourseTitle] = useState("");
  const [newCourseType, setNewCourseType] = useState<CourseType>("theory");

  const [details, setDetails] = useState(false);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [saved, setSaved] = useState(false);
  const action = useScheduleAction();
  const courseAction = useScheduleAction();

  const saveSemester = async () => {
    setSaved(false);
    const ok = await action.run(() =>
      updateSemesterAction({
        semesterId: semester.id,
        seriesCode,
        level,
        academicSession: session,
        firstTeachingDate: firstDate,
        targetTeachingWeeks: Number(targetWeeks),
        expectedVersion: semester.version,
      }),
    );
    if (ok) {
      setSaved(true);
      setDetails(false);
    }
  };

  const activate = async () => {
    if (
      !window.confirm(
        "Activate this semester and archive any active semester for this series?",
      )
    )
      return;
    await action.run(() =>
      activateSemesterAction({
        semesterId: semester.id,
        seriesCode,
        expectedVersion: semester.version,
      }),
    );
  };

  const addCourse = async () => {
    setAdded(false);
    const ok = await courseAction.run(
      () =>
        addCourseAction({
          semesterId: semester.id,
          seriesCode,
          code: newCourseCode,
          title: newCourseTitle,
          type: newCourseType,
          expectedVersion: semester.version,
        }),
      () => {
        setNewCourseCode("");
        setNewCourseTitle("");
        setNewCourseType("theory");
      },
    );
    if (ok) {
      setAdded(true);
      setAdding(false);
    }
  };
  return (
    <div className="flex flex-col gap-5">
      <datalist id="teachers">
        {directory.map((t) => (
          <option key={t.name} value={t.name}>
            {t.fullName ?? t.name}
          </option>
        ))}
      </datalist>
      <div className="bg-card flex flex-col gap-4 rounded-xl border p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="bg-secondary text-secondary-foreground px-2 py-1">
            {semester.level} · {semester.academicSession}
          </Badge>
          <Badge
            className={
              semester.state === "active"
                ? "bg-accent text-accent-foreground px-2 py-1"
                : "bg-muted text-foreground px-2 py-1"
            }
          >
            {semesterStateLabel(semester.state)}
          </Badge>
          {archived ? (
            <span className="text-muted-foreground text-sm">
              Archived semesters are read only.
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <p className="text-muted-foreground flex-1 text-sm">
            {semester.targetTeachingWeeks} weeks from{" "}
            {formatDateLabel(semester.firstTeachingDate)}
          </p>
          {saved && (
            <span role="status" className="text-primary text-xs">
              Saved
            </span>
          )}
          {!archived && (
            <Dialog
              open={details}
              onOpenChange={(open) => {
                if (action.pending) return;
                if (open) {
                  setLevel(semester.level);
                  setSession(semester.academicSession);
                  setFirstDate(semester.firstTeachingDate);
                  setTargetWeeks(String(semester.targetTeachingWeeks));
                  action.setError(null);
                }
                setDetails(open);
              }}
            >
              <DialogTrigger asChild>
                <Button size="sm" variant="outline">
                  <Settings2 />
                  Edit semester
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle>Semester details</DialogTitle>
                  <DialogDescription>
                    {seriesCode} Series · {semester.academicSession}
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="setup-level">Level</Label>
                    <Input
                      id="setup-level"
                      value={level}
                      onChange={(event) => setLevel(event.target.value)}
                      placeholder="1-1"
                      disabled={archived}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="setup-session">Academic session</Label>
                    <Input
                      id="setup-session"
                      value={session}
                      onChange={(event) => setSession(event.target.value)}
                      placeholder="2025-2026"
                      disabled={archived}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="setup-first-date">
                      First teaching date
                    </Label>
                    <Input
                      id="setup-first-date"
                      type="date"
                      value={firstDate}
                      onChange={(event) => setFirstDate(event.target.value)}
                      disabled={archived}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="setup-weeks">Target teaching weeks</Label>
                    <Select
                      value={targetWeeks}
                      onValueChange={setTargetWeeks}
                      disabled={archived}
                    >
                      <SelectTrigger
                        id="setup-weeks"
                        className="border-b-input w-full border-b px-2"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="13">13 weeks</SelectItem>
                          <SelectItem value="14">14 weeks</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <ActionError error={action.error} />
                <Button onClick={saveSemester} disabled={action.pending}>
                  {action.pending ? "Saving…" : "Save semester details"}
                </Button>
              </DialogContent>
            </Dialog>
          )}
          {semester.state === "draft" ? (
            <Button
              type="button"
              variant="outline"
              onClick={activate}
              disabled={action.pending}
            >
              Activate semester
            </Button>
          ) : null}
        </div>
        {!details && <ActionError error={action.error} />}
      </div>
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-semibold">
            Courses and teachers · {data.courses.length}
          </h2>
          {!archived && (
            <Dialog
              open={adding}
              onOpenChange={(open) => {
                if (courseAction.pending) return;
                courseAction.setError(null);
                setAdding(open);
              }}
            >
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus />
                  Add course
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add a course</DialogTitle>
                  <DialogDescription>
                    Only this semester will change.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-2">
                  <div className="space-y-1">
                    <Label htmlFor="new-course-code">Code</Label>
                    <Input
                      id="new-course-code"
                      value={newCourseCode}
                      onChange={(event) => setNewCourseCode(event.target.value)}
                      placeholder="ME 301"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="new-course-title">Title</Label>
                    <Input
                      id="new-course-title"
                      value={newCourseTitle}
                      onChange={(event) =>
                        setNewCourseTitle(event.target.value)
                      }
                      placeholder="Thermodynamics"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="new-course-type">Type</Label>
                    <Select
                      value={newCourseType}
                      onValueChange={(value) =>
                        setNewCourseType(value as CourseType)
                      }
                    >
                      <SelectTrigger
                        id="new-course-type"
                        className="border-b-input w-full border-b px-2"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="theory">Theory</SelectItem>
                          <SelectItem value="lab">Lab</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={addCourse}
                  disabled={courseAction.pending}
                >
                  Add course
                </Button>

                <ActionError error={courseAction.error} />
              </DialogContent>
            </Dialog>
          )}
        </div>
        <div className="bg-card divide-y rounded-xl border">
          {data.courses.map((course) => (
            <CourseRow
              key={course.id}
              course={course}
              semester={semester}
              directory={directory}
            />
          ))}
        </div>
        {added && (
          <p role="status" className="text-primary text-sm">
            Course added.
          </p>
        )}
      </section>
    </div>
  );
}

function CourseRow({
  course,
  semester,
  directory,
}: {
  course: SemesterData["courses"][number];
  semester: SemesterData["semester"];
  directory: DirectoryEntry[];
}) {
  const [editing, setEditing] = useState(false);
  const [replacing, setReplacing] = useState("");
  const [notice, setNotice] = useState("");
  const action = useScheduleAction();
  const archived = semester.state === "archived";
  const ids = {
    courseId: course.id,
    semesterId: semester.id,
    seriesCode: semester.seriesCode,
    expectedVersion: semester.version,
  };
  const summary = course.teachers.map((t) => t.teacherName).join(" · ");
  return (
    <Dialog
      onOpenChange={(open) => {
        if (!open) {
          setEditing(false);
          setReplacing("");
          setNotice("");
          action.setError(null);
        }
      }}
    >
      <DialogTrigger asChild>
        <button
          type="button"
          className="hover:bg-muted/50 flex w-full items-center justify-between gap-3 p-4 text-left text-sm"
        >
          <span>
            <span className="font-semibold">{course.code}</span> ·{" "}
            {course.title}
            <span className="text-muted-foreground mt-1 block">
              {course.type === "lab" ? "Sessional" : "Theory"}{" "}
              {course.credits && " · " + course.credits + " credits"}{" "}
              {course.contact && " · " + course.contact} ·{" "}
              {summary || "No teachers assigned"}
            </span>
          </span>
          <ChevronRight className="text-muted-foreground size-4 shrink-0" />
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[88dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader className="pr-8">
          <DialogTitle>{course.code}</DialogTitle>
          <DialogDescription>{course.title}</DialogDescription>
        </DialogHeader>
        <div className="mt-4 flex flex-col gap-4 text-sm">
          <ActionError error={action.error} />
          {notice && !action.error && <p role="status">{notice}</p>}
          {editing ? (
            <form
              className="flex flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                const form = new FormData(e.currentTarget);
                void action.run(
                  () =>
                    updateCourseAction({
                      ...ids,
                      ...readCourseFields(form),
                      code: String(form.get("code")),
                      type: form.get("type") as CourseType,
                    }),
                  () => {
                    setEditing(false);
                    setNotice("Course saved.");
                  },
                );
              }}
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor={course.id + "-code"}>Code</Label>
                  <Input
                    id={course.id + "-code"}
                    name="code"
                    defaultValue={course.code}
                    required
                    maxLength={24}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor={course.id + "-type"}>Type</Label>
                  <Select name="type" defaultValue={course.type}>
                    <SelectTrigger id={course.id + "-type"} className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="theory">Theory</SelectItem>
                        <SelectItem value="lab">Sessional</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <CourseFields course={course} />
              <div className="flex gap-2">
                <Button size="sm" disabled={action.pending}>
                  Save course
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditing(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <>
              <details>
                <summary className="text-primary cursor-pointer font-medium">
                  View syllabus
                </summary>
                <p className="max-w-prose leading-relaxed whitespace-pre-line">
                  {course.syllabus || "No syllabus yet."}
                </p>
              </details>
              {!archived && (
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setNotice("");
                      setEditing(true);
                    }}
                  >
                    Edit course & syllabus
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive"
                    disabled={action.pending}
                    onClick={() => {
                      if (
                        window.confirm(
                          "Delete " +
                            course.code +
                            " and its routine, tests and final exam?",
                        )
                      )
                        void action.run(() => deleteCourseAction(ids));
                    }}
                  >
                    Delete course
                  </Button>
                </div>
              )}
            </>
          )}
          <h3 className="font-semibold">Teachers</h3>
          {course.teachers.map((t) => (
            <div key={t.id} className="flex flex-wrap items-center gap-2">
              <span className="min-w-36 flex-1">
                {t.teacherName}{" "}
                {directory.find((d) => d.name === t.teacherName)?.fullName}
              </span>
              {!archived && (
                <>
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => setReplacing(t.id)}
                  >
                    Replace
                  </Button>
                  <Button
                    size="xs"
                    variant="ghost"
                    disabled={action.pending}
                    onClick={() =>
                      action.run(
                        () => deleteTeacherAction({ ...ids, teacherId: t.id }),
                        () => setReplacing(""),
                      )
                    }
                  >
                    Remove
                  </Button>
                </>
              )}
            </div>
          ))}
          {!archived && (
            <form
              key={replacing}
              className="flex flex-col gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const input = String(new FormData(form).get("teacher")).trim();
                const teacherName =
                  directory.find(
                    (t) =>
                      t.name.toLowerCase() === input.toLowerCase() ||
                      t.fullName?.toLowerCase() === input.toLowerCase(),
                  )?.name ?? input;
                const success = () => {
                  form.reset();
                  setReplacing("");
                  setNotice("Teacher assignment saved.");
                };
                if (replacing)
                  void action.run(
                    () =>
                      updateTeacherAction({
                        ...ids,
                        teacherId: replacing,
                        teacherName,
                      }),
                    success,
                  );
                else
                  void action.run(
                    () => addTeacherAction({ ...ids, teacherName }),
                    success,
                  );
              }}
            >
              <Label htmlFor={course.id + "-teacher"}>
                {replacing
                  ? "Replace " +
                    course.teachers.find((t) => t.id === replacing)
                      ?.teacherName +
                    " on this course, including classes and tests"
                  : "Assign a teacher"}
              </Label>
              <div className="flex flex-wrap gap-2">
                <Input
                  id={course.id + "-teacher"}
                  name="teacher"
                  list="teachers"
                  required
                  maxLength={160}
                  className="max-w-sm"
                  placeholder="Search the directory or type a new name"
                />
                <Button size="sm" variant="secondary" disabled={action.pending}>
                  {replacing ? "Replace teacher" : "Assign"}
                </Button>
                {replacing && (
                  <Button
                    size="sm"
                    variant="ghost"
                    type="button"
                    onClick={() => setReplacing("")}
                  >
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
