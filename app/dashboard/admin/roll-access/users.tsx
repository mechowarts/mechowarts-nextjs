"use client";
import { useState } from "react";
import { Ellipsis, KeyRound, UserPlus } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import Choice from "@/components/shared/choice";
import { ROLE_LABELS } from "@/constants";
import AssignRole from "@/components/admin/assign-role";
import { resetRollPassword } from "@/lib/roll-actions";
import type { RoleAssignment } from "@/lib/schedule/types";
import type { RegisteredUser } from "@/lib/student-directory";
import RollReview from "./roll-review";

const isPending = (user: RegisteredUser) => user.account?.approved === false;
function signIn(user: RegisteredUser) {
  if (!user.account) return "Google";
  return user.google ? "Google and roll login" : "Roll login";
}

export default function Users({
  users,
  roles,
  series: seriesCodes,
  administrator,
  incomplete,
  admin,
}: {
  users: RegisteredUser[];
  roles: RoleAssignment[];
  series: string[];
  administrator: string | null;
  incomplete: boolean;
  admin: boolean;
}) {
  const [search, setSearch] = useState("");
  const [series, setSeries] = useState("");
  const [status, setStatus] = useState("");
  const [target, setTarget] = useState<RegisteredUser | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [menu, setMenu] = useState("");
  const matches = users.filter(
    (user) =>
      (!series || user.roll.startsWith(series)) &&
      (user.name + " " + user.roll)
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  const pending = matches.filter(isPending);
  const approved = matches.filter((user) => !isPending(user));
  const rows =
    status === "pending"
      ? pending
      : status === "approved"
        ? approved
        : [...pending, ...approved];
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-section flex items-baseline gap-2">
        Registered users
        <span className="text-muted-foreground text-sm font-normal tabular-nums">
          {users.length}
        </span>
      </h2>
      {incomplete && (
        <p role="status" className="text-warning text-sm">
          Some Google accounts could not be loaded. Refresh to try again.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Input
          aria-label="Search users"
          type="search"
          className="max-sm:basis-full sm:max-w-md sm:flex-1"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or roll"
        />
        <Choice
          label="Series"
          className="max-sm:flex-1"
          value={series}
          onChange={setSeries}
          options={[
            ["", "All series"],
            ...[...new Set(users.map((u) => u.roll.slice(0, 2)))].map(
              (s) => [s, s + " Series"] as const,
            ),
          ]}
        />
        <Choice
          label="Approval status"
          className="max-sm:flex-1"
          value={status}
          onChange={setStatus}
          options={[
            ["", `All users (${matches.length})`],
            ["pending", `Waiting (${pending.length})`],
            ["approved", `Approved (${approved.length})`],
          ]}
        />
      </div>
      {(search || series || status) && (
        <div className="flex items-center gap-2">
          <p role="status" className="text-muted-foreground text-sm">
            {rows.length} of {users.length} users
          </p>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setSearch("");
              setSeries("");
              setStatus("");
            }}
          >
            Clear filters
          </Button>
        </div>
      )}
      {notice && (
        <p role="status" className="text-primary text-sm">
          {notice}
        </p>
      )}
      {!!pending.length && status !== "approved" && (
        <p className="text-muted-foreground text-sm">
          Check the name and roll against the student’s ID before you approve.
        </p>
      )}
      {rows.length ? (
        <ul className="border-line divide-line divide-y border-y">
          {rows.map((user) => {
            const { roll, account } = user;
            const held = roles.filter((role) => role.roll === roll);
            const approved = !isPending(user);
            return (
              <li
                key={roll}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3 text-sm"
              >
                <div className="min-w-32 flex-1">
                  <p className="text-base font-semibold break-words">
                    {user.name}
                  </p>
                  <p className="text-muted-foreground tabular-nums">
                    {roll} · {signIn(user)}
                  </p>
                </div>
                {roll === administrator && <Badge>Admin</Badge>}
                {held.map(({ role, seriesCode }) => (
                  <Badge key={role + seriesCode}>
                    {ROLE_LABELS[role]}, {seriesCode} Series
                  </Badge>
                ))}
                {!approved && (
                  <Badge className="text-danger">Waiting for approval</Badge>
                )}
                {account && !approved && (
                  <RollReview id={account.id} approved={false} />
                )}
                {admin && (roll !== administrator || account) && (
                  <Popover
                    open={menu === roll}
                    onOpenChange={(open) => setMenu(open ? roll : "")}
                  >
                    <PopoverTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={"More for " + user.name}
                        title="More"
                      >
                        <Ellipsis />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      align="end"
                      className="grid w-56 gap-1 p-2 [&_button]:w-full [&_button]:justify-start"
                    >
                      {roll !== administrator && (user.google || approved) && (
                        <AssignRole
                          users={users}
                          series={seriesCodes}
                          roll={roll}
                          onAssigned={(message) => {
                            setMenu("");
                            setNotice(message);
                          }}
                        >
                          <Button variant="ghost">
                            <UserPlus />
                            Assign role
                          </Button>
                        </AssignRole>
                      )}
                      {account && (
                        <Button
                          variant="ghost"
                          onClick={() => {
                            setMenu("");
                            setNotice("");
                            setError("");
                            setTarget(user);
                          }}
                        >
                          <KeyRound />
                          Reset password
                        </Button>
                      )}
                      {account && approved && (
                        <RollReview
                          id={account.id}
                          approved
                          hasRole={held.length > 0}
                        />
                      )}
                    </PopoverContent>
                  </Popover>
                )}
                {!admin && account && approved && (
                  <RollReview
                    id={account.id}
                    approved
                    hasRole={held.length > 0}
                  />
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-muted-foreground border-line border-y py-6 text-base">
          {users.length ? "No matching users." : "No registered users yet."}
        </p>
      )}
      <Dialog
        open={!!target}
        onOpenChange={(open) => {
          if (!open && !busy) setTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset password</DialogTitle>
            <DialogDescription>
              {target?.name} · {target?.roll}. This signs the student out on all
              devices and keeps their marks.
            </DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-3"
            onSubmit={async (e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              if (!target) return;
              setBusy(true);
              try {
                const message = await resetRollPassword(form);
                setError(message);
                if (!message) {
                  setNotice("Password reset for " + target.roll + ".");
                  setTarget(null);
                }
              } catch {
                setError("Could not reach the server.");
              } finally {
                setBusy(false);
              }
            }}
          >
            <input type="hidden" name="id" value={target?.account?.id ?? ""} />
            <Label htmlFor="password">New password</Label>
            <Input
              autoComplete="new-password"
              type="password"
              id="password"
              name="password"
              minLength={4}
              maxLength={128}
              required
            />
            <Label htmlFor="confirm">Confirm new password</Label>
            <Input
              autoComplete="new-password"
              type="password"
              id="confirm"
              name="confirm"
              minLength={4}
              maxLength={128}
              required
            />
            {error && (
              <p role="alert" className="text-destructive">
                {error}
              </p>
            )}
            <Button disabled={busy}>
              {busy ? "Saving…" : "Reset password"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
