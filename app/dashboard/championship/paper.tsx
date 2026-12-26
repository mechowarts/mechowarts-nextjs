"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useState } from "react";
import QuestionText from "@/components/questions/question-text";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import ConfirmAction from "@/components/shared/confirm-action";
import PageHeader from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { submitChampionship } from "@/lib/championship/actions";
import type { PaperQuestion } from "@/lib/championship/data";
import { GRACE } from "@/lib/championship/rules";
import { useHydrated } from "@/lib/use-hydrated";
import { Options } from "../questions/question-card";
import { isUnread, NumberField, TestBar } from "../questions/test-paper";
import useTimeLeft from "../questions/use-time-left";
import RefreshAt from "./refresh-at";
import useAnswers, { readUnsent } from "./use-answers";

type Props = {
  day: string;
  roll: string;
  secondsLeft: number;
  endsAt: number;
  closesAt: number;
  questions: PaperQuestion[];
};

/** The championship while a student's time runs. */
export default function Paper(props: Props) {
  // Only the browser knows which answers it still has to send.
  const here = useHydrated();
  return <Running key={String(here)} here={here} {...props} />;
}

function Running({
  here,
  day,
  roll,
  secondsLeft,
  endsAt,
  closesAt,
  questions,
}: Props & { here: boolean }) {
  const router = useRouter();
  const action = useScheduleAction();
  const [unsent] = useState(() => (here ? readUnsent(day, roll) : []));
  const [lost, setLost] = useState(0);
  const { answers, stuck, seconds, answer, rest, done, send } = useAnswers({
    day,
    roll,
    seconds: secondsLeft,
    saved: questions.map(({ n, answer }) => [n, answer ?? ""]),
    unsent,
    onClosed(count) {
      if (count) setLost(count);
      else router.refresh();
    },
  });
  const left = useTimeLeft(seconds);
  const over = left <= 0;
  // The last answers have a few seconds to arrive. Then the page moves on.
  const end = useEffectEvent(async () => {
    if (await send(true)) router.refresh();
  });
  useEffect(() => {
    if (!over || stuck) return;
    const timer = setTimeout(() => void end(), 1000);
    return () => clearTimeout(timer);
  }, [over, stuck]);

  if (lost || over)
    return (
      <>
        <PageHeader
          eyebrow="Your time is up"
          title="Results at 10 PM"
          detail={
            lost
              ? `${lost === 1 ? "1 answer" : lost + " answers"} came too late, because there was no connection. The others count.`
              : stuck
                ? "There is no connection. The page keeps trying to send your last answers."
                : "Your answers are saved."
          }
        />
        <RefreshAt at={closesAt + GRACE + 1000} serverNow={endsAt} />
      </>
    );

  const given = ({ n }: PaperQuestion) => answers.get(n) ?? "";
  const answered = questions.filter((question) => given(question)).length;
  const empty = questions.length - answered;
  const unread = questions.filter(
    (question) =>
      question.kind === "number" && isUnread(given(question), question.unit),
  ).length;
  return (
    <>
      <TestBar
        title="Championship"
        left={left}
        note={
          stuck &&
          "No connection. Your answers are kept here and sent by themselves."
        }
      >
        <ConfirmAction
          tone="default"
          title="Hand in your answers?"
          description={[
            empty
              ? `${empty} of ${questions.length} questions ${empty === 1 ? "is" : "are"} empty.`
              : `You have answered all ${questions.length} questions.`,
            unread &&
              (unread === 1
                ? "1 answer can’t be read as a number."
                : `${unread} answers can’t be read as a number.`),
            "You can’t go back after this.",
          ]
            .filter(Boolean)
            .join(" ")}
          confirm="Hand in"
          onConfirm={() =>
            void action.run(
              async () => submitChampionship({ day, answers: await rest() }),
              done,
            )
          }
        >
          <Button disabled={action.pending}>
            {action.pending ? "Handing in…" : "Hand in"}
          </Button>
        </ConfirmAction>
      </TestBar>
      <p className="text-muted-foreground text-base">
        {answered} of {questions.length} answered. Each one is saved at once.
      </p>
      <ActionError error={action.error} />
      <ol className="divide-line border-line grid grid-cols-1 divide-y border-y">
        {questions.map((question) => {
          const { n, kind, body, choices, unit } = question;
          const value = given(question);
          return (
            <li key={n} className="grid max-w-[48rem] grid-cols-1 gap-4 py-8">
              <h2 className="text-muted-foreground text-sm font-normal">
                Question {n}
              </h2>
              <div className="text-lg wrap-anywhere">
                <QuestionText pieces={body} />
              </div>
              {kind === "choice" ? (
                <Options
                  question={{ id: String(n), choices }}
                  picked={value ? Number(value) : null}
                  onPick={(index) => answer(n, String(index))}
                />
              ) : (
                <NumberField
                  unit={unit}
                  value={value}
                  onSave={(typed) => answer(n, typed)}
                />
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}
