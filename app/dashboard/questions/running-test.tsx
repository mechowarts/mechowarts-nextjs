"use client";

import Link from "next/link";
import { countdown, testHref } from "@/lib/questions/marking";
import useTimeLeft from "./use-time-left";

/** One line about a test whose time is running, so nobody forgets it. */
export default function RunningTest({
  id,
  title,
  secondsLeft,
}: {
  id: string;
  title: string;
  secondsLeft: number;
}) {
  const left = useTimeLeft(secondsLeft);
  return (
    <p className="text-base">
      {left ? (
        <>
          <span className="font-semibold">{title}</span> is running,{" "}
          <span className="font-semibold tabular-nums">{countdown(left)}</span>{" "}
          left.{" "}
        </>
      ) : (
        <>
          The time for <span className="font-semibold">{title}</span> is
          up.{" "}
        </>
      )}
      <Link href={testHref(id)} className="text-action underline">
        {left ? "Open it" : "See your marks"}
      </Link>
    </p>
  );
}
