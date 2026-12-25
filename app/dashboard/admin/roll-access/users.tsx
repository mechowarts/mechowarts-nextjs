"use client";
import { useState, type ReactNode } from "react";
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
import FilterPills from "@/components/shared/filter-pills";
import TeacherAvatar from "@/components/schedule/teacher-avatar";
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
  children,
}: {
  users: RegisteredUser[];
  roles: RoleAssignment[];
  series: string[];
  administrator: string | null;
  incomplete: boolean;
  admin: boolean;
  /** Shown between the students who are waiting and everyone else. */
  children?: ReactNode;
}) {
  const [search, setSearch] = useState("");
  const [series, setSeries] = useState("");
  const [target, setTarget] = useState<RegisteredUser | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [menu, setMenu] = useState("");
  const pending = users.filter(isPending);
  const approved = users.filter((user) => !isPending(user));
  const words = search.trim().toLowerCase();
  const found = approved.filter((user) =>
    (user.name + " " + user.roll).toLowerCase().includes(words),
  );
  const rows = found.filter((user) => user.roll.startsWith(series));
  const codes = [...new Set(approved.map((user) => user.roll.slice(0, 2)))]
    .sort()
    .reverse();
  return (
    <>
      {incomplete && (
        <p role="status" className="text-warning text-sm">
          Some Google accounts could not be loaded. Refresh to try again.
        </p>
      )}
      {!!pending.length && (
        <section aria-labelledby="waiting-title">
          <h2 id="waiting-title" className="text-section">
            Waiting for approval
          </h2>
          <p className="text-muted-foreground mt-1 mb-4 text-base">
            Check the name and roll against the student’s ID before you approve.
          </p>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pending.map(({ roll, name, image, account }) => (
              <li
                key={roll}
                className="border-dash flex flex-col gap-4 rounded-xl border border-dashed p-4"
              >
                <div className="flex items-center gap-3">
                  <TeacherAvatar
                    size="md"
                    name={name}
                    photo={image ?? undefined}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-semibold wrap-anywhere">
                      {name}
                    </p>
                    <p className="text-muted-foreground text-sm tabular-nums">
                      {roll}
                    </p>
                  </div>
                </div>
                {account && <RollReview id={account.id} approved={false} />}
              </li>
            ))}
          </ul>
        </section>
      )}
      {children}
      <section aria-labelledby="users-title" className="flex flex-col gap-4">
        <h2 id="users-title" className="text-section">
          Everyone with an account
        </h2>
        <Input
          aria-label="Search users"
          type="search"
          className="sm:max-w-md"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or roll"
        />
        {codes.length > 1 && (
          <FilterPills
            label="Series"
            value={series}
            onChange={setSeries}
            options={[
              { value: "", label: "Every series", count: found.length },
              ...codes.map((code) => ({
                value: code,
                label: code + " Series",
                count: found.filter((user) => user.roll.startsWith(code))
                  .length,
              })),
            ]}
          />
        )}
        {notice && (
          <p role="status" className="text-primary text-sm">
            {notice}
          </p>
        )}
        {rows.length ? (
          <ul className="border-line divide-line divide-y border-y">
            {rows.map((user) => {
              const { roll, account } = user;
              const held = roles.filter((role) => role.roll === roll);
              return (
                <li key={roll} className="flex items-center gap-3 py-3">
                  <TeacherAvatar
                    size="md"
                    name={user.name}
                    photo={user.image ?? undefined}
                  />
                  <div className="grid min-w-0 flex-1 gap-x-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
                    <div className="min-w-0">
                      <p className="text-base font-semibold wrap-anywhere">
                        {user.name}
                      </p>
                      <p className="text-muted-foreground text-sm tabular-nums">
                        {roll} · {signIn(user)}
                      </p>
                    </div>
                    <div className="text-sm font-medium empty:hidden">
                      {roll === administrator && <p>Admin</p>}
                      {held.map(({ role, seriesCode }) => (
                        <p key={role + seriesCode}>
                          {ROLE_LABELS[role]}, {seriesCode} Series
                        </p>
                      ))}
                    </div>
                  </div>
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
                        className="grid w-56 gap-1 p-2 [&_button]:w-full [&_button]:justify-start [&_button]:gap-2 [&_button]:px-3"
                      >
                        {roll !== administrator && (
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
                          <>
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
                            <RollReview
                              id={account.id}
                              approved
                              hasRole={held.length > 0}
                            />
                          </>
                        )}
                      </PopoverContent>
                    </Popover>
                  )}
                  {!admin && account && (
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
            {approved.length ? "No matching users." : "No accounts yet."}
          </p>
        )}
      </section>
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
    </>
  );
}
