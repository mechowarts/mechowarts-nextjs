import type { ReactNode } from "react";

/** The one message of a page, a sentence about it, and the page's own tools. */
export default function PageHeader({
  eyebrow,
  title,
  detail,
  actions,
}: {
  eyebrow?: ReactNode;
  title: string;
  detail?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="flex min-w-0 flex-col gap-2">
        {eyebrow && (
          <div className="text-muted-foreground text-sm tabular-nums">
            {eyebrow}
          </div>
        )}
        <h1 className="text-title text-ink wrap-anywhere">{title}</h1>
        {detail && (
          <p className="text-muted-foreground max-w-prose text-base">
            {detail}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      )}
    </header>
  );
}
