import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { Person } from "@/lib/chat/model";

/** Search students and tick the ones to add. */
export default function PickPeople({
  people,
  chosen,
  onChange,
}: {
  people: Person[];
  chosen: string[];
  onChange: (rolls: string[]) => void;
}) {
  const [search, setSearch] = useState("");
  const words = search.trim().toLowerCase();
  return (
    <>
      <Field>
        <FieldLabel htmlFor="member-search">
          Add students · {chosen.length} selected
        </FieldLabel>
        <Input
          id="member-search"
          placeholder="Name or roll"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </Field>
      <div className="max-h-[32dvh] overflow-auto">
        {people
          .filter((p) => (p.name + " " + p.roll).toLowerCase().includes(words))
          .map((p) => (
            <label
              key={p.roll}
              className="hover:bg-muted flex min-h-11 items-center gap-3 rounded-lg p-2 text-sm"
            >
              <Checkbox
                checked={chosen.includes(p.roll)}
                onCheckedChange={(v) =>
                  onChange(
                    v
                      ? [...chosen, p.roll]
                      : chosen.filter((roll) => roll !== p.roll),
                  )
                }
              />
              <span className="min-w-0 wrap-anywhere">{p.name}</span>
              <span className="text-muted-foreground ml-auto">{p.roll}</span>
            </label>
          ))}
        <p className="text-muted-foreground hidden text-sm only:block">
          No students found.
        </p>
      </div>
    </>
  );
}
