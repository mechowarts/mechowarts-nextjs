"use client";
import { useState } from "react";
import { KeyRound, UserPlus } from "lucide-react";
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
    <section className="mx-auto max-w-5xl space-y-4">
      <h2 className="flex items-center gap-2 font-semibold">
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
          className="bg-card min-w-48 flex-1"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or roll"
        />
        <select
          aria-label="Series"
          className="bg-card border-input min-w-0 rounded-md border p-2 text-sm"
          value={series}
          onChange={(e) => setSeries(e.target.value)}
        >
          <option value="">All series</option>
          {Array.from(new Set(users.map((u) => u.roll.slice(0, 2)))).map(
            (s) => (
              <option key={s} value={s}>
                {s} Series
              </option>
            ),
          )}
        </select>
        <select
          aria-label="Approval status"
          className="bg-card border-input min-w-0 rounded-md border p-2 text-sm"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All users ({matches.length})</option>
          <option value="pending">Pending ({pending.length})</option>
          <option value="approved">Approved ({approved.length})</option>
        </select>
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
          Verify the name and roll against the student’s ID before approval.
        </p>
      )}
      {rows.length ? (
        <ul className="bg-card divide-y rounded-xl border">
          {rows.map((user) => {
            const { roll, account } = user;
            const held = roles.filter((role) => role.roll === roll);
            const approved = !isPending(user);
            return (
              <li
                key={roll}
                className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm"
              >
                <div className="min-w-32 flex-1">
                  <p className="font-semibold break-words">{user.name}</p>
                  <p className="text-muted-foreground tabular-nums">
                    {roll} · {signIn(user)}
                  </p>
                </div>
                {roll === administrator && <Badge>Admin</Badge>}
                {held.map(({ role, seriesCode }) => (
                  <Badge key={role + seriesCode}>
                    {role} · {seriesCode} Series
                  </Badge>
                ))}
                <Badge variant={approved ? "secondary" : "outline"}>
                  {approved ? "Approved" : "Pending"}
                </Badge>
                <div className="flex flex-wrap items-center gap-2 max-sm:w-full">
                  {admin &&
                    roll !== administrator &&
                    (user.google || approved) && (
                      <AssignRole
                        users={users}
                        series={seriesCodes}
                        roll={roll}
                        onAssigned={setNotice}
                      >
                        <Button
                          size="sm"
                          variant="outline"
                          aria-label={"Assign role to " + user.name}
                        >
                          <UserPlus />
                          Assign role
                        </Button>
                      </AssignRole>
                    )}
                  {admin && account && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setNotice("");
                        setError("");
                        setTarget(user);
                      }}
                    >
                      <KeyRound />
                      Reset password
                    </Button>
                  )}
                  {account && (
                    <RollReview
                      id={account.id}
                      approved={account.approved}
                      hasRole={held.length > 0}
                    />
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-muted-foreground rounded-xl border border-dashed p-8 text-center text-sm">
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
