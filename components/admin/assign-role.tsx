"use client";

import { useState, type ReactElement } from "react";

import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ROLE_LABELS } from "@/constants";
import { assignRoleAction } from "@/lib/schedule/actions";
import type { StudentRole } from "@/lib/schedule/types";
import type { RegisteredUser } from "@/lib/student-directory";

const roles: { value: StudentRole; description: string }[] = [
  {
    value: "cr",
    description:
      "Runs the series: semester setup, routine, tests, course content and roll approvals.",
  },
  {
    value: "cm",
    description: "Manages lecture slides, books and topic progress only.",
  },
];

interface AssignRoleProps {
  users: RegisteredUser[];
  series: string[];
  /** Opens the form already filled in for this student. */
  roll?: string;
  onAssigned: (message: string) => void;
}

function studentHint(users: RegisteredUser[], roll: string) {
  if (roll.length < 7) return "Seven digits, like 2408001.";
  const user = users.find((u) => u.roll === roll);
  if (!user) return "No registered student has this roll.";
  if (!user.google && !user.account?.approved)
    return user.name + " is waiting for approval.";
  return user.name;
}

export default function AssignRole({
  children,
  ...props
}: AssignRoleProps & { children: ReactElement }) {
  const [open, setOpen] = useState(false);
  const action = useScheduleAction();
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (action.pending) return;
        action.setError(null);
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assign a role</DialogTitle>
          <DialogDescription>
            The role applies whether the student signs in with Google or their
            roll number.
          </DialogDescription>
        </DialogHeader>
        <AssignRoleForm
          {...props}
          action={action}
          close={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function AssignRoleForm({
  users,
  series,
  roll: initialRoll = "",
  onAssigned,
  action,
  close,
}: AssignRoleProps & {
  action: ReturnType<typeof useScheduleAction>;
  close: () => void;
}) {
  const [roll, setRoll] = useState(initialRoll);
  const [role, setRole] = useState<StudentRole>("cr");
  const [picked, setPicked] = useState("");
  const own = roll.slice(0, 2);
  const seriesCode = picked || (series.includes(own) ? own : "");
  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void action.run(
          () => assignRoleAction({ roll, seriesCode, role }),
          () => {
            onAssigned(
              roll +
                " is now a " +
                ROLE_LABELS[role].toLowerCase() +
                " for " +
                seriesCode +
                " Series.",
            );
            close();
          },
        );
      }}
    >
      <div className="grid gap-2">
        <Label htmlFor="role-roll">Roll number</Label>
        <Input
          id="role-roll"
          inputMode="numeric"
          autoComplete="off"
          required
          pattern="[0-9]{2}08[0-9]{3}"
          title="A seven-digit Mechatronics roll number"
          maxLength={7}
          placeholder="2408001"
          aria-describedby="role-student"
          value={roll}
          onChange={(event) => setRoll(event.target.value.trim())}
        />
        <p
          id="role-student"
          role="status"
          className="text-muted-foreground text-sm"
        >
          {studentHint(users, roll)}
        </p>
      </div>
      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-medium">Role</legend>
        {roles.map(({ value, description }) => (
          <label
            key={value}
            className="has-checked:border-primary has-checked:bg-secondary flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm"
          >
            <input
              type="radio"
              name="role"
              value={value}
              checked={role === value}
              onChange={() => setRole(value)}
              className="accent-primary mt-1"
            />
            <span>
              <span className="font-medium">
                {ROLE_LABELS[value]} ({value.toUpperCase()})
              </span>
              <span className="text-muted-foreground block">{description}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <div className="grid gap-2">
        <Label htmlFor="role-series">Series</Label>
        <select
          id="role-series"
          required
          className="bg-card border-input rounded-md border p-2 text-sm"
          value={seriesCode}
          onChange={(event) => setPicked(event.target.value)}
        >
          <option value="" disabled>
            Choose a series
          </option>
          {series.map((code) => (
            <option key={code} value={code}>
              {code} Series
            </option>
          ))}
        </select>
      </div>
      <ActionError error={action.error} />
      <Button disabled={action.pending}>
        {action.pending ? "Saving…" : "Assign role"}
      </Button>
    </form>
  );
}
