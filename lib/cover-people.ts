import teachers from "@/data/ruet-cover-teachers.json";
import { departmentName, type CoverTeacher } from "./report-cover";

/** Every teacher RUET lists, to fill in a cover. Run import:cover-teachers. */
export const coverPeople: CoverTeacher[] = teachers.map((teacher) => ({
  ...teacher,
  department: departmentName(teacher.department),
}));
