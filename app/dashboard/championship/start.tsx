"use client";

import { useState } from "react";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import PageHeader from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { startChampionship } from "@/lib/championship/actions";
import { endOf, MINUTES } from "@/lib/championship/rules";
import { useServerTime } from "./use-server-time";

/** The championship is open: how long they have, and the way in. */
export default function Start({
  count,
  closesAt,
  serverNow,
}: {
  count: number;
  closesAt: number;
  serverNow: number;
}) {
  const action = useScheduleAction();
  const [started, setStarted] = useState(false);
  const busy = action.pending || started;
  const now = useServerTime(serverNow);
  const left = Math.max(0, (endOf(now, closesAt) - now) / 60_000);
  const minutes = Math.floor(left);
  const time =
    minutes < 1
      ? "less than a minute"
      : minutes === 1
        ? "1 minute"
        : minutes + " minutes";
  return (
    <>
      <PageHeader
        eyebrow="Open until 10 PM"
        title="The championship is open"
        detail={
          left < MINUTES
            ? `${count} questions. It closes at 10 PM, so you have only ${time}. You can start once.`
            : `${count} questions in ${MINUTES} minutes. You can start once, and the time runs on when you leave the page.`
        }
        actions={
          <Button
            disabled={busy}
            onClick={() =>
              void action.run(startChampionship, () => setStarted(true))
            }
          >
            {busy ? "Getting your paper…" : "Start"}
          </Button>
        }
      />
      <ActionError error={action.error} />
    </>
  );
}
