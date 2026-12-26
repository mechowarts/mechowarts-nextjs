import EmptyNote from "@/components/shared/empty-note";
import PageHeader from "@/components/shared/page-header";
import faculty from "@/data/ruet-faculty.json";
import { coverPeople } from "@/lib/cover-people";
import { eq, inArray } from "drizzle-orm";
import { getScheduleDb } from "@/db";
import { teacherAssignments, teachers } from "@/db/schema";
import {
  departmentName,
  studentDepartments,
  type CoverCourse,
  type CoverTeacher,
} from "@/lib/report-cover";
import { getScheduleAccess } from "@/lib/schedule/access";
import { semesterClasses } from "@/lib/schedule/attendance";
import { groupsOverlap } from "@/lib/schedule/groups";
import {
  getSemesterOptions,
  loadSemesterData,
  semesterCourseIds,
} from "@/lib/schedule/queries";
import type { SemesterOption, TeacherView } from "@/lib/schedule/types";
import { getStudentSession, requireStudent } from "@/lib/student-session";
import CoverMaker from "./cover-maker";

export const metadata = { title: "Report cover" };

const byProfile = new Map(
  faculty.map((person) => [
    person.profile,
    {
      name: person.fullName,
      designation: person.designation,
      department: departmentName(person.department),
    },
  ]),
);

async function coverCourses(
  semester: SemesterOption,
  roll: string,
): Promise<CoverCourse[]> {
  const data = await loadSemesterData(semester, null, true);
  const rows = await getScheduleDb()
    .select({ id: teacherAssignments.id, profile: teachers.ruetProfile })
    .from(teacherAssignments)
    .innerJoin(teachers, eq(teachers.name, teacherAssignments.teacherName))
    .where(
      inArray(teacherAssignments.courseId, semesterCourseIds(semester.id)),
    );
  const profiles = new Map(rows.map((row) => [row.id, row.profile]));
  const describe = ({ id, teacherName }: TeacherView): CoverTeacher =>
    byProfile.get(profiles.get(id) ?? "") ?? {
      name: teacherName,
      designation: "",
      department: "",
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
      teachers: course.teachers.map(describe),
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
        people={coverPeople}
        student={{
          name: session.profile.fullName,
          roll,
          department: studentDepartments["08"],
          session: active?.academicSession ?? "",
          courses: active ? await coverCourses(active, roll) : [],
        }}
      />
    </div>
  );
}
