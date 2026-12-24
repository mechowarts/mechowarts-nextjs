import { Check } from "lucide-react";

export type TopicState = "done" | "next" | "todo";

/** A square mark, the topic and one line about it. */
export default function TopicRow({
  name,
  detail,
  state,
}: {
  name: string;
  detail?: string;
  state: TopicState;
}) {
  const done = state === "done";
  return (
    <div className="border-line flex items-start gap-3 border-t py-3">
      <span
        aria-hidden
        className={
          "mt-0.5 grid size-6 shrink-0 place-items-center rounded-sm border-[1.5px] transition-colors duration-300 " +
          (done
            ? "border-earned bg-earned text-sheet"
            : "border-dash border-dashed")
        }
      >
        {done && <Check className="size-4" />}
      </span>
      <span className="min-w-0">
        <span
          className={
            "block text-base font-semibold " +
            (state === "next" ? "text-action" : "text-ink")
          }
        >
          {name}
          {done && <span className="sr-only">, ready</span>}
        </span>
        {detail && (
          <span className="text-muted-foreground block text-sm">{detail}</span>
        )}
      </span>
    </div>
  );
}
