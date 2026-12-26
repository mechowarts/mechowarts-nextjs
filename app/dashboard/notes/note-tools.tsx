"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import ConfirmAction from "@/components/shared/confirm-action";
import { useAskFirst } from "@/components/shared/use-ask-first";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  decidePayment,
  finishPages,
  publishNote,
  removeNote,
  sendPayment,
} from "@/lib/notes/actions";
import type { NoteView, OwnNotes } from "@/lib/notes/data";
import {
  allThere,
  MOST_PAGES,
  NOTES,
  pagesText,
  taka,
  whoToAsk,
} from "@/lib/notes/words";
import { counted } from "@/lib/schedule/names";
import { sendPages, type Progress } from "./make-pages";
import NoteForm, { type NoteFormChoices } from "./note-form";
import Reader from "./reader";

/** Edit and delete, for the owner. The administrator can only delete. */
export function OwnerTools({
  note,
  form,
}: {
  note: NoteView;
  form: NoteFormChoices;
}) {
  const action = useScheduleAction();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ask = useAskFirst(open, setOpen);
  return (
    <>
      {note.mine && (
        <Sheet open={open} onOpenChange={ask.onOpenChange}>
          <SheetTrigger asChild>
            <Button variant="outline">Edit</Button>
          </SheetTrigger>
          <SheetContent
            className="overflow-y-auto sm:max-w-xl"
            onChange={ask.onChange}
          >
            {ask.question}
            <SheetHeader>
              <SheetTitle>Edit your notes</SheetTitle>
              <SheetDescription>
                {note.price === null
                  ? "Everyone sees the changes right away."
                  : "The pages stay the same after they are published."}
              </SheetDescription>
            </SheetHeader>
            <div className="px-6 pb-6">
              <NoteForm {...form} note={note} onDone={() => setOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>
      )}
      {note.state !== "archived" && (
        <ConfirmAction
          title="Delete these notes?"
          description={
            (note.price === null
              ? `They leave the list. ${note.mine ? "Your" : "The"} files on Google Drive stay as they are.`
              : note.mine
                ? "If someone has paid for them, they are only taken off sale, and those students keep them. Otherwise the pages are deleted for good."
                : "The pages are deleted for good." + whoLoses(note)) +
            (note.mine
              ? ""
              : ` The bell tells ${note.buyers.paid + note.buyers.waiting ? "them and " : ""}${note.owner.name} about it.`)
          }
          confirm="Delete"
          onConfirm={() =>
            void action.run(
              () => removeNote(note.id),
              (result) =>
                !result?.kept &&
                router.replace(note.mine ? NOTES + "?view=yours" : NOTES),
            )
          }
        >
          <Button
            variant="ghost"
            className="text-danger"
            disabled={action.pending}
          >
            Delete
          </Button>
        </ConfirmAction>
      )}
      <ActionError error={action.error} />
    </>
  );
}

/** What deleting a paid note takes from the students who sent money for it. */
function whoLoses({ buyers: { paid, waiting } }: NoteView) {
  if (!paid && !waiting) return " Nobody has paid for them.";
  return (
    (paid
      ? ` ${counted(paid, "student")} bought them and will lose them.`
      : "") +
    (waiting
      ? ` ${counted(waiting, "student")} paid and still ${waiting === 1 ? "waits" : "wait"} for an answer.`
      : "")
  );
}

/** Where the owner adds the pages, looks at them, and puts them on sale. */
export function Draft({ note }: { note: NoteView }) {
  const action = useScheduleAction();
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [round, setRound] = useState(0);
  const [sent, setSent] = useState<Progress | "opening" | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  // A file that was cut off half way leaves pages without the first one.
  const whole = allThere(note.pages);
  const count = whole ? note.pages.length : 0;
  const busy = !!sent || action.pending;

  const publish = (pages: number) =>
    action.run(
      () => publishNote({ id: note.id, pages }),
      // The top of the page now says that it is on sale.
      () => document.getElementById("main")?.scrollTo?.({ top: 0 }),
    );

  async function choose(files: File[]) {
    if (!files.length) return;
    setProblem(null);
    setSent("opening");
    const result = await sendPages(note.id, files, setSent);
    if ("error" in result) {
      setProblem(result.error);
      // Once the sending has started, the pages of an earlier file are gone.
      router.refresh();
    } else
      await action.run(() => finishPages({ id: note.id, pages: result.pages }));
    // The pages have new pictures behind the same numbers.
    setRound((n) => n + 1);
    setSent(null);
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="border-line flex flex-col items-start gap-4 border-y py-6">
        <h2 className="text-section">
          {count ? `Look through your ${pagesText(count)}` : "Add the pages"}
        </h2>
        <p className="text-muted-foreground max-w-prose text-base">
          {count
            ? "This is what students get after they pay. Everyone can see the first page. The button to publish comes after the last one."
            : `Choose a PDF, or photos in the right order. Up to ${MOST_PAGES} pages. Your file stays on this device, and only pictures of its pages are sent.`}
        </p>
        <input
          ref={input}
          type="file"
          accept="application/pdf,image/jpeg,image/png,image/webp"
          multiple
          hidden
          onChange={(event) => {
            const files = [...(event.target.files ?? [])];
            event.target.value = "";
            void choose(files);
          }}
        />
        {sent ? (
          <div className="grid w-full max-w-sm gap-2">
            <p role="status" className="text-base tabular-nums">
              {sent === "opening"
                ? "Opening your file…"
                : `${sent.step} ${sent.done} of ${pagesText(sent.count)}`}
            </p>
            <div
              role="progressbar"
              aria-label="Pages done"
              aria-valuemin={0}
              aria-valuemax={sent === "opening" ? undefined : sent.count}
              aria-valuenow={sent === "opening" ? undefined : sent.done}
              className="bg-steel h-2 overflow-hidden rounded-xs"
            >
              <div
                className="bg-action h-full transition-[width] duration-300"
                style={{
                  width:
                    sent === "opening"
                      ? 0
                      : (sent.done * 100) / sent.count + "%",
                }}
              />
            </div>
            <p className="text-muted-foreground text-sm">
              Keep this page open until it is done.
            </p>
          </div>
        ) : (
          <Button
            variant={count ? "outline" : "default"}
            disabled={busy}
            onClick={() => input.current?.click()}
          >
            <Upload aria-hidden />
            {count ? "Choose another file" : "Choose a PDF or photos"}
          </Button>
        )}
        {!whole && !busy && !problem && (
          <p className="text-danger text-base">
            Not all the pages arrived. Choose the file again.
          </p>
        )}
        {problem && (
          <p role="alert" className="text-danger text-base">
            {problem}
          </p>
        )}
        {!count && <ActionError error={action.error} />}
      </section>
      {!!count && !sent && (
        <>
          <Reader
            key={round}
            id={note.id}
            title={note.title}
            pages={note.pages}
            total={count}
          />
          <section className="border-line flex flex-col items-start gap-4 border-y py-6">
            <h2 className="text-section">Is every page here and clear?</h2>
            <p className="text-muted-foreground max-w-prose text-base">
              That was the last of {pagesText(count)}. If one is missing or hard
              to read, choose another file at the top.
            </p>
            <ConfirmAction
              tone="default"
              title={`Publish ${pagesText(count)} for ${taka(note.price!)}?`}
              description="The pages can’t change after this."
              confirm="Publish"
              onConfirm={() => void publish(count)}
            >
              <Button disabled={busy}>Publish for {taka(note.price!)}</Button>
            </ConfirmAction>
            <ActionError error={action.error} />
          </section>
        </>
      )}
    </div>
  );
}

export function SellAgain({ id, pages }: { id: string; pages: number }) {
  const action = useScheduleAction();
  return (
    <div className="grid justify-items-start gap-3">
      <Button
        variant="outline"
        disabled={action.pending}
        onClick={() => void action.run(() => publishNote({ id, pages }))}
      >
        Put them back on sale
      </Button>
      <ActionError error={action.error} />
    </div>
  );
}

/** How to pay, and the transaction ID that proves it. */
export function Buy({ note }: { note: NoteView }) {
  const action = useScheduleAction();
  const field = useId();
  const state = note.purchase?.state;
  const onSale = note.state === "published";
  if (note.ownerAway) return <OwnerAway note={note} />;
  return (
    <section
      aria-labelledby={field}
      className="border-line flex flex-col gap-4 border-y py-6"
      data-guide="buy"
    >
      <h2 id={field} className="text-section">
        {state === "waiting"
          ? note.owner.name + " is checking your payment"
          : onSale
            ? `All ${pagesText(note.pages.length)} for ${taka(note.price!)}`
            : "These notes are not on sale any more"}
      </h2>
      {state === "refused" && (
        <p role="alert" className="text-danger text-base">
          {note.owner.name} did not find your payment. Check the transaction ID
          and send it again.
        </p>
      )}
      {state === "waiting" ? (
        <p className="text-muted-foreground max-w-prose text-base">
          The pages open here as soon as they confirm it. We will tell you in
          the bell.
        </p>
      ) : onSale ? (
        <ol className="max-w-prose list-decimal space-y-1 pl-5 text-base">
          <li>
            Send {taka(note.price!)} to{" "}
            <strong className="tabular-nums">{note.payTo}</strong> with bKash
            Send Money. It goes straight to {note.owner.name}.
          </li>
          <li>Write the transaction ID from the bKash message here.</li>
        </ol>
      ) : null}
      <form
        className="flex max-w-sm flex-col gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const reference = String(
            new FormData(event.currentTarget).get("reference"),
          );
          void action.run(() => sendPayment({ id: note.id, reference }));
        }}
      >
        <Label htmlFor={field + "reference"}>Transaction ID</Label>
        <div className="flex gap-2">
          <Input
            key={note.purchase?.reference}
            id={field + "reference"}
            name="reference"
            required
            minLength={8}
            maxLength={16}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            defaultValue={note.purchase?.reference}
            placeholder="BLP4X7K2QM"
          />
          <Button
            variant={state === "waiting" ? "outline" : "default"}
            disabled={action.pending}
          >
            {action.pending
              ? "Sending…"
              : state === "waiting"
                ? "Correct it"
                : "I have paid"}
          </Button>
        </div>
        <ActionError error={action.error} />
      </form>
      <p className="text-muted-foreground max-w-prose text-sm">
        Paid notes open only in the app, with your roll number across every
        page. They can’t be downloaded.
      </p>
    </section>
  );
}

