import type { ReactNode } from "react";

/** What to say when a page or list has nothing to show, and what to do next. */
export default function EmptyNote({
  title,
  children,
  action,
  level: Heading = "h2",
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  /** Use h1 when the note is the whole page. */
  level?: "h1" | "h2";
}) {
  return (
    <div
      className={
        "flex max-w-prose flex-col items-start gap-2 " +
        (Heading === "h1" ? "" : "py-6")
      }
    >
      <Heading
        className={
          (Heading === "h1" ? "text-title" : "text-section") + " text-ink"
        }
      >
        {title}
      </Heading>
      {children && (
        <p className="text-muted-foreground text-base">{children}</p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
