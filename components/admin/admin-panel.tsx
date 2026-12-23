"use client";
import ConfirmAction from "@/components/shared/confirm-action";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { UserPlus, Plus, Users } from "lucide-react";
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
  const [mode, setMode] = useState<"assign" | "create" | null>(null);
  const [notice, setNotice] = useState("");
  const action = useScheduleAction();
  const represented = rows.filter((row) => row.representatives.length);
  const assign = mode === "assign";
  return (
    <section className="mx-auto max-w-5xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">Class representatives</h2>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              action.setError(null);
              setMode("create");
              setNotice("");
            }}
          >
            <Plus />
            Add series
          </Button>
          {!!rows.length && (
            <Button
              size="sm"
              onClick={() => {
                action.setError(null);
                setMode("assign");
                setNotice("");
              }}
            >
              <UserPlus />
              Assign representative
            </Button>
          )}
        </div>
      </div>
      {!mode && <ActionError error={action.error} />}
      {notice && (
        <p role="status" className="text-primary text-sm">
          {notice}
        </p>
      )}
      {!represented.length ? (
        <div className="bg-card flex flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-12 text-center text-sm">
          <Users className="text-primary size-7" />
          <p className="font-medium">No representatives assigned</p>
          <p className="text-muted-foreground">
            {rows.length
              ? "Assign a student to give them access to their series."
              : "Add a series to get started."}
          </p>
        </div>
      ) : (
        <div className="bg-card divide-y rounded-xl border">
          {represented.map((row) => (
            <section
              key={row.code}
              className="grid gap-2 px-4 py-3 sm:grid-cols-[9rem_1fr]"
            >
              <h3 className="text-primary py-1 text-sm font-semibold">
                {row.label}
              </h3>
              <ul className="divide-y">
                {row.representatives.map((rep) => (
                  <li
                    key={rep.clerkUserId}
                    className="flex items-center justify-between gap-2 py-1 text-sm"
                  >
                    <span className="break-all">
                      {rep.email ?? rep.clerkUserId}
                    </span>
                    <ConfirmAction
                      title="Remove representative?"
                      description={
                        (rep.email ?? rep.clerkUserId) +
                        " will lose management access to " +
                        row.label +
                        "."
                      }
                      confirm="Remove"
                      onConfirm={() =>
                        void action.run(
                          () =>
                            removeRepresentativeAction({
                              seriesCode: row.code,
                              clerkUserId: rep.clerkUserId,
                            }),
                          () =>
                            setNotice(
                              "Representative removed from " + row.label + ".",
                            ),
                        )
                      }
                    >
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={action.pending}
                      >
                        Remove
                      </Button>
                    </ConfirmAction>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
      <Dialog
        open={!!mode}
        onOpenChange={(open) => {
          if (!open && !action.pending) {
            setMode(null);
            action.setError(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {assign ? "Assign representative" : "Add a series"}
            </DialogTitle>
            <DialogDescription>
              {assign
                ? "Representatives can manage only their assigned series."
                : "Use the first two digits of the student roll."}
            </DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              const code = String(form.get("code"));
              void action.run<unknown>(
                () =>
                  assign
                    ? assignRepresentativeAction({
                        seriesCode: code,
                        email: String(form.get("email")).trim(),
                      })
                    : createSeriesAction({ code }),
                () => {
                  if (assign) setNotice("Representative assigned.");
                  else
                    setNotice(
                      "Series added. You can now assign a representative.",
                    );
                  setMode(null);
                },
              );
            }}
          >
            {assign ? (
              <>
                <Label htmlFor="series">Series</Label>
                <select
                  id="series"
                  name="code"
                  required
                  className="bg-card rounded-md border p-2"
                  defaultValue=""
                >
                  <option value="" disabled>
                    Choose a series
                  </option>
                  {rows.map((row) => (
                    <option value={row.code} key={row.code}>
                      {row.label}
                    </option>
                  ))}
                </select>
                <Label htmlFor="email">Verified student email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="2208001@student.ruet.ac.bd"
                />
              </>
            ) : (
              <>
                <Label htmlFor="code">Series code</Label>
                <Input
                  id="code"
                  name="code"
                  inputMode="numeric"
                  required
                  pattern="[0-9]{2}"
                  maxLength={2}
                  placeholder="26"
                />
              </>
            )}
            <ActionError error={action.error} />
            <Button disabled={action.pending}>
              {action.pending ? "Saving…" : assign ? "Assign" : "Add series"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
