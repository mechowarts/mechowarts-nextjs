"use client";

import { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { TeacherView } from "@/lib/schedule/types";
import TeacherNames from "./teacher-names";

export default function MeetingTeacherPicker({
  id,
  teachers,
  value,
  onChange,
  optional = false,
}: {
  id: string;
  teachers: TeacherView[];
  value: string;
  onChange: (id: string) => void;
  optional?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  // A paper timetable only has their letters.
  const options = teachers.filter((t) =>
    `${t.teacherName} ${t.shortName ?? ""}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const selected = teachers.find((t) => t.id === value);
  function choose(id: string) {
    onChange(id);
    setOpen(false);
    setQuery("");
  }
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setQuery("");
      }}
    >
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          className="w-full justify-between"
          disabled={!teachers.length}
        >
          {selected ? (
            <TeacherNames teachers={[selected]} className="flex-nowrap" />
          ) : (
            <span>{optional ? "None" : "Choose teacher"}</span>
          )}
          <ChevronsUpDown aria-hidden />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[var(--radix-popover-trigger-width)] gap-2 p-2"
      >
        <Input
          type="search"
          placeholder="Search teachers"
          aria-label="Search teachers"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className="flex max-h-48 flex-col overflow-y-auto">
          {optional && !query && (
            <Button
              type="button"
              variant="ghost"
              className="justify-start"
              onClick={() => choose("")}
            >
              None
            </Button>
          )}
          {options.map((t) => (
            <Button
              key={t.id}
              type="button"
              variant="ghost"
              className="justify-between"
              onClick={() => choose(t.id)}
            >
              <TeacherNames teachers={[t]} />
              {value === t.id && <Check aria-hidden />}
            </Button>
          ))}
          {!options.length && (
            <p role="status" className="text-muted-foreground p-2 text-sm">
              No matching teachers
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
