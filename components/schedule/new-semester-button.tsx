"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

import NewSemesterSheet from "./new-semester-sheet";

export default function NewSemesterButton({
  seriesCode,
}: {
  seriesCode: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button type="button" onClick={() => setOpen(true)}>
        Start a semester
      </Button>
      <NewSemesterSheet
        open={open}
        onOpenChange={setOpen}
        seriesCode={seriesCode}
      />
    </>
  );
}
