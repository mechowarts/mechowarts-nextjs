"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import faculty from "@/data/ruet-faculty.json";
import { ExternalLink, Pencil } from "lucide-react";
import { useState } from "react";
import Choice from "@/components/shared/choice";
import PageHeader from "@/components/shared/page-header";
import TeacherAvatar from "@/components/schedule/teacher-avatar";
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

  const rows = directory.filter((t) =>
    [t.name, t.fullName, profiles.get(t.ruetProfile ?? "")?.department]
      .join(" ")
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );
  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        title="Teachers"
        detail="Names and RUET profiles used on every course and class."
        actions={
          <Button asChild variant="outline">
            <a
              href="https://www.ruet.ac.bd/teacher_list"
              target="_blank"
              rel="noopener noreferrer"
            >
              RUET faculty list <ExternalLink aria-hidden />
            </a>
          </Button>
        }
      />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Input
          type="search"
          aria-label="Search teachers"
          placeholder="Name, initials or department"
          className="sm:max-w-md"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <p className="text-muted-foreground text-sm" role="status">
          {rows.length
            ? rows.length + " of " + directory.length + " teachers"
            : "No matching teachers. Try a name or department."}
        </p>
      </div>
      <ul className="border-line grid border-b lg:grid-cols-2 lg:gap-x-12">
        {rows.map((t) => {
          const profile = profiles.get(t.ruetProfile ?? "");
          return (
            <li
              className="border-line flex items-center gap-3 border-t py-3 [&_[data-slot=avatar]]:size-12"
              key={t.name}
            >
              <TeacherAvatar
                name={t.fullName || t.name}
                photo={profile?.photo}
              />
              <div className="min-w-0 flex-1">
                <p className="text-base font-semibold">
                  {profile ? (
                    <a
                      className="hover:underline"
                      href={profile.profile}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {t.fullName || t.name}
                    </a>
                  ) : (
                    t.fullName || t.name
                  )}
                </p>
                <p className="text-muted-foreground text-sm">
                  {t.fullName && t.fullName !== t.name && t.name + " · "}
                  {profile
                    ? profile.designation + ", " + profile.department
                    : "No RUET profile chosen"}
                </p>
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
                        <Choice
                          id="teacher-profile"
                          name="profile"
                          label="RUET profile"
                          className="w-full"
                          defaultValue={t.ruetProfile ?? ""}
                          options={[
                            ["", "Not chosen"],
                            ...faculty.map(
                              (p) =>
                                [
                                  p.profile,
                                  p.fullName + " · " + p.department,
                                ] as const,
                            ),
                          ]}
                        />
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
                  size="icon"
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
