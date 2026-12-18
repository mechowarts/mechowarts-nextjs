"use client";

import HeaderTool from "@/components/dashboard/header-tool";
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
      <HeaderTool label="New semester">
        <Button
          size="icon-sm"
          aria-label="New semester"
          type="button"
          onClick={() => setOpen(true)}
        >
          <CalendarPlus />
        </Button>
      </HeaderTool>
      <NewSemesterSheet
        open={open}
        onOpenChange={setOpen}
        seriesCode={seriesCode}
        electives={electives}
      />
    </>
  );
}
