"use client";

import { useId, useState } from "react";
import ActionError from "@/components/schedule/action-error";
import PersonAvatar from "@/components/schedule/teacher-avatar";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import Choice from "@/components/shared/choice";
import ListRow from "@/components/shared/list-row";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { formatShortDate } from "@/lib/schedule/dates";
import { saveBid, withdrawBid } from "@/lib/tutoring/actions";
import type { WallRequest } from "@/lib/tutoring/data";
import {
  HIGHEST_PRICE,
  LENGTHS,
  lengthText,
  LOWEST_PRICE,
  taka,
} from "@/lib/tutoring/words";
import { bidCount, RequestDetails } from "./request-row";

export default function Wall({
  requests,
  left,
}: {
  requests: WallRequest[];
  left: number;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const request = requests.find((row) => row.id === open);
  return (
    <>
      <ul className="border-line divide-line divide-y border-y">
        {requests.map((row) => (
          <ListRow
            key={row.id}
            guide="request"
            onOpen={() => setOpen(row.id)}
            picture={
              <PersonAvatar
                size="md"
                name={row.student.name}
                photo={row.student.image ?? undefined}
              />
            }
            title={row.course.title}
            detail={row.topics.length ? row.topics.join(", ") : row.body}
            aside={
              <>
                <span className="block font-semibold">
                  {row.own
                    ? "You bid " + taka(row.own.price)
                    : row.budget
                      ? "Up to " + taka(row.budget)
                      : "Name a price"}
                </span>
                <span className="text-muted-foreground block">
                  <span className="max-sm:block">{bidCount(row.bids)}</span>
                  <span className="max-sm:hidden"> · </span>
                  <span>until {formatShortDate(row.until)}</span>
                </span>
              </>
            }
          />
        ))}
      </ul>
      <Sheet open={!!request} onOpenChange={() => setOpen(null)}>
        <SheetContent className="overflow-y-auto sm:max-w-xl">
          {request && (
            <>
              <SheetHeader>
                <SheetTitle>{request.course.title}</SheetTitle>
                <SheetDescription>
                  {request.student.name} · {request.roll.slice(0, 2)} Series ·{" "}
                  {bidCount(request.bids)}
                </SheetDescription>
              </SheetHeader>
              <div className="flex flex-col gap-6 px-6 pb-6">
                <RequestDetails request={request} />
                {request.mayBid && (
                  <BidForm
                    key={request.id + request.version}
                    request={request}
                    left={left}
                    onDone={() => setOpen(null)}
                  />
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}

function BidForm({
  request: { id, version, own },
  left,
  onDone,
}: {
  request: WallRequest;
  left: number;
  onDone: () => void;
}) {
  const action = useScheduleAction();
  const field = useId();
  if (!own && !left)
    return (
      <p className="text-muted-foreground text-base">
        You have no bids left, so you can’t bid on this one.
      </p>
    );
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        void action.run(
          () =>
            saveBid({
              id,
              version,
              bid: {
                price: Number(form.get("price")),
                minutes: Number(form.get("minutes")),
                message: String(form.get("message")),
              },
            }),
          onDone,
        );
      }}
    >
      <h3 className="text-section">{own ? "Your bid" : "Make a bid"}</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor={field + "price"}>Your price, in taka</Label>
          <Input
            id={field + "price"}
            name="price"
            type="number"
            inputMode="numeric"
            min={LOWEST_PRICE}
            max={HIGHEST_PRICE}
            required
            defaultValue={own?.price}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor={field + "minutes"}>How long the lesson is</Label>
          <Choice
            id={field + "minutes"}
            label="How long the lesson is"
            name="minutes"
            className="w-full"
            defaultValue={String(own?.minutes ?? 60)}
            options={LENGTHS.map((n) => [String(n), lengthText(n)] as const)}
          />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor={field + "message"}>How you would teach it</Label>
        <Textarea
          id={field + "message"}
          name="message"
          required
          minLength={10}
          maxLength={500}
          defaultValue={own?.message}
          className="min-h-24"
        />
      </div>
      <p className="text-muted-foreground text-sm">
        The student pays you directly, and all of it is yours.{" "}
        {own
          ? "Changing your bid is free."
          : "This uses 1 of your bids. You get it back if nobody is chosen."}
      </p>
      <ActionError error={action.error} />
      <div className="flex flex-wrap gap-2">
        <Button disabled={action.pending}>
          {action.pending ? "Saving…" : own ? "Save changes" : "Send bid"}
        </Button>
        {own && (
          <Button
            type="button"
            variant="ghost"
            className="text-danger"
            disabled={action.pending}
            onClick={() => void action.run(() => withdrawBid(id), onDone)}
          >
            Withdraw bid
          </Button>
        )}
      </div>
    </form>
  );
}
