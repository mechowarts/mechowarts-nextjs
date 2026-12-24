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
    <section className="mx-auto max-w-5xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">Roles</h2>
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
              <Button size="sm">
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
        <div className="bg-card flex flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-12 text-center text-sm">
          <Users className="text-primary size-7" />
          <p className="font-medium">No roles assigned</p>
          <p className="text-muted-foreground">
            {series.length
              ? "Assign a class representative or content manager by roll number."
              : "Add a series to get started."}
          </p>
        </div>
      ) : (
        <div className="bg-card divide-y rounded-xl border">
          {assigned.map(({ code, members }) => (
            <section
              key={code}
              className="grid gap-2 px-4 py-3 sm:grid-cols-[9rem_1fr]"
            >
              <h3 className="text-primary py-1 text-sm font-semibold">
                {code} Series
              </h3>
              <ul className="divide-y">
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
                        <span className="text-muted-foreground block text-xs tabular-nums">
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
                          variant="destructive"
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
