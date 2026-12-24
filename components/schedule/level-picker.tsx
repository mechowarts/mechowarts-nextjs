"use client";

import { useRouter } from "next/navigation";
import Choice from "@/components/shared/choice";

/** Moves between the current semester and the ones beside it. */
export default function LevelPicker({
  base,
  level,
  current,
  levels,
}: {
  /** The page address, up to the level. */
  base: string;
  level: string;
  current: string;
  levels: string[];
}) {
  const router = useRouter();
  return (
    <Choice
      label="Semester"
      value={level}
      options={levels.map((l) => [
        l,
        l === current ? l + " · Current" : "Semester " + l,
      ])}
      onChange={(next) => router.push(base + next)}
    />
  );
}
