"use client";

import { useLate, type PaperId } from "./use-answers";

/** Says what a finished paper is missing, for as long as this device knows. */
export default function LateAnswers({ id }: { id: PaperId }) {
  const late = useLate(id);
  if (!late) return null;
  return (
    <p role="status" className="max-w-prose text-base">
      {late === 1
        ? "1 answer from this device came too late and does not count."
        : `${late} answers from this device came too late and do not count.`}
    </p>
  );
}
