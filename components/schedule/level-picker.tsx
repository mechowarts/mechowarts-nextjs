"use client";

import { useRouter } from "next/navigation";
import Choice from "@/components/shared/choice";
import type { SemesterState } from "@/lib/schedule/types";
import { stateLabels } from "./schedule-pickers";

/** Moves between the eight semesters. */
export default function LevelPicker({
  base,
  level,
  current,
  state,
  levels,
}: {
  /** The page address, up to the level. */
  base: string;
  level: string;
  current: string;
  /** What the semester of that level is, when there is one. */
  state?: SemesterState;
  levels: string[];
}) {
  const router = useRouter();
  return (
    <Choice
      label="Semester"
      value={level}
      options={levels.map((l) => [
        l,
        l === current && state
          ? `${l} · ${stateLabels[state]}`
          : "Semester " + l,
      ])}
      onChange={(next) => router.push(base + next)}
    />
  );
}
