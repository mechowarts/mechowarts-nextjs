"use client";
import ConfirmAction from "@/components/shared/confirm-action";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { UserPlus, Plus } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ROLE_LABELS } from "@/constants";
import { createSeriesAction, removeRoleAction } from "@/lib/schedule/actions";
import type { RoleAssignment } from "@/lib/schedule/types";
import type { RegisteredUser } from "@/lib/student-directory";

import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import AssignRole from "./assign-role";

export default function AdminPanel({
  series,
  roles,
  users,
}: {
  series: string[];
  roles: RoleAssignment[];
  users: RegisteredUser[];
}) {
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState("");
  const action = useScheduleAction();
  const names = new Map(users.map((user) => [user.roll, user.name]));
  const assigned = series
    .map((code) => ({
      code,
      members: roles.filter((role) => role.seriesCode === code),
    }))
    .filter((group) => group.members.length);
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-section">Representatives and content managers</h2>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              action.setError(null);
              setCreating(true);
              setNotice("");
            }}
          >
            <Plus />
            Add series
          </Button>
          {!!series.length && (
            <AssignRole users={users} series={series} onAssigned={setNotice}>
              <Button size="sm" variant="outline">
                <UserPlus />
                Assign role
              </Button>
            </AssignRole>
          )}
        </div>
      </div>
      {!creating && <ActionError error={action.error} />}
      {notice && (
        <p role="status" className="text-primary text-sm">
          {notice}
        </p>
      )}
      {!assigned.length ? (
        <p className="text-muted-foreground border-line border-y py-6 text-base">
          {series.length
            ? "Nobody has a role yet. Assign a class representative by roll number."
            : "Add a series to get started."}
        </p>
      ) : (
        <div className="border-line divide-line divide-y border-y">
          {assigned.map(({ code, members }) => (
            <section
              key={code}
              className="grid gap-x-4 py-3 sm:grid-cols-[9rem_1fr]"
            >
              <h3 className="text-ink py-2 text-base font-semibold">
                {code} Series
              </h3>
              <ul className="divide-line divide-y">
                {members.map(({ roll, role }) => {
                  const label = ROLE_LABELS[role];
                  const name = names.get(roll) ?? roll;
                  return (
                    <li
                      key={role + roll}
                      className="flex items-center justify-between gap-2 py-1 text-sm"
                    >
                      <span className="min-w-0 wrap-anywhere">
                        <span className="font-medium">{name}</span>
                        <span className="text-muted-foreground block text-sm tabular-nums">
                          {name === roll ? label : roll + " · " + label}
                        </span>
                      </span>
                      <ConfirmAction
                        title={"Remove " + label.toLowerCase() + "?"}
                        description={
                          name +
                          " will lose this role for " +
                          code +
                          " Series. Their account stays active."
                        }
                        confirm="Remove"
                        onConfirm={() => {
                          setNotice("");
                          void action.run(
                            () =>
                              removeRoleAction({
                                roll,
                                role,
                                seriesCode: code,
                              }),
                            () =>
                              setNotice(
                                name +
                                  " is no longer a " +
                                  label.toLowerCase() +
                                  " for " +
                                  code +
                                  " Series.",
                              ),
                          );
                        }}
                      >
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-danger"
                          disabled={action.pending}
                          aria-label={
                            "Remove " + name + " as " + label.toLowerCase()
                          }
                        >
                          Remove
                        </Button>
                      </ConfirmAction>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
      <Dialog
        open={creating}
        onOpenChange={(open) => {
          if (!open && !action.pending) {
            setCreating(false);
            action.setError(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a series</DialogTitle>
            <DialogDescription>
              Use the first two digits of the student roll.
            </DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              void action.run(
                () => createSeriesAction({ code: String(form.get("code")) }),
                () => {
                  setNotice("Series added. You can now assign roles for it.");
                  setCreating(false);
                },
              );
            }}
          >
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
            <ActionError error={action.error} />
            <Button disabled={action.pending}>
              {action.pending ? "Saving…" : "Add series"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
