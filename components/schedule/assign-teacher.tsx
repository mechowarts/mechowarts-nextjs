"use client";

import { UserPlus } from "lucide-react";
import { useState } from "react";

import type { DirectoryEntry } from "@/components/admin/teacher-directory";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { findTeacher, similarTeachers, tidy } from "@/lib/schedule/names";

/** Picks a teacher from the directory. A name it doesn't know is asked about. */
export default function AssignTeacher({
  id,
  directory,
  replaces,
  pending,
  onAssign,
  onCancel,
}: {
  id: string;
  directory: DirectoryEntry[];
  /** The teacher whose classes and tests the new one takes over. */
  replaces?: string;
  pending: boolean;
  onAssign: (name: string, isNew: boolean, done: () => void) => void;
  onCancel: () => void;
}) {
  const [text, setText] = useState("");
  /** The name that was sent although no teacher has it. */
  const [unknown, setUnknown] = useState("");
  const assign = (name: string, isNew = false) =>
    onAssign(name, isNew, () => {
      setText("");
      setUnknown("");
    });
  const similar = unknown ? similarTeachers(directory, unknown) : [];
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        const known = findTeacher(directory, text);
        if (known) return assign(known.name);
        setUnknown(tidy(text));
      }}
    >
      <Label htmlFor={id}>
        {replaces
          ? `Replace ${replaces} on this course, with all classes and tests`
          : "Assign a teacher"}
      </Label>
      <div className="flex flex-wrap gap-2">
        <Input
          id={id}
          list="teachers"
          required
          maxLength={160}
          className="max-w-sm"
          placeholder="Search by name"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setUnknown("");
          }}
        />
        <Button size="sm" variant="secondary" disabled={pending}>
          {replaces ? "Replace teacher" : "Assign"}
        </Button>
        {replaces && (
          <Button size="sm" variant="ghost" type="button" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
      {unknown && (
        <div role="status" className="flex flex-col items-start gap-2">
          <p>
            {unknown} is not in the teacher list.
            {similar.length > 0 && " Did you mean one of these?"}
          </p>
          {similar.map(({ name, fullName }) => (
            <Button
              key={name}
              size="sm"
              type="button"
              variant="outline"
              className="h-auto min-h-10 max-w-full py-2 text-left whitespace-normal"
              disabled={pending}
              onClick={() => assign(name)}
            >
              {fullName && fullName !== name ? `${fullName} (${name})` : name}
            </Button>
          ))}
          <Button
            size="sm"
            type="button"
            variant={similar.length ? "ghost" : "outline"}
            className="h-auto min-h-10 max-w-full py-2 text-left whitespace-normal"
            disabled={pending}
            onClick={() => assign(unknown, true)}
          >
            <UserPlus aria-hidden />
            Add {unknown} as a new teacher
          </Button>
        </div>
      )}
    </form>
  );
}
