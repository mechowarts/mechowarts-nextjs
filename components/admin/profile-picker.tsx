"use client";

import { Check, ChevronsUpDown } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import faculty from "@/data/ruet-faculty.json";

/** Picks one of the RUET profiles by name or department, inside a form. */
export default function ProfilePicker({
  id,
  name,
  defaultValue,
}: {
  id: string;
  name: string;
  defaultValue: string;
}) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(defaultValue);
  const [search, setSearch] = useState("");
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const found = faculty.filter((person) => {
    const text = `${person.fullName} ${person.department}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
  const chosen = faculty.find(({ profile }) => profile === value);
  function choose(profile: string) {
    setValue(profile);
    setOpen(false);
  }
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setSearch("");
      }}
    >
      <input type="hidden" name={name} value={value} />
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          className="w-full min-w-0 justify-between"
        >
          <span className="truncate">
            {chosen
              ? `${chosen.fullName} · ${chosen.department}`
              : "Not chosen"}
          </span>
          <ChevronsUpDown aria-hidden />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[var(--radix-popover-trigger-width)] gap-2 p-2"
      >
        <Input
          type="search"
          aria-label="Search RUET profiles"
          placeholder="Name or department"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={(event) => {
            // Enter would save the form this is in.
            if (event.key === "Enter") event.preventDefault();
          }}
        />
        <div className="flex max-h-64 flex-col overflow-y-auto">
          {!words.length && (
            <Option selected={!value} onClick={() => choose("")}>
              Not chosen
            </Option>
          )}
          {found.map((person) => (
            <Option
              key={person.profile}
              selected={person.profile === value}
              onClick={() => choose(person.profile)}
            >
              {person.fullName}
              <span className="text-muted-foreground block text-sm">
                {person.department}
              </span>
            </Option>
          ))}
          {!found.length && (
            <p role="status" className="text-muted-foreground p-2 text-sm">
              Nobody has this name or department.
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function Option({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      aria-pressed={selected}
      className="h-auto min-h-10 shrink-0 justify-between py-1.5 text-left whitespace-normal"
      onClick={onClick}
    >
      <span>{children}</span>
      {selected && <Check aria-hidden />}
    </Button>
  );
}
