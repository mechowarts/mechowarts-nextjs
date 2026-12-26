import { Check, X } from "lucide-react";
import QuestionText from "@/components/questions/question-text";
import { Button } from "@/components/ui/button";
import type { Piece } from "@/lib/questions/formulas";
import { cn } from "@/lib/utils";

/**
 * For a text that may hold a formula wider than a phone: the text slides, and
 * the page stays. KaTeX hides a copy with `absolute`, so it has to be `relative`.
 * A tall fraction comes out of its line, so there is room above and below.
 */
export const SLIDES =
  "relative -my-2 min-w-0 overflow-x-auto overflow-y-hidden py-2";

/** Answers to pick from. After the first tap they show which one is right. */
export default function Choices({
  choices,
  answer,
  picked,
  onPick,
}: {
  choices: Piece[][];
  answer: number;
  picked?: number;
  onPick: (choice: number) => void;
}) {
  const known = picked !== undefined;
  return (
    <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
      {choices.map((choice, i) => {
        const right = known && i === answer;
        return (
          <Button
            key={i}
            variant="outline"
            size="lg"
            disabled={known}
            onClick={() => onPick(i)}
            className={cn(
              "h-auto min-h-11 justify-start py-2 text-left text-base whitespace-normal disabled:opacity-100",
              right && "border-action bg-selected text-action",
              known && !right && i !== picked && "opacity-50!",
            )}
          >
            <span className={cn(SLIDES, "flex-1")}>
              <QuestionText pieces={choice} />
            </span>
            {right && <Check aria-label="the right one" />}
            {known && !right && i === picked && (
              <X aria-label="your answer" className="text-destructive" />
            )}
          </Button>
        );
      })}
    </div>
  );
}
