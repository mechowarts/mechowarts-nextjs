"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent } from "react";
import QuestionText from "@/components/questions/question-text";
import ConfirmAction from "@/components/shared/confirm-action";
import PageHeader from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { saveAnswers, submitChampionship } from "@/lib/championship/actions";
import type { PaperQuestion } from "@/lib/championship/data";
import { GRACE } from "@/lib/championship/rules";
import { Options } from "../questions/question-card";
import { isUnread, NumberField, TestBar } from "../questions/test-paper";
import useAnswers from "../questions/use-answers";
import useTimeLeft from "../questions/use-time-left";
import RefreshAt from "./refresh-at";

/** The championship while a student's time runs. */
export default function Paper({
  day,
  roll,
  now,
  endsAt,
  closesAt,
  questions,
}: {
  day: string;
  roll: string;
  /** The server's time when it wrote this page. */
  now: number;
  endsAt: number;
  closesAt: number;
  questions: PaperQuestion[];
}) {
  const router = useRouter();
  const { answers, stuck, closed, handing, note, urgent, ...paper } =
    useAnswers({
      id: `championship ${day} ${roll}`,
      saved: questions.map(({ n, answer }) => [n, answer ?? ""]),
      now,
      save: (answers) => saveAnswers({ day, answers }),
      finish: (answers) => submitChampionship({ day, answers }),
    });
  const left = useTimeLeft(endsAt, now);
  const over = left <= 0;
  // The last answers have a few seconds to arrive. Then the page moves on.
  const end = useEffectEvent(async () => {
    if (await paper.send()) router.refresh();
  });
  useEffect(() => {
    if (!over || stuck) return;
    const timer = setTimeout(() => void end(), 1000);
    return () => clearTimeout(timer);
  }, [over, stuck]);
  // The page of the server says the rest, unless some answers were lost.
  const handedIn = !!closed && !closed.lost;
  useEffect(() => {
    if (!handedIn) return;
    // Next is still busy with the action itself here.
    const timer = setTimeout(() => router.refresh());
    return () => clearTimeout(timer);
  }, [handedIn, router]);

  if (closed || over)
    return (
      <>
        <PageHeader
          eyebrow={over ? "Your time is up" : "Your answers are in"}
          title="Results at 10 PM"
          detail={
            closed?.lost
              ? `${closed.reason} ${closed.lost === 1 ? "1 answer from this page does" : closed.lost + " answers from this page do"} not count.`
              : stuck
                ? "There is no connection. The page keeps trying to send your last answers."
                : "Your answers are saved."
          }
        />
        <RefreshAt at={closesAt + GRACE + 1000} serverNow={now} />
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
      <TestBar title="Championship" left={left} note={note} urgent={urgent}>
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
          onConfirm={() => void paper.handIn()}
        >
          <Button disabled={handing}>
            {handing ? "Handing in…" : "Hand in"}
          </Button>
        </ConfirmAction>
      </TestBar>
      <p className="text-muted-foreground text-base">
        {answered} of {questions.length} answered. Each one is saved at once.
      </p>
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
                  onPick={(index) => paper.answer(n, String(index))}
                />
              ) : (
                <NumberField
                  unit={unit}
                  value={value}
                  onSave={(typed) => paper.answer(n, typed)}
                />
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}
