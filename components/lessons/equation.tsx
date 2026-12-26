import { Check } from "lucide-react";
import { tidy, type Terms } from "@/lib/lessons/op-amp";
import { cn } from "@/lib/utils";

const same = (a: number, b?: number) =>
  b !== undefined && Math.abs(a - b) < 1e-6;

/** V with its number, and what is in front of it. */
function Term({ value, name }: { value: number; name: number }) {
  return (
    <>
      {same(value, 1) ? "" : tidy(value)}
      <i>V</i>
      <sub>{name}</sub>
    </>
  );
}

/** R2, Rf or V1 in a sentence, with a real subscript. */
export const WithNames = ({ children }: { children: string }) =>
  children.split(/\b([RV][0-9a-g])\b/).map((part, i) =>
    i % 2 ? (
      <span key={i}>
        {part[0]}
        <sub>{part[1]}</sub>
      </span>
    ) : (
      part
    ),
  );

/**
 * An equation with numbers that change while someone works on it. With
 * `wanted`, every term that is already right gets a tick.
 */
export default function Equation({
  terms: { plus, minus },
  wanted,
  className,
}: {
  terms: Terms;
  wanted?: Terms;
  className?: string;
}) {
  const tick = (right: boolean) =>
    right && (
      <Check aria-label="right" className="text-action ml-0.5 inline size-4" />
    );
  return (
    <span className={cn("tabular-nums", className)}>
      <i>V</i>
      <sub>o</sub> ={" "}
      {plus > 0 && (
        <span className="whitespace-nowrap">
          <Term value={plus} name={1} />
          {tick(same(plus, wanted?.plus))}{" "}
        </span>
      )}
      {minus.map((term, i) => (
        <span key={i} className="whitespace-nowrap">
          {!i && plus <= 0 ? "−" : "− "}
          <Term value={-term} name={plus > 0 ? i + 2 : i + 1} />
          {tick(same(term, wanted?.minus[i]))}{" "}
        </span>
      ))}
    </span>
  );
}
