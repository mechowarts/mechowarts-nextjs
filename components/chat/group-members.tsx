import { useState } from "react";
import { LogOut, UserPlus } from "lucide-react";
import ConfirmAction from "@/components/shared/confirm-action";
import TeacherAvatar from "@/components/schedule/teacher-avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { addMembers, leaveGroup } from "@/lib/chat/actions";
import type { ChatRoom, Person } from "@/lib/chat/model";
import PickPeople from "./pick-people";

/** Who is in a private group, with the ways in and out of it. */
export default function GroupMembers({
  me,
  room,
  people,
  added,
  left,
}: {
  me: string;
  room: ChatRoom;
  people: Map<string, Person>;
  added: (rolls: string[]) => void;
  left: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [chosen, setChosen] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const count = room.members.length;

  async function change(
    action: () => Promise<{ ok: true } | { error: string }>,
    done: () => void,
  ) {
    setBusy(true);
    setError("");
    const result = await action().catch(() => ({
      error: "That did not work. Check your connection and try again.",
    }));
    setBusy(false);
    if ("error" in result) return setError(result.error);
    setOpen(false);
    setChosen(null);
    done();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (busy) return;
        setOpen(next);
        setChosen(null);
        setError("");
      }}
    >
      <DialogTrigger asChild>
        <button
          type="button"
          className="text-action text-sm hover:underline max-lg:-my-3 max-lg:py-3"
        >
          {count === 1 ? "Only you" : count + " members"}
        </button>
      </DialogTrigger>
      <DialogContent className="overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{room.name}</DialogTitle>
          <DialogDescription>
            {chosen
              ? "Whoever you add can read everything that was written here before."
              : "Only the people below can read this chat."}
          </DialogDescription>
        </DialogHeader>
        {chosen ? (
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (!busy)
                void change(
                  () =>
                    addMembers({
                      group: room.roll,
                      members: chosen,
                      expectedRoll: me,
                    }),
                  () => added(chosen),
                );
            }}
          >
            <PickPeople
              people={[...people.values()].filter(
                (p) => !room.members.includes(p.roll),
              )}
              chosen={chosen}
              onChange={setChosen}
            />
            <Button disabled={busy || !chosen.length}>
              {busy ? "Adding…" : "Add to the group"}
            </Button>
          </form>
        ) : (
          <>
            <ul className="flex max-h-[48dvh] flex-col gap-1 overflow-y-auto">
              {room.members.map((roll) => {
                const person = people.get(roll);
                return (
                  <li key={roll} className="flex items-center gap-3 py-1.5">
                    <TeacherAvatar
                      size="md"
                      name={person?.name ?? roll}
                      photo={person?.image ?? undefined}
                    />
                    <span className="min-w-0 flex-1 text-base wrap-anywhere">
                      {roll === me ? "You" : (person?.name ?? roll)}
                      <span className="text-muted-foreground block text-sm tabular-nums">
                        {roll}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => setChosen([])}>
                <UserPlus aria-hidden /> Add students
              </Button>
              <ConfirmAction
                title={"Leave " + room.name + "?"}
                description={
                  count === 1
                    ? "You are the last one in it, so nobody can read it after you leave."
                    : "What you wrote stays. To come back, someone in the group has to add you."
                }
                confirm="Leave group"
                onConfirm={() =>
                  void change(
                    () => leaveGroup({ group: room.roll, expectedRoll: me }),
                    left,
                  )
                }
              >
                <Button variant="ghost" className="text-danger" disabled={busy}>
                  <LogOut aria-hidden /> {busy ? "Leaving…" : "Leave group"}
                </Button>
              </ConfirmAction>
            </div>
          </>
        )}
        {error && (
          <p role="alert" className="text-danger text-sm">
            {error}
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
