import { useState } from "react";
import { UsersRound } from "lucide-react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel } from "@/components/ui/field";
import { Checkbox } from "@/components/ui/checkbox";
import { createGroup } from "@/lib/chat/actions";
import type { Person } from "@/lib/chat/model";

export default function NewGroup({
  me,
  people,
  created,
}: {
  me: string;
  people: Person[];
  created: (group: { roll: string; name: string }) => void;
}) {
  const [open, setOpen] = useState(false),
    [name, setName] = useState(""),
    [search, setSearch] = useState(""),
    [members, setMembers] = useState<string[]>([]),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(false);
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!busy) setOpen(v);
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          data-guide="new-group"
          className="my-1 w-full justify-start"
        >
          <UsersRound />
          New group
        </Button>
      </DialogTrigger>
      <DialogContent className="overflow-y-auto">
        <DialogHeader>
          <DialogTitle>New group</DialogTitle>
          <DialogDescription>
            Only you and the students you select can read this chat.
          </DialogDescription>
        </DialogHeader>
        <form
          className="flex flex-col gap-4"
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            setBusy(true);
            setError(false);
            try {
              created(await createGroup({ name, members, expectedRoll: me }));
              setOpen(false);
              setMembers([]);
              setSearch("");
              setName("");
            } catch {
              setError(true);
            } finally {
              setBusy(false);
            }
          }}
        >
          <Field>
            <FieldLabel htmlFor="group-name">Group name</FieldLabel>
            <Input
              id="group-name"
              required
              maxLength={64}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="member-search">
              Add students · {members.length} selected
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
              .filter(
                (p) =>
                  p.roll !== me &&
                  (p.name + " " + p.roll)
                    .toLowerCase()
                    .includes(search.trim().toLowerCase()),
              )
              .map((p) => (
                <label
                  key={p.roll}
                  className="hover:bg-muted flex items-center gap-3 rounded-lg p-2 text-sm"
                >
                  <Checkbox
                    checked={members.includes(p.roll)}
                    onCheckedChange={(v) =>
                      setMembers((old) =>
                        v ? [...old, p.roll] : old.filter((r) => r !== p.roll),
                      )
                    }
                  />
                  {p.name}
                  <span className="text-muted-foreground ml-auto">
                    {p.roll}
                  </span>
                </label>
              ))}
            <p className="text-muted-foreground hidden text-sm only:block">
              No students found.
            </p>
          </div>
          {error && (
            <p role="alert">
              Couldn’t create the group. Check your members and try again.
            </p>
          )}
          <Button disabled={busy || !members.length || !name.trim()}>
            {busy ? "Creating…" : "Create group"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
