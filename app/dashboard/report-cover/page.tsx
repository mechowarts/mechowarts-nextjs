import EmptyNote from "@/components/shared/empty-note";
import PageHeader from "@/components/shared/page-header";
import faculty from "@/data/ruet-faculty.json";
import { inArray } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { teachers } from "@/db/schema";
import { guestMode } from "@/lib/guest-rules";
import {
  departmentName,
  type CoverCourse,
  type CoverTeacher,
} from "@/lib/report-cover";
import { getScheduleAccess } from "@/lib/schedule/access";
import { semesterClasses } from "@/lib/schedule/attendance";
import { todayInDhaka } from "@/lib/schedule/dates";
import { groupsOverlap } from "@/lib/schedule/groups";
import { getSemesterOptions, loadSemesterData } from "@/lib/schedule/queries";
import type { SemesterOption } from "@/lib/schedule/types";
import { getStudentSession, requireStudent } from "@/lib/student-session";
import CoverMaker from "./cover-maker";

export const metadata = { title: "Report cover" };

const people = faculty.map((person) => ({
  profile: person.profile,
  name: person.fullName,
  designation: person.designation,
  department: departmentName(person.department),
}));
const byProfile = new Map(
  people.map(({ profile, ...teacher }) => [profile, teacher]),
);

async function coverCourses(
  semester: SemesterOption,
  roll: string,
): Promise<CoverCourse[]> {
  const data = await loadSemesterData(semester, null, true);
  const names = [
    ...new Set(
      data.courses.flatMap((c) => c.teachers.map((t) => t.teacherName)),
    ),
  ];
  const rows = names.length
    ? await getScheduleDb()
        .select({
          name: teachers.name,
          fullName: teachers.fullName,
          profile: teachers.ruetProfile,
        })
        .from(teachers)
        .where(inArray(teachers.name, names))
    : [];
  const known = new Map(rows.map((row) => [row.name, row]));
  const describe = (name: string): CoverTeacher => {
    const row = known.get(name);
    return (
      byProfile.get(row?.profile ?? "") ?? {
        name: row?.fullName ?? name,
        designation: "",
        department: "",
      }
    );
  };
  const group = Number(roll.slice(-3)) <= 30 ? "first" : "second";
  // Students only see dates from a timetable that has been published.
  const classes = semester.routinePublishedAt
    ? semesterClasses(data).filter((c) => groupsOverlap(group, c.labGroup))
    : [];
  return data.courses
    .map((course) => ({
      code: course.code,
      title: course.title,
      lab: course.type === "lab",
      teachers: course.teachers.map((t) => describe(t.teacherName)),
      dates: [
        ...new Set(
          classes.filter((c) => c.courseId === course.id).map((c) => c.date),
        ),
      ].sort(),
    }))
    .sort((a, b) => Number(b.lab) - Number(a.lab));
}

export default async function ReportCoverPage() {
  await requireStudent();
  const [access, session] = await Promise.all([
    getScheduleAccess(),
    getStudentSession(),
  ]);
  const roll = access?.studentId.slice(8) ?? "";
  if (!access || !session?.profile || !/^\d{7}$/.test(roll))
    return (
      <div className="mx-auto max-w-[70rem]">
        <EmptyNote level="h1" title="Covers are for students">
          Sign in with your student account to make one.
        </EmptyNote>
      </div>
    );
  const active = (await getSemesterOptions(access.ownSeries, false)).find(
    (semester) => semester.state === "active",
  );
  return (
    <div className="mx-auto flex max-w-[70rem] flex-col gap-8">
      <PageHeader
        title="Make a report cover"
        detail="Your course, teachers and dates are filled in. Add the experiment and download it."
      />
      <CoverMaker
        courses={active ? await coverCourses(active, roll) : []}
        // The guest copy never shows real teachers.
        people={
          guestMode()
            ? []
            : people.map(({ name, designation, department }) => ({
                name,
                designation,
                department,
              }))
        }
        name={session.profile.fullName}
        roll={roll}
        session={active?.academicSession ?? ""}
        today={todayInDhaka()}
      />
    </div>
  );
}
