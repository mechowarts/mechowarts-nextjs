"use client";

import { useState } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { publishSectionAction } from "@/lib/schedule/actions";
import type { SemesterData } from "@/lib/schedule/types";

import ActionError from "./action-error";
import ClassTestEditorSheet from "./class-test-editor-sheet";
import FinalEditorSheet from "./final-editor-sheet";
import { useScheduleAction } from "./use-schedule-action";

export default function ExamActions({
  data,
  seriesCode,
}: {
  data: SemesterData;
  seriesCode: string;
}) {
  const [testsOpen, setTestsOpen] = useState(false);
  const [finalsOpen, setFinalsOpen] = useState(false);
  const action = useScheduleAction();
  const testsPublished = Boolean(data.semester.testsPublishedAt);
  const finalsPublished = Boolean(data.semester.finalsPublishedAt);
  const setupHref = `/dashboard/schedule/class-routine?series=${seriesCode}&semester=${data.semester.id}`;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => setTestsOpen(true)}
        >
          Manage class tests
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => setFinalsOpen(true)}
        >
          Manage finals
        </Button>
        <Button type="button" variant="ghost" asChild>
          <Link href={setupHref}>Shared setup</Link>
        </Button>
        <Button
          type="button"
          onClick={() =>
            action.run(() =>
              publishSectionAction({
                semesterId: data.semester.id,
                seriesCode,
                section: "tests",
                expectedVersion: data.semester.version,
              }),
            )
          }
          disabled={action.pending || testsPublished}
        >
          {testsPublished ? "Class tests published" : "Publish class tests"}
        </Button>
        <Button
          type="button"
          onClick={() =>
            action.run(() =>
              publishSectionAction({
                semesterId: data.semester.id,
                seriesCode,
                section: "finals",
                expectedVersion: data.semester.version,
              }),
            )
          }
          disabled={action.pending || finalsPublished}
        >
          {finalsPublished ? "Finals published" : "Publish finals"}
        </Button>
      </div>
      <ActionError error={action.error} />

      <ClassTestEditorSheet
        open={testsOpen}
        onOpenChange={setTestsOpen}
        data={data}
        seriesCode={seriesCode}
      />
      <FinalEditorSheet
        open={finalsOpen}
        onOpenChange={setFinalsOpen}
        data={data}
        seriesCode={seriesCode}
      />
    </div>
  );
}
