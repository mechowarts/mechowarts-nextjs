"use client";

import { CalendarPlus } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";

import type { SemesterOption } from "@/lib/schedule/types";
import NewSemesterSheet from "./new-semester-sheet";

export default function NewSemesterButton({
  quiet = false,
  ...props
}: {
  seriesCode: string;
  electives: { level: string; code: string; title: string }[];
  /** The latest semester of the series. The new one follows it. */
  latest?: SemesterOption;
  today: string;
  /** Something else is the next step on this page. */
  quiet?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        type="button"
        variant={quiet ? "outline" : "default"}
        onClick={() => setOpen(true)}
      >
        <CalendarPlus aria-hidden />
        New semester
      </Button>
      <NewSemesterSheet open={open} onOpenChange={setOpen} {...props} />
    </>
  );
}
