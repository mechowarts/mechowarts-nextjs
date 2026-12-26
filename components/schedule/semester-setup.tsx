"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Circle, CircleCheck, Settings2 } from "lucide-react";
import { useState, type ReactNode } from "react";

import type { DirectoryEntry } from "@/components/admin/teacher-directory";
import AddCourse, { type CatalogCourse } from "./add-course";
import AssignTeacher from "./assign-teacher";
import { CourseFields, readCourseFields, typeNames } from "./course-fields";
import { stateLabels } from "./schedule-pickers";
import SemesterState from "./semester-state";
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
  addTeacherAction,
  deleteCourseAction,
  deleteTeacherAction,
  updateCourseAction,
  updateSemesterAction,
  updateTeacherAction,
} from "@/lib/schedule/actions";
import { formatDateLabel } from "@/lib/schedule/dates";
import { counted } from "@/lib/schedule/names";
import { firstDayRange, semesterSteps } from "@/lib/schedule/semester-rules";
import { timetableGaps } from "@/lib/schedule/timetable";
import type { CourseType, SemesterData } from "@/lib/schedule/types";

import { cn } from "@/lib/utils";
import ActionError from "./action-error";
import TeacherAvatar from "./teacher-avatar";
import TeacherNames from "./teacher-names";
import { useScheduleAction } from "./use-schedule-action";

