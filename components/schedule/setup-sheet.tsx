"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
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
import type { CourseType, SemesterData } from "@/lib/schedule/types";

import ActionError from "./action-error";
import { useScheduleAction } from "./use-schedule-action";

function semesterStateLabel(state: string) {
  if (state === "active") return "Active";
  if (state === "draft") return "Draft";
  return "Archived";
}

export default function SetupSheet({
  open,
  onOpenChange,
  data,
  seriesCode,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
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

  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [editCourseCode, setEditCourseCode] = useState("");
  const [editCourseTitle, setEditCourseTitle] = useState("");
  const [editCourseType, setEditCourseType] = useState<CourseType>("theory");

  const [teacherDrafts, setTeacherDrafts] = useState<Record<string, string>>(
    {},
  );
  const [editingTeacherId, setEditingTeacherId] = useState<string | null>(null);
  const [editTeacherName, setEditTeacherName] = useState("");

  const action = useScheduleAction();
  const courseAction = useScheduleAction();

  const saveSemester = async () => {
    await action.run(() =>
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
    if (ok) onOpenChange(true);
  };

  const startEditCourse = (course: SemesterData["courses"][number]) => {
    setEditingCourseId(course.id);
    setEditCourseCode(course.code);
    setEditCourseTitle(course.title);
    setEditCourseType(course.type);
    courseAction.setError(null);
  };

  const saveCourse = async (courseId: string) => {
    const ok = await courseAction.run(() =>
      updateCourseAction({
        courseId,
        semesterId: semester.id,
        seriesCode,
        code: editCourseCode,
        title: editCourseTitle,
        type: editCourseType,
        expectedVersion: semester.version,
      }),
    );
    if (ok) setEditingCourseId(null);
  };

  const deleteCourse = async (courseId: string) => {
    const ok = await courseAction.run(() =>
      deleteCourseAction({
        courseId,
        semesterId: semester.id,
        seriesCode,
        expectedVersion: semester.version,
      }),
    );
    if (ok) setEditingCourseId(null);
  };

  const addTeacher = async (courseId: string) => {
    const name = teacherDrafts[courseId] ?? "";
    const ok = await courseAction.run(
      () =>
        addTeacherAction({
          courseId,
          semesterId: semester.id,
          seriesCode,
          teacherName: name,
          expectedVersion: semester.version,
        }),
      () => setTeacherDrafts((prev) => ({ ...prev, [courseId]: "" })),
    );
    if (ok) onOpenChange(true);
  };

  const saveTeacher = async (teacherId: string, courseId: string) => {
    const ok = await courseAction.run(() =>
      updateTeacherAction({
        teacherId,
        courseId,
        semesterId: semester.id,
        seriesCode,
        teacherName: editTeacherName,
        expectedVersion: semester.version,
      }),
    );
    if (ok) setEditingTeacherId(null);
  };

  const deleteTeacher = async (teacherId: string) => {
    await courseAction.run(() =>
      deleteTeacherAction({
        teacherId,
        semesterId: semester.id,
        seriesCode,
        expectedVersion: semester.version,
      }),
    );
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-2xl">
        <SheetHeader>
          <SheetTitle>Semester setup</SheetTitle>
          <SheetDescription>
            Shared setup for courses, teachers, and semester dates. Manage class
            tests and finals from Exam Schedule.
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 space-y-6 overflow-y-auto px-6 pb-6">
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

          <ActionError error={action.error} />

          <section className="space-y-3">
            <h3 className="text-sm font-semibold tracking-wide uppercase">
              Semester details
            </h3>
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
                <Label htmlFor="setup-first-date">First teaching date</Label>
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
                    <SelectItem value="13">13 weeks</SelectItem>
                    <SelectItem value="14">14 weeks</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {!archived ? (
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  onClick={saveSemester}
                  disabled={action.pending}
                >
                  Save semester details
                </Button>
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
            ) : null}
            {semester.state === "draft" ? (
              <p className="text-muted-foreground text-xs">
                Activating this draft archives any currently active semester for
                this series in the same step.
              </p>
            ) : null}
          </section>

          <section className="space-y-4">
            <h3 className="text-sm font-semibold tracking-wide uppercase">
              Courses and teachers
            </h3>
            <ActionError error={courseAction.error} />

            <div className="space-y-3">
              {data.courses.map((course) => {
                const isEditing = editingCourseId === course.id;
                return (
                  <div
                    key={course.id}
                    className="border-border bg-background space-y-3 rounded-lg border p-3"
                  >
                    {isEditing ? (
                      <div className="space-y-2">
                        <div className="grid gap-2 sm:grid-cols-2">
                          <div className="space-y-1">
                            <Label htmlFor={`edit-code-${course.id}`}>
                              Code
                            </Label>
                            <Input
                              id={`edit-code-${course.id}`}
                              value={editCourseCode}
                              onChange={(event) =>
                                setEditCourseCode(event.target.value)
                              }
                            />
                          </div>
                          <div className="space-y-1">
                            <Label htmlFor={`edit-title-${course.id}`}>
                              Title
                            </Label>
                            <Input
                              id={`edit-title-${course.id}`}
                              value={editCourseTitle}
                              onChange={(event) =>
                                setEditCourseTitle(event.target.value)
                              }
                            />
                          </div>
                        </div>
                        <div className="flex flex-wrap items-end gap-2">
                          <div className="space-y-1">
                            <Label>Type</Label>
                            <Select
                              value={editCourseType}
                              onValueChange={(value) =>
                                setEditCourseType(value as CourseType)
                              }
                            >
                              <SelectTrigger className="border-b-input w-[130px] border-b px-2">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="theory">Theory</SelectItem>
                                <SelectItem value="lab">Lab</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => saveCourse(course.id)}
                            disabled={courseAction.pending}
                          >
                            Save course
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => setEditingCourseId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-foreground font-semibold">
                            {course.code} · {course.title}
                          </p>
                          <Badge className="text-muted-foreground mt-1 px-0 py-0 text-[10px]">
                            {course.type === "lab"
                              ? "Lab · no class tests"
                              : "Theory"}
                          </Badge>
                        </div>
                        {!archived ? (
                          <div className="flex gap-1">
                            <Button
                              type="button"
                              size="xs"
                              variant="outline"
                              onClick={() => startEditCourse(course)}
                            >
                              Edit
                            </Button>
                            <Button
                              type="button"
                              size="xs"
                              variant="destructive"
                              onClick={() => deleteCourse(course.id)}
                              disabled={courseAction.pending}
                            >
                              Delete
                            </Button>
                          </div>
                        ) : null}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                        Teachers
                      </p>
                      {course.teachers.length === 0 ? (
                        <p className="text-muted-foreground text-xs">
                          No teachers assigned yet.
                        </p>
                      ) : (
                        <ul className="space-y-1.5">
                          {course.teachers.map((teacher) => (
                            <li
                              key={teacher.id}
                              className="flex flex-wrap items-center justify-between gap-2"
                            >
                              {editingTeacherId === teacher.id ? (
                                <div className="flex flex-1 flex-wrap items-center gap-2">
                                  <Input
                                    value={editTeacherName}
                                    onChange={(event) =>
                                      setEditTeacherName(event.target.value)
                                    }
                                    aria-label="Teacher name"
                                    className="max-w-[220px]"
                                  />
                                  <Button
                                    type="button"
                                    size="xs"
                                    onClick={() =>
                                      saveTeacher(teacher.id, course.id)
                                    }
                                    disabled={courseAction.pending}
                                  >
                                    Save
                                  </Button>
                                  <Button
                                    type="button"
                                    size="xs"
                                    variant="ghost"
                                    onClick={() => setEditingTeacherId(null)}
                                  >
                                    Cancel
                                  </Button>
                                </div>
                              ) : (
                                <>
                                  <span className="text-sm">
                                    {teacher.teacherName}
                                  </span>
                                  {!archived ? (
                                    <div className="flex gap-1">
                                      <Button
                                        type="button"
                                        size="xs"
                                        variant="ghost"
                                        onClick={() => {
                                          setEditingTeacherId(teacher.id);
                                          setEditTeacherName(
                                            teacher.teacherName,
                                          );
                                        }}
                                      >
                                        Rename
                                      </Button>
                                      <Button
                                        type="button"
                                        size="xs"
                                        variant="ghost"
                                        className="text-destructive"
                                        onClick={() =>
                                          deleteTeacher(teacher.id)
                                        }
                                        disabled={courseAction.pending}
                                      >
                                        Remove
                                      </Button>
                                    </div>
                                  ) : null}
                                </>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                      {!archived ? (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <Input
                            value={teacherDrafts[course.id] ?? ""}
                            onChange={(event) =>
                              setTeacherDrafts((prev) => ({
                                ...prev,
                                [course.id]: event.target.value,
                              }))
                            }
                            placeholder="Add teacher name"
                            aria-label={`Add teacher for ${course.code}`}
                            className="max-w-[240px]"
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => addTeacher(course.id)}
                            disabled={courseAction.pending}
                          >
                            Add teacher
                          </Button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>

            {!archived ? (
              <div className="border-border bg-muted/30 space-y-2 rounded-lg border border-dashed p-3">
                <p className="text-sm font-semibold">Add a course</p>
                <div className="grid gap-2 sm:grid-cols-[120px_1fr_120px]">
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
                        <SelectItem value="theory">Theory</SelectItem>
                        <SelectItem value="lab">Lab</SelectItem>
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
              </div>
            ) : null}
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}
