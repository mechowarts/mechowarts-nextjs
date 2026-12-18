"use client";

import HeaderTool from "@/components/dashboard/header-tool";
import {
  ClipboardPen,
  GraduationCap,
  Send,
  BookUp,
  Settings2,
} from "lucide-react";
import HeaderActions from "@/components/dashboard/header-actions";
import Link from "next/link";
import { useState } from "react";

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

  return (
    <>
      <HeaderActions>
        <HeaderTool label="Manage class tests">
          <Button
            size="icon-sm"
            aria-label="Manage class tests"
            type="button"
            variant="outline"
            onClick={() => setTestsOpen(true)}
          >
            <ClipboardPen />
          </Button>
        </HeaderTool>
        <HeaderTool label="Manage finals">
          <Button
            size="icon-sm"
            aria-label="Manage finals"
            type="button"
            variant="outline"
            onClick={() => setFinalsOpen(true)}
          >
            <GraduationCap />
          </Button>
        </HeaderTool>
        {!testsPublished && (
          <HeaderTool label="Publish class tests">
            <Button
              size="icon-sm"
              aria-label="Publish class tests"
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
              disabled={action.pending}
            >
              <Send />
            </Button>
          </HeaderTool>
        )}
        {!finalsPublished && (
          <HeaderTool label="Publish finals">
            <Button
              size="icon-sm"
              aria-label="Publish finals"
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
              disabled={action.pending}
            >
              <BookUp />
            </Button>
          </HeaderTool>
        )}
        <HeaderTool label="Semester setup">
          <Button
            size="icon-sm"
            aria-label="Semester setup"
            variant="ghost"
            asChild
          >
            <Link
              href={
                "/dashboard/admin?tab=semesters&" +
                new URLSearchParams({
                  series: seriesCode,
                  semester: data.semester.id,
                })
              }
            >
              <Settings2 />
            </Link>
          </Button>
        </HeaderTool>
      </HeaderActions>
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
    </>
  );
}
