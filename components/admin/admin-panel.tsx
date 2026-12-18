"use client";

import HeaderTool from "@/components/dashboard/header-tool";
import { Plus } from "lucide-react";
import HeaderActions from "@/components/dashboard/header-actions";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  assignRepresentativeAction,
  createSeriesAction,
  removeRepresentativeAction,
} from "@/lib/schedule/actions";
import type { AdminSeriesRow } from "@/lib/schedule/types";

import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";

export default function AdminPanel({ rows }: { rows: AdminSeriesRow[] }) {
  const [open, setOpen] = useState(false);
  const [newCode, setNewCode] = useState("");
  const [repDrafts, setRepDrafts] = useState<Record<string, string>>({});
  const createAction = useScheduleAction();
  const repAction = useScheduleAction();

  const addSeries = async () => {
    const ok = await createAction.run(() =>
      createSeriesAction({ code: newCode }),
    );
    if (ok) {
      setNewCode("");
      setOpen(false);
    }
  };

  const assign = async (seriesCode: string) => {
    const email = repDrafts[seriesCode] ?? "";
    const ok = await repAction.run(() =>
      assignRepresentativeAction({ seriesCode, email }),
    );
    if (ok) setRepDrafts((prev) => ({ ...prev, [seriesCode]: "" }));
  };

  const remove = async (seriesCode: string, clerkUserId: string) => {
    await repAction.run(() =>
      removeRepresentativeAction({ seriesCode, clerkUserId }),
    );
  };

  return (
    <div className="space-y-6">
      <HeaderActions>
        <HeaderTool label="Add series">
          <Button
            size="icon-sm"
            aria-label="Add series"
            onClick={() => setOpen(true)}
          >
            <Plus />
          </Button>
        </HeaderTool>
      </HeaderActions>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Add a series</SheetTitle>
            <SheetDescription>
              Use the first two digits of student emails for the series code.
            </SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-3 px-6">
            <div className="flex flex-wrap items-end gap-2">
              <div className="w-28 space-y-1.5">
                <Label htmlFor="new-series-code">Code</Label>
                <Input
                  id="new-series-code"
                  inputMode="numeric"
                  maxLength={2}
                  value={newCode}
                  onChange={(event) => setNewCode(event.target.value)}
                  placeholder="26"
                />
              </div>
              <Button
                type="button"
                onClick={addSeries}
                disabled={createAction.pending || newCode.length !== 2}
              >
                Add series
              </Button>
            </div>
            <ActionError error={createAction.error} />
          </div>
        </SheetContent>
      </Sheet>

      <section className="space-y-3">
        <h2 className="text-foreground text-lg font-semibold">
          Series and representatives
        </h2>
        <p className="text-muted-foreground text-sm">
          Representatives can manage only the series assigned here. Their access
          is effective as soon as the assignment is saved.
        </p>
        <ActionError error={repAction.error} />
        {rows.length === 0 ? (
          <p className="text-muted-foreground border-border rounded-lg border border-dashed p-5 text-sm">
            No series exist yet. Add a two digit series code to get started.
          </p>
        ) : (
          <div className="space-y-3">
            {rows.map((row) => (
              <div
                key={row.code}
                className="border-border bg-card space-y-3 rounded-xl border p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-foreground text-base font-semibold">
                    {row.label}
                  </h3>
                  <span className="text-muted-foreground text-xs">
                    {row.representatives.length} representative
                    {row.representatives.length === 1 ? "" : "s"}
                  </span>
                </div>
                {row.representatives.length > 0 ? (
                  <ul className="space-y-2">
                    {row.representatives.map((rep) => (
                      <li
                        key={rep.clerkUserId}
                        className="border-border flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm"
                      >
                        <span className="min-w-0 truncate">
                          {rep.email ?? (
                            <span className="text-muted-foreground">
                              Clerk user {rep.clerkUserId}
                            </span>
                          )}
                        </span>
                        <Button
                          type="button"
                          size="xs"
                          variant="destructive"
                          onClick={() => remove(row.code, rep.clerkUserId)}
                          disabled={repAction.pending}
                        >
                          Remove
                        </Button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted-foreground text-sm">
                    No representatives assigned yet.
                  </p>
                )}
                <div className="flex flex-wrap items-end gap-2">
                  <div className="min-w-[240px] flex-1 space-y-1.5">
                    <Label htmlFor={`rep-email-${row.code}`}>
                      Assign a verified student email
                    </Label>
                    <Input
                      id={`rep-email-${row.code}`}
                      type="email"
                      value={repDrafts[row.code] ?? ""}
                      onChange={(event) =>
                        setRepDrafts((prev) => ({
                          ...prev,
                          [row.code]: event.target.value,
                        }))
                      }
                      placeholder="2208001@student.ruet.ac.bd"
                    />
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => assign(row.code)}
                    disabled={
                      repAction.pending ||
                      !(repDrafts[row.code] ?? "").includes("@")
                    }
                  >
                    Assign
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
