"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import faculty from "@/data/ruet-faculty.json";
import Image from "next/image";
import { ExternalLink, Pencil } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateTeacherProfileAction } from "@/lib/schedule/actions";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";

export type DirectoryEntry = {
  name: string;
  fullName: string | null;
  version: number;
  ruetProfile?: string | null;
};

const profiles = new Map(faculty.map((p) => [p.profile, p]));
export default function TeacherDirectory({
  directory,
  canEdit,
}: {
  directory: DirectoryEntry[];
  canEdit: boolean;
}) {
  const [editing, setEditing] = useState("");
  const action = useScheduleAction();
  const [search, setSearch] = useState("");
  const [failed, setFailed] = useState<string[]>([]);

  const rows = directory.filter((t) =>
    [t.name, t.fullName, profiles.get(t.ruetProfile ?? "")?.department]
      .join(" ")
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Input
          type="search"
          aria-label="Search teachers"
          placeholder="Name, initials or department"
          className="bg-card max-w-xs"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <a
          className="text-primary inline-flex items-center gap-1 text-xs hover:underline"
          href="https://www.ruet.ac.bd/teacher_list"
          target="_blank"
          rel="noopener noreferrer"
        >
          RUET faculty directory <ExternalLink size={14} />
        </a>
      </div>

      <p className="text-muted-foreground text-sm" role="status">
        {rows.length
          ? rows.length + " of " + directory.length + " teachers"
          : "No matching teachers. Try a name or department."}
      </p>
      <ul className="bg-card grid overflow-hidden rounded-xl border lg:grid-cols-2">
        {rows.map((t) => {
          const profile = profiles.get(t.ruetProfile ?? "");
          return (
            <li
              className="bg-card flex items-start gap-3 border-b p-4 lg:odd:border-r"
              key={t.name}
            >
              {profile && !failed.includes(profile.photo) ? (
                <Image
                  src={profile.photo}
                  alt=""
                  width={68}
                  height={80}
                  unoptimized
                  referrerPolicy="no-referrer"
                  onError={() => setFailed((f) => [...f, profile.photo])}
                  className="h-14 w-12 rounded-lg object-cover object-top"
                />
              ) : (
                <span className="bg-secondary text-secondary-foreground flex h-14 w-12 shrink-0 items-center justify-center rounded-lg text-center text-xs font-semibold">
                  {t.name}
                </span>
              )}
              <div className="min-w-0 flex-1 space-y-1 text-sm">
                <p className="font-semibold">{t.fullName || t.name}</p>
                <p className="text-muted-foreground text-xs">
                  {t.name} ·{" "}
                  {profile
                    ? profile.designation + " · " + profile.department
                    : "Profile unconfirmed"}
                </p>
                {profile && (
                  <a
                    className="text-primary text-xs font-medium hover:underline"
                    href={profile.profile}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    RUET profile ↗
                  </a>
                )}
                {editing === t.name && (
                  <Dialog
                    open
                    onOpenChange={(open) => {
                      if (!open && !action.pending) setEditing("");
                    }}
                  >
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Edit {t.name}</DialogTitle>
                        <DialogDescription>
                          Update this teacher across all series.
                        </DialogDescription>
                      </DialogHeader>
                      <ActionError error={action.error} />
                      <form
                        className="grid gap-2 pt-2"
                        onSubmit={(e) => {
                          e.preventDefault();
                          const form = new FormData(e.currentTarget);
                          void action.run(
                            () =>
                              updateTeacherProfileAction({
                                name: t.name,
                                fullName: String(form.get("fullName")),
                                ruetProfile:
                                  String(form.get("profile")) || null,
                                expectedVersion: t.version,
                              }),
                            () => setEditing(""),
                          );
                        }}
                      >
                        <label htmlFor="teacher-name">Full name</label>
                        <Input
                          id="teacher-name"
                          name="fullName"
                          required
                          aria-label={"Full name for " + t.name}
                          defaultValue={t.fullName ?? ""}
                          maxLength={160}
                        />
                        <label htmlFor="teacher-profile">RUET profile</label>
                        <select
                          id="teacher-profile"
                          aria-label="RUET profile"
                          className="bg-card w-full min-w-0 rounded-md border p-2"
                          name="profile"
                          defaultValue={t.ruetProfile ?? ""}
                        >
                          <option value="">Unconfirmed</option>
                          {faculty.map((p) => (
                            <option key={p.profile} value={p.profile}>
                              {p.fullName} · {p.department}
                            </option>
                          ))}
                        </select>
                        <div className="flex gap-1">
                          <Button size="sm" disabled={action.pending}>
                            Save
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => setEditing("")}
                          >
                            Cancel
                          </Button>
                        </div>
                      </form>
                    </DialogContent>
                  </Dialog>
                )}
              </div>
              {canEdit && editing !== t.name && (
                <Button
                  size="icon-sm"
                  variant="ghost"
                  onClick={() => {
                    action.setError(null);
                    setEditing(t.name);
                  }}
                  aria-label={"Edit " + t.name}
                >
                  <Pencil />
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
