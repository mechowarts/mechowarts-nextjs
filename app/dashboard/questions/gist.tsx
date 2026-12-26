import Link from "next/link";
import QuestionText from "@/components/questions/question-text";
import type { Piece } from "@/lib/questions/formulas";
import { questionHref } from "@/lib/questions/marking";

/** The start of a question, as a link to all of it that fills its row. */
export default function Gist({ id, body }: { id: string; body: Piece[] }) {
  return (
    <Link
      href={questionHref(id)}
      className="line-clamp-2 text-base wrap-anywhere after:absolute after:inset-0 [&_.katex-display]:my-0! [&_.katex-display>.katex]:text-left!"
    >
      <QuestionText pieces={body} />
    </Link>
  );
}