export default function SemesterSetup({
  directory,
  catalog,
  data,
  current,
  today,
  seriesCode,
  children,
}: {
  directory: DirectoryEntry[];
  catalog: CatalogCourse[];
  data: SemesterData;
  /** The semester the series is in, when that is another one. */
  current: SemesterData | null;
  today: string;
  seriesCode: string;
  /** More buttons beside the semester's own. */
  children?: ReactNode;
}) {
  const semester = data.semester;
  const archived = semester.state === "archived";

  const [session, setSession] = useState(semester.academicSession);
  const [firstDate, setFirstDate] = useState(semester.firstTeachingDate);
  const [targetWeeks, setTargetWeeks] = useState(
    String(semester.targetTeachingWeeks),
  );

  const [details, setDetails] = useState(false);
  const [added, setAdded] = useState("");
  const [saved, setSaved] = useState(false);
  const action = useScheduleAction(
    JSON.stringify([session, firstDate, targetWeeks, semester.version]),
  );
  const days = firstDayRange(today, current?.semester.firstTeachingDate);

  const saveSemester = async () => {
    setSaved(false);
    const ok = await action.run(() =>
      updateSemesterAction({
        semesterId: semester.id,
        seriesCode,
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

  const waiting = data.courses.filter((c) => !c.teachers.length).length;
  const draft = semester.state === "draft";
  const missing =
    !!data.weeklyMeetings.length && timetableGaps(data).join(", ");
  const steps = draft
    ? [
        ...semesterSteps(data),
        {
          key: "activate",
          name: "Activate the semester",
          done: false,
          gap: "Students see nothing of a draft.",
        },
      ]
    : archived
      ? []
      : semesterSteps(data).filter(({ done }) => !done);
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
                stateLabels[semester.state] + (archived ? ", read only" : ""),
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
                action.setError(null);
                if (open) {
                  setSession(semester.academicSession);
                  setFirstDate(semester.firstTeachingDate);
                  setTargetWeeks(String(semester.targetTeachingWeeks));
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
                    {seriesCode} Series, semester {semester.level}. The level
                    can’t change
                    {semester.state === "draft"
                      ? ", so delete this draft if it is wrong."
                      : "."}
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="setup-session">Academic session</Label>
                    <Input
                      id="setup-session"
                      value={session}
                      onChange={(event) => setSession(event.target.value)}
                      placeholder="2025-2026"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="setup-first-date">
                      First teaching date
                    </Label>
                    <Input
                      id="setup-first-date"
                      type="date"
                      {...days}
                      value={firstDate}
                      onChange={(event) => setFirstDate(event.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="setup-weeks">Target teaching weeks</Label>
                    <Select value={targetWeeks} onValueChange={setTargetWeeks}>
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
          {children}
          <SemesterState
            data={data}
            current={current}
            today={today}
            action={action}
          />
        </div>
        {!details && <ActionError error={action.error} />}
      </div>
      {!!steps.length && (
        <section className="flex flex-col gap-3">
          <h2 className="text-section">
            {draft ? "Before students can use it" : "Still to do"}
          </h2>
          <ol className="flex flex-col gap-2 text-base">
            {steps.map(({ key, name, done, gap }) => (
              <li key={key} className="flex gap-2.5">
                {done ? (
                  <CircleCheck
                    aria-label="Done"
                    className="text-action mt-0.5 size-5 shrink-0"
                  />
                ) : (
                  <Circle
                    aria-label="Still to do"
                    className="text-muted-foreground mt-0.5 size-5 shrink-0"
                  />
                )}
                <span className={done ? "text-muted-foreground" : undefined}>
                  {name}
                  {gap && key !== "publish" && (
                    <span className="text-muted-foreground block text-sm">
                      {gap}
                      {key === "timetable" && missing && ` ${missing}.`}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}
      <section data-guide="semester-courses" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-section">Courses and teachers</h2>
            <p className="text-muted-foreground text-base">
              {waiting
                ? waiting +
                  (waiting === 1 ? " course has" : " courses have") +
                  " no teacher yet."
                : data.courses.length
                  ? counted(data.courses.length, "course") +
                    ", all with a teacher."
                  : "No courses yet."}
            </p>
          </div>
          {!archived && (
            <div className="flex flex-wrap items-center gap-3">
              {data.courses.some(({ code }) => code === added) && (
                <p role="status" className="text-primary text-sm">
                  {added} added.
                </p>
              )}
              <AddCourse data={data} catalog={catalog} onAdded={setAdded} />
            </div>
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
                      marked={[...data.classTests, ...data.finalExams].some(
                        (item) => item.marked && item.courseId === course.id,
                      )}
                      semester={semester}
                      directory={directory}
                    />
                  ))}
                </div>
              </div>
            )
          );
        })}
      </section>
    </div>
  );
}

function CourseCard({
  course,
  marked,
  semester,
  directory,
}: {
  course: SemesterData["courses"][number];
  /** Students saved marks in it, so it has to stay. */
  marked: boolean;
  semester: SemesterData["semester"];
  directory: DirectoryEntry[];
}) {
  const [editing, setEditing] = useState(false);
  const [replacing, setReplacing] = useState("");
  const [notice, setNotice] = useState("");
  const action = useScheduleAction(String(semester.version));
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
                course.credits && counted(Number(course.credits), "credit"),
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
              onChange={() => {
                if (action.error && !action.error.stale) action.setError(null);
              }}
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
                        <SelectItem value="theory">
                          {typeNames.theory}
                        </SelectItem>
                        <SelectItem value="lab">{typeNames.lab}</SelectItem>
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
                <div className="flex flex-wrap items-center gap-2">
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
                  {marked ? (
                    <p className="text-muted-foreground">
                      Students saved marks in this course, so it can’t be
                      deleted.
                    </p>
                  ) : (
                    <ConfirmAction
                      title={"Delete " + course.code + "?"}
                      description="Its classes, class tests, semester exam, slides and books are deleted with it. Students lose their learned topics and attendance in it."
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
                  )}
                </div>
              )}
            </>
          )}
          <h3 className="text-section">Teachers</h3>
          {course.teachers.map((t) => (
            <div key={t.id} className="flex flex-wrap items-center gap-2">
              <TeacherAvatar name={t.teacherName} photo={t.photo} />
              <span className="min-w-28 flex-1 text-base">{t.teacherName}</span>
              {!archived && (
                <>
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => setReplacing(t.id)}
                  >
                    Replace
                  </Button>
                  <ConfirmAction
                    title={`Remove ${t.teacherName} from ${course.code}?`}
                    description={
                      (t.slides?.length
                        ? `${counted(t.slides.length, "slide")} of this teacher ${t.slides.length === 1 ? "is" : "are"} deleted too. `
                        : "") +
                      (t.topicKeys?.length
                        ? `${counted(t.topicKeys.length, "topic")} ${t.topicKeys.length === 1 ? "has" : "have"} no teacher then.`
                        : "Other courses stay as they are.")
                    }
                    confirm="Remove"
                    onConfirm={() =>
                      void action.run(
                        () => deleteTeacherAction({ ...ids, teacherId: t.id }),
                        () => {
                          setReplacing("");
                          setNotice(t.teacherName + " removed.");
                        },
                      )
                    }
                  >
                    <Button size="xs" variant="ghost" disabled={action.pending}>
                      Remove
                    </Button>
                  </ConfirmAction>
                </>
              )}
            </div>
          ))}
          {!archived && (
            <AssignTeacher
              key={replacing}
              id={course.id + "-teacher"}
              directory={directory}
              replaces={
                course.teachers.find((t) => t.id === replacing)?.teacherName
              }
              pending={action.pending}
              onCancel={() => setReplacing("")}
              onAssign={(teacherName, isNew, done) => {
                setNotice("");
                const assignment = { ...ids, teacherName, isNew };
                void action.run(
                  () =>
                    replacing
                      ? updateTeacherAction({
                          ...assignment,
                          teacherId: replacing,
                        })
                      : addTeacherAction(assignment),
                  () => {
                    done();
                    setReplacing("");
                    setNotice("Teacher assignment saved.");
                  },
                );
              }}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
