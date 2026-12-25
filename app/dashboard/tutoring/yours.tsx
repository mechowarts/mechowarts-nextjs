"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageSquare } from "lucide-react";
import ActionError from "@/components/schedule/action-error";
import PersonAvatar from "@/components/schedule/teacher-avatar";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import ConfirmAction from "@/components/shared/confirm-action";
import ListRow, { ListSection } from "@/components/shared/list-row";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { formatShortDate } from "@/lib/schedule/dates";
import { chooseBid, closeRequest } from "@/lib/tutoring/actions";
import type { OwnRequest, Yours as YoursData } from "@/lib/tutoring/data";
import RequestForm, { type FormChoices } from "./request-form";
import { bidCount, offerText, RequestDetails } from "./request-row";

const states = {
  closed: "Closed",
  expired: "Ended without a tutor",
} as const;

const bidStates = {
  open: "Waiting for an answer",
  chosen: "Another tutor was chosen",
  closed: "Closed. You got your bid back",
  expired: "Ended. You got your bid back",
} as const;

export default function Yours({
  requests,
  bids,
  lessons,
  form,
}: YoursData & { form: FormChoices }) {
  const [open, setOpen] = useState<string | null>(null);
  const request = requests.find((row) => row.id === open);
  return (
    <>
      {!!lessons.length && (
        <ListSection title="Lessons">
          {lessons.map((lesson) => (
            <ListRow
              key={lesson.id}
              picture={
                <PersonAvatar
                  size="md"
                  name={lesson.other.name}
                  photo={lesson.other.image ?? undefined}
                />
              }
              title={lesson.course}
              detail={
                (lesson.teaching ? "You teach " : "Taught by ") +
                lesson.other.name +
                " · " +
                offerText(lesson)
              }
              aside={
                <Button variant="outline" asChild>
                  <Link
                    href={"/dashboard/chat?thread=" + lesson.other.roll}
                    aria-label={"Message " + lesson.other.name}
                  >
                    <MessageSquare aria-hidden />{" "}
                    <span className="max-sm:sr-only">Message</span>
                  </Link>
                </Button>
              }
            />
          ))}
        </ListSection>
      )}
      {!!requests.length && (
        <ListSection title="Your requests">
          {requests.map((row) => (
            <ListRow
              key={row.id}
              onOpen={() => setOpen(row.id)}
              title={row.course.title}
              detail={row.topics.length ? row.topics.join(", ") : row.body}
              aside={
                row.state === "open" ? (
                  <>
                    <span className="block font-semibold">
                      {bidCount(row.bids)}
                    </span>
                    <span className="text-muted-foreground block">
                      until {formatShortDate(row.until)}
                    </span>
                  </>
                ) : (
                  <span className="text-muted-foreground">
                    {states[row.state as keyof typeof states]}
                  </span>
                )
              }
            />
          ))}
        </ListSection>
      )}
      {!!bids.length && (
        <ListSection title="Your bids">
          {bids.map((bid) => (
            <ListRow
              key={bid.id}
              title={bid.course}
              detail={offerText(bid)}
              aside={
                <span className="text-muted-foreground block max-w-36 sm:max-w-none">
                  {bidStates[bid.state]}
                </span>
              }
            />
          ))}
        </ListSection>
      )}
      <Sheet open={!!request} onOpenChange={() => setOpen(null)}>
        <SheetContent className="overflow-y-auto sm:max-w-xl">
          {request && (
            <OwnPanel
              key={request.id + request.version}
              request={request}
              form={form}
              onDone={() => setOpen(null)}
            />
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}

function OwnPanel({
  request,
  form,
  onDone,
}: {
  request: OwnRequest;
  form: FormChoices;
  onDone: () => void;
}) {
  const action = useScheduleAction();
  const [editing, setEditing] = useState(false);
  const open = request.state === "open";
  return (
    <>
      <SheetHeader>
        <SheetTitle>
          {editing ? "Edit your request" : request.course.title}
        </SheetTitle>
        <SheetDescription>
          {open
            ? bidCount(request.bids)
            : states[request.state as keyof typeof states]}
        </SheetDescription>
      </SheetHeader>
      <div className="flex flex-col gap-6 px-6 pb-6">
        {editing ? (
          <RequestForm {...form} request={request} onDone={onDone} />
        ) : (
          <>
            {!!request.offers.length && (
              <ul className="border-line divide-line divide-y border-y">
                {request.offers.map(({ tutor, ...offer }) => (
                  <li key={tutor.roll} className="flex flex-col gap-3 py-4">
                    <div className="flex items-center gap-3">
                      <PersonAvatar
                        size="md"
                        name={tutor.name}
                        photo={tutor.image ?? undefined}
                      />
                      <div className="min-w-0 wrap-anywhere">
                        <p className="text-base font-semibold">{tutor.name}</p>
                        <p className="text-muted-foreground text-sm">
                          {tutor.roll.slice(0, 2)} Series · Not verified
                        </p>
                      </div>
                    </div>
                    <p className="text-base font-semibold tabular-nums">
                      {offerText(offer)}
                    </p>
                    <p className="text-base wrap-anywhere whitespace-pre-line">
                      {offer.message}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <ConfirmAction
                        tone="default"
                        title={"Choose " + tutor.name + "?"}
                        description={
                          "You agree to pay them " +
                          offerText(offer) +
                          ". The request leaves the wall, and you can’t choose anyone else for it."
                        }
                        confirm="Choose"
                        onConfirm={() =>
                          void action.run(
                            () =>
                              chooseBid({
                                id: request.id,
                                tutor: tutor.roll,
                                price: offer.price,
                                minutes: offer.minutes,
                              }),
                            onDone,
                          )
                        }
                      >
                        <Button
                          disabled={action.pending}
                          aria-label={"Choose " + tutor.name}
                        >
                          Choose
                        </Button>
                      </ConfirmAction>
                      <Button variant="outline" asChild>
                        <Link
                          href={"/dashboard/chat?thread=" + tutor.roll}
                          aria-label={"Message " + tutor.name}
                        >
                          <MessageSquare aria-hidden /> Message
                        </Link>
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {!!request.offers.length && (
              <p className="text-muted-foreground text-sm">
                You pay the tutor you choose directly, and arrange the time in
                Chat.
              </p>
            )}
            <RequestDetails own request={request} />
            <ActionError error={action.error} />
            {open && (
              <div className="flex flex-wrap gap-2">
                {!request.bids && (
                  <Button variant="outline" onClick={() => setEditing(true)}>
                    Edit
                  </Button>
                )}
                <ConfirmAction
                  title="Close this request?"
                  description="It leaves the wall, and every tutor gets their bid back."
                  confirm="Close request"
                  onConfirm={() =>
                    void action.run(() => closeRequest(request.id), onDone)
                  }
                >
                  <Button
                    variant="ghost"
                    className="text-danger"
                    disabled={action.pending}
                  >
                    Close request
                  </Button>
                </ConfirmAction>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