/** The owner lost their login, so nobody could answer a payment. */
function OwnerAway({
  note: { id, owner, purchase },
}: {
  note: Pick<NoteView, "id" | "owner" | "purchase">;
}) {
  return (
    <section
      aria-labelledby={id}
      className="border-line grid gap-2 border-y py-6"
    >
      <h2 id={id} className="text-section">
        {!purchase
          ? "These notes can’t be bought now"
          : purchase.state === "waiting"
            ? "Your payment can’t be checked now"
            : "Your payment was not found"}
      </h2>
      <p className="text-muted-foreground max-w-prose text-base wrap-anywhere">
        {!purchase
          ? "Their owner can’t sign in at the moment, so nobody could confirm your payment. Please don’t send money for them."
          : (purchase.state === "waiting"
              ? `The owner can’t sign in at the moment. We keep your transaction ID ${purchase.reference}, and the pages open here once they confirm it. `
              : `The owner did not find transaction ID ${purchase.reference}, and can’t sign in at the moment to look again. `) +
            whoToAsk(owner.roll)}
      </p>
    </section>
  );
}

/** A payment the owner compares with their bKash. */
export function PaymentRow({
  payment: { noteId, title, buyer, price, reference },
}: {
  payment: OwnNotes["payments"][number];
}) {
  const action = useScheduleAction();
  const decide = (received: boolean) =>
    void action.run(() =>
      decidePayment({ id: noteId, buyer: buyer.roll, reference, received }),
    );
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4 lg:px-2">
      <div className="min-w-0 flex-1 basis-64 wrap-anywhere">
        <p className="text-base font-semibold">
          {taka(price)} from {buyer.name}
        </p>
        <p className="text-muted-foreground text-sm">
          {title} · Transaction ID{" "}
          <span className="text-ink font-medium tabular-nums">{reference}</span>
        </p>
      </div>
      <div className="flex gap-2">
        <ConfirmAction
          tone="default"
          title={`Did ${taka(price)} arrive?`}
          description={`Look for transaction ID ${reference} in your own bKash first. After you confirm, ${buyer.name} can read all the pages, and you can’t undo it.`}
          confirm="Yes, it arrived"
          onConfirm={() => decide(true)}
        >
          <Button
            variant="outline"
            disabled={action.pending}
            aria-label={"Confirm the payment from " + buyer.name}
          >
            It arrived
          </Button>
        </ConfirmAction>
        <ConfirmAction
          title="Not in your bKash?"
          description={`${buyer.name} is told that you did not find it, and can send a correct transaction ID.`}
          confirm="Not received"
          onConfirm={() => decide(false)}
        >
          <Button
            variant="ghost"
            disabled={action.pending}
            aria-label={"Refuse the payment from " + buyer.name}
          >
            Not received
          </Button>
        </ConfirmAction>
      </div>
      <ActionError error={action.error} />
    </li>
  );
}
