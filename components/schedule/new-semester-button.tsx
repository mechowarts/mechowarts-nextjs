"use client";

import { CalendarPlus } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";

import NewSemesterSheet from "./new-semester-sheet";

export default function NewSemesterButton({
  seriesCode,
  electives,
}: {
  seriesCode: string;
  electives: { level: string; code: string; title: string }[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button type="button" onClick={() => setOpen(true)}>
        <CalendarPlus aria-hidden />
        New semester
      </Button>
      <NewSemesterSheet
        open={open}
        onOpenChange={setOpen}
        seriesCode={seriesCode}
        electives={electives}
      />
    </>
  );
}
