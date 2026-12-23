"use client";
import { useState } from "react";
import { KeyRound } from "lucide-react";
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
import { resetRollPassword } from "@/lib/roll-actions";
import RollReview from "./roll-review";
type Account = {
  id: string;
  name: string;
  roll: string;
  series: string;
  approved: boolean;
};
export default function Users({
  accounts,
  admin,
}: {
  accounts: Account[];
  admin: boolean;
}) {
  const [search, setSearch] = useState("");
  const [series, setSeries] = useState("");
  const [status, setStatus] = useState("");
  const [target, setTarget] = useState<Account | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const matches = accounts.filter(
    (a) =>
      (!series || series === a.series) &&
      (a.name + " " + a.roll)
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  const pending = matches.filter((a) => !a.approved);
  const approved = matches.filter((a) => a.approved);
  const rows =
    status === "pending"
      ? pending
      : status === "approved"
        ? approved
        : [...pending, ...approved];
  return (
    <section className="mx-auto max-w-5xl space-y-4">
      <h2 className="font-semibold">Roll accounts</h2>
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
          {Array.from(new Set(accounts.map((a) => a.series))).map((s) => (
            <option key={s} value={s}>
              {s} Series
            </option>
          ))}
        </select>
        <select
          aria-label="Approval status"
          className="bg-card border-input min-w-0 rounded-md border p-2 text-sm"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All accounts ({matches.length})</option>
          <option value="pending">Pending ({pending.length})</option>
          <option value="approved">Approved ({approved.length})</option>
        </select>
      </div>
      {(search || series || status) && (
        <div className="flex items-center gap-2">
          <p role="status" className="text-muted-foreground text-sm">
            {rows.length} of {accounts.length} accounts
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
          {rows.map((a) => (
            <li
              key={a.id}
              className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm"
            >
              <div className="min-w-32 flex-1">
                <p className="font-semibold break-words">{a.name}</p>
                <p className="text-muted-foreground tabular-nums">{a.roll}</p>
              </div>
              <Badge variant={a.approved ? "secondary" : "outline"}>
                {a.approved ? "Approved" : "Pending"}
              </Badge>
              <div className="flex flex-wrap items-center gap-2 max-sm:w-full">
                {admin && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setNotice("");
                      setError("");
                      setTarget(a);
                    }}
                  >
                    <KeyRound />
                    Reset password
                  </Button>
                )}
                <RollReview id={a.id} approved={a.approved} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground rounded-xl border border-dashed p-8 text-center text-sm">
          {accounts.length ? "No matching accounts." : "No roll accounts yet."}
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
            <input type="hidden" name="id" value={target?.id ?? ""} />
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
