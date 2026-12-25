"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Settings2 } from "lucide-react";
import { useState, type ReactNode } from "react";

import type { DirectoryEntry } from "@/components/admin/teacher-directory";
import { CourseFields, readCourseFields } from "./course-fields";
import ConfirmAction from "@/components/shared/confirm-action";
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

import { cn } from "@/lib/utils";
import ActionError from "./action-error";
import TeacherAvatar from "./teacher-avatar";
import TeacherNames from "./teacher-names";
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
  children,
}: {
  directory: DirectoryEntry[];
  data: SemesterData;
  seriesCode: string;
  /** More buttons beside the semester's own. */
  children?: ReactNode;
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
  const waiting = data.courses.filter((c) => !c.teachers.length).length;
  return (
    <div className="flex flex-col gap-10">
      <datalist id="teachers">
        {directory.map((t) => (
          <option key={t.name} value={t.name}>
            {t.fullName ?? t.name}
          </option>
        ))}
      </datalist>
      <div data-guide="semester" className="flex flex-col gap-3">
        <dl className="border-line grid grid-cols-2 gap-x-6 gap-y-4 border-y py-5 text-base lg:grid-cols-4">
          {(
            [
              [
                "Status",
                semesterStateLabel(semester.state) +
                  (archived ? ", read only" : ""),
              ],
              ["Session", semester.academicSession],
              ["First class", formatDateLabel(semester.firstTeachingDate)],
              ["Teaching", semester.targetTeachingWeeks + " weeks"],
            ] as const
          ).map(([label, value]) => (
            <div key={label}>
              <dt className="text-muted-foreground text-sm">{label}</dt>
              <dd className="text-section tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap items-center gap-2">
          {saved && (
            <span role="status" className="text-primary text-sm">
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
                <Button variant="outline">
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
                      <SelectTrigger id="setup-weeks" className="w-full">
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
            <ConfirmAction
              title="Make this the current semester?"
              description="Students see it from now on. The semester that is current today moves to the archive."
              confirm="Activate"
              onConfirm={() => void activate()}
            >
              <Button type="button" disabled={action.pending}>
                Activate semester
              </Button>
            </ConfirmAction>
          ) : null}
          {children}
        </div>
        {!details && <ActionError error={action.error} />}
      </div>
      <section data-guide="semester-courses" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-section">Courses and teachers</h2>
            <p className="text-muted-foreground text-base">
              {waiting
                ? waiting +
                  (waiting === 1 ? " course has" : " courses have") +
                  " no teacher yet."
                : data.courses.length + " courses, all with a teacher."}
            </p>
          </div>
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
                <Button variant="outline">
                  <Plus aria-hidden />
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
                      <SelectTrigger id="new-course-type" className="w-full">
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
        {(["theory", "lab"] as const).map((type) => {
          const courses = data.courses.filter((c) => c.type === type);
          return (
            !!courses.length && (
              <div key={type} className="mt-2">
                <h3 className="mb-3 text-base font-semibold">
                  {type === "lab" ? "Sessionals" : "Theories"}
                </h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {courses.map((course) => (
                    <CourseCard
                      key={course.id}
                      course={course}
                      semester={semester}
                      directory={directory}
                    />
                  ))}
                </div>
              </div>
            )
          );
        })}
        {added && (
          <p role="status" className="text-primary text-sm">
            Course added.
          </p>
        )}
      </section>
    </div>
  );
}

function CourseCard({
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
          className={cn(
            "group hover:border-action flex w-full flex-col justify-between gap-4 rounded-xl border p-4 text-left text-base",
            course.teachers.length
              ? "border-line"
              : "border-dash border-dashed",
          )}
        >
          <span>
            <span className="text-muted-foreground block text-sm">
              {[
                course.code,
                course.credits && Number(course.credits) + " credits",
              ]
                .filter(Boolean)
                .join(" · ")}
            </span>
            <span className="mt-0.5 block font-semibold group-hover:underline group-hover:underline-offset-4">
              {course.title}
            </span>
          </span>
          <TeacherNames
            teachers={course.teachers}
            className="text-muted-foreground text-sm"
          />
        </button>
      </DialogTrigger>
      <DialogContent className="overflow-y-auto sm:max-w-2xl">
        <DialogHeader className="pr-8">
          <DialogTitle>{course.code}</DialogTitle>
          <DialogDescription>{course.title}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4 text-sm">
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
                  <ConfirmAction
                    title={"Delete " + course.code + "?"}
                    description="Its classes, tests and semester exam are deleted with it."
                    confirm="Delete course"
                    onConfirm={() =>
                      void action.run(() => deleteCourseAction(ids))
                    }
                  >
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive"
                      disabled={action.pending}
                    >
                      Delete course
                    </Button>
                  </ConfirmAction>
                </div>
              )}
            </>
          )}
          <h3 className="text-section">Teachers</h3>
          {course.teachers.map((t) => (
            <div key={t.id} className="flex flex-wrap items-center gap-2">
              <TeacherAvatar name={t.teacherName} photo={t.photo} />
              <span className="min-w-28 flex-1 text-base">
                {directory.find((d) => d.name === t.teacherName)?.fullName ??
                  t.teacherName}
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
