"use client";
import { useState, type ReactNode } from "react";
import { KeyRound, LogIn, ShieldCheck, UserPlus } from "lucide-react";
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
import PersonCard from "@/components/shared/person-card";
import PersonDetails from "@/components/shared/person-details";
import TeacherAvatar from "@/components/schedule/teacher-avatar";
import { ROLE_LABELS } from "@/constants";
import { cn } from "@/lib/utils";
import AssignRole from "@/components/admin/assign-role";
import { resetRollPassword } from "@/lib/roll-actions";
import { isWaiting } from "@/lib/roll-rules";
import type { OpenSale } from "@/lib/notes/buyers";
import { listed } from "@/lib/schedule/names";
import type { RoleAssignment } from "@/lib/schedule/types";
import type { RegisteredUser } from "@/lib/student-directory";
import RollReview from "./roll-review";

function signIn(user: RegisteredUser) {
  if (!user.account) return "Google";
  return user.google ? "Google and roll login" : "Roll login";
}

export default function Users({
  users,
  roles,
  sales = [],
  series: seriesCodes,
  administrator,
  incomplete,
  admin,
  me,
  children,
}: {
  users: RegisteredUser[];
  roles: RoleAssignment[];
  /** Paid notes of students who have only a roll login. */
  sales?: OpenSale[];
  series: string[];
  administrator: string | null;
  incomplete: boolean;
  admin: boolean;
  /** The roll number of whoever is looking. */
  me: string;
  /** Who runs each series. It sits beside the accounts on wide screens. */
  children?: ReactNode;
}) {
  const [search, setSearch] = useState("");
  const [series, setSeries] = useState("");
  const [target, setTarget] = useState<RegisteredUser | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [opened, setOpened] = useState("");
  const pending = users.filter(isWaiting);
  const known = users.filter((user) => !isWaiting(user));
  const words = search.trim().toLowerCase();
  const found = known.filter((user) =>
    (user.name + " " + user.roll).toLowerCase().includes(words),
  );
  const rows = found.filter((user) => user.roll.startsWith(series));
  const codes = [...new Set(known.map((user) => user.roll.slice(0, 2)))]
    .sort()
    .reverse();
  const rolesOf = (roll: string) => [
    ...new Set(
      roles
        .filter((held) => held.roll === roll)
        .map(({ role }) => ROLE_LABELS[role].toLowerCase()),
    ),
  ];
  return (
    <div
      className={cn(
        "grid gap-10",
        children &&
          "xl:grid-cols-[minmax(0,1fr)_18rem] xl:grid-rows-[auto_1fr] xl:gap-x-8",
      )}
    >
      {incomplete && (
        <p role="status" className="text-warning col-span-full text-sm">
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
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))] gap-3">
            {pending.map((user) => (
              <li
                key={user.roll}
                className="border-dash flex flex-col gap-4 rounded-xl border border-dashed p-4"
              >
                <div className="flex items-center gap-3">
                  <TeacherAvatar
                    size="md"
                    name={user.name}
                    photo={user.image ?? undefined}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-semibold wrap-anywhere">
                      {user.name}
                    </p>
                    <p className="text-muted-foreground text-sm tabular-nums">
                      {user.roll}
                    </p>
                  </div>
                </div>
                {user.account?.shared && (
                  <p className="text-sm">
                    Another account used this roll before. Approving opens its
                    marks and messages, so make sure it is the same student.
                  </p>
                )}
                {!user.google && !!rolesOf(user.roll).length && (
                  <p className="text-sm">
                    This roll is still {listed(rolesOf(user.roll))}. Approving
                    gives this student that role.
                  </p>
                )}
                <RollReview
                  user={user}
                  admin={admin}
                  own={user.roll === me}
                  roles={rolesOf(user.roll)}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
      {children && (
        <div className="xl:col-start-2 xl:row-span-2 xl:row-start-1">
          {children}
        </div>
      )}
      <section
        aria-labelledby="users-title"
        className="flex min-w-0 flex-col gap-4 xl:col-start-1"
      >
        <h2 id="users-title" className="text-section">
          Everyone with an account
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Input
            aria-label="Search users"
            type="search"
            className="sm:w-72"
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
        </div>
        {notice && (
          <p role="status" className="text-primary text-sm">
            {notice}
          </p>
        )}
        {rows.length ? (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))] gap-3">
            {rows.map((user) => (
              <li key={user.roll} className="min-w-0">
                {renderUser(user)}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground border-line border-y py-6 text-base">
            {known.length ? "No matching users." : "No accounts yet."}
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
              aria-describedby="password-rule"
            />
            <p id="password-rule" className="text-muted-foreground text-sm">
              At least 4 characters.
            </p>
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
    </div>
  );

  function renderUser(user: RegisteredUser) {
    const { roll, account } = user;
    const revoked = account?.approved === false;
    const held = roles.filter((role) => role.roll === roll);
    const duties = [
      ...(roll === administrator ? ["Admin"] : []),
      ...held.map(
        ({ role, seriesCode }) =>
          ROLE_LABELS[role] + ", " + seriesCode + " Series",
      ),
    ];
    return (
      <PersonCard
        name={user.name}
        photo={user.image}
        unfinished={revoked}
        detail={
          <>
            {roll}
            {revoked && <span className="block">Approval taken away</span>}
            {duties.map((duty) => (
              <span key={duty} className="text-ink block font-medium">
                {duty.split(", ")[0]}
              </span>
            ))}
          </>
        }
        open={opened === roll}
        onOpenChange={(open) => setOpened(open ? roll : "")}
      >
        <PersonDetails
          lines={[
            { icon: LogIn, label: "Signs in with", text: signIn(user) },
            {
              icon: ShieldCheck,
              label: "Role",
              text: duties.join(". ") || "Student",
            },
          ]}
        />
        <div className="grid gap-2 empty:hidden [&_button]:w-full">
          {admin && roll !== administrator && (
            <AssignRole
              users={users}
              series={seriesCodes}
              roll={roll}
              onAssigned={(message) => {
                setOpened("");
                setNotice(message);
              }}
            >
              <Button variant="outline">
                <UserPlus aria-hidden /> Assign role
              </Button>
            </AssignRole>
          )}
          {admin && account && (
            <Button
              variant="outline"
              onClick={() => {
                setOpened("");
                setNotice("");
                setError("");
                setTarget(user);
              }}
            >
              <KeyRound aria-hidden /> Reset password
            </Button>
          )}
          <RollReview
            user={user}
            admin={admin}
            own={roll === me}
            roles={rolesOf(roll)}
            sales={sales.filter((sale) => sale.roll === roll)}
            onDeleted={() => {
              setOpened("");
              setNotice(`The account of ${user.name} (${roll}) was deleted.`);
            }}
          />
        </div>
      </PersonCard>
    );
  }
}
