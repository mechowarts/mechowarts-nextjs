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
import { createGroup } from "@/lib/chat/actions";
import type { ChatRoom, Person } from "@/lib/chat/model";
import PickPeople from "./pick-people";

export default function NewGroup({
  me,
  people,
  created,
}: {
  me: string;
  people: Person[];
  created: (group: ChatRoom) => void;
}) {
  const [open, setOpen] = useState(false),
    [name, setName] = useState(""),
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
          <PickPeople
            people={people.filter((p) => p.roll !== me)}
            chosen={members}
            onChange={setMembers}
          />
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
