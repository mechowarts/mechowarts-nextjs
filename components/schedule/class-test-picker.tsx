"use client";

import { EmptySlot } from "./empty-slot";
import { Button } from "@/components/ui/button";
import {
  classTestChoices,
  TESTS_PER_TEACHER,
} from "@/lib/schedule/class-tests";
import type { ScheduleDayName, SemesterData } from "@/lib/schedule/types";
import TeacherAvatar from "./teacher-avatar";

export type TestChoice = ReturnType<typeof classTestChoices>[number];

export default function ClassTestPicker({
  data,
  week,
  day,
  label,
  below = false,
  disabled,
  onChoose,
}: {
  data: SemesterData;
  week: string;
  day: ScheduleDayName;
  label: string;
  /** Under a cancelled test, not on a free square. */
  below?: boolean;
  disabled: boolean;
  onChoose: (choice: TestChoice) => void;
}) {
  return (
    <EmptySlot
      label={label}
      disabled={disabled}
      text={below ? "Add a test" : undefined}
      className={below ? "relative h-9 shrink-0" : undefined}
    >
      {(close) => {
        const choices = classTestChoices(data, week, day);
        return choices.length ? (
          choices.map((choice) => {
            const { entry, teacher } = choice;
            return (
              <Button
                key={entry.key + teacher.id}
                type="button"
                variant="ghost"
                className="h-auto justify-start gap-2 px-2 py-2 text-left"
                onClick={() => {
                  close();
                  onChoose(choice);
                }}
              >
                <TeacherAvatar
                  name={teacher.teacherName}
                  photo={teacher.photo}
                />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate">
                    {entry.courseCode} · {teacher.teacherName}
                  </span>
                  <span className="text-muted-foreground truncate text-sm">
                    P{entry.firstPeriod}
                    {entry.periodCount > 1 &&
                      "–P" + (entry.firstPeriod + entry.periodCount - 1)}{" "}
                    · {entry.room}
                  </span>
                </span>
              </Button>
            );
          })
        ) : (
          <p role="status" className="text-muted-foreground p-3 text-sm">
            {!data.weeklyMeetings.length
              ? "The timetable has no classes yet. Fill it first, because a class test takes the place of a class."
              : classTestChoices(data, week, day, false, Infinity).length
                ? `Every teacher of this day has ${TESTS_PER_TEACHER} class tests already.`
                : "There is no class on this day that a test can take."}
          </p>
        );
      }}
    </EmptySlot>
  );
}
