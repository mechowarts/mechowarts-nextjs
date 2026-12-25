import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import TeacherAvatar from "@/components/schedule/teacher-avatar";
import { cn } from "@/lib/utils";

export type PersonLine = {
  icon: LucideIcon;
  /** What the line is, for screen readers. */
  label: string;
  text: string;
  href?: string;
};

/**
 * One person in a grid of people: picture, name, a line about them, then how
 * to reach them. Phones put the picture beside the text to save height.
 */
export default function PersonCard({
  name,
  photo,
  detail,
  href,
  lines = [],
  unfinished = false,
  children,
}: {
  name: string;
  photo?: string | null;
  detail?: ReactNode;
  /** The person's own page on the RUET website. */
  href?: string;
  lines?: PersonLine[];
  /** A dashed outline, for a card that still needs something. */
  unfinished?: boolean;
  /** A button at the bottom. */
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex h-full gap-4 rounded-xl border p-4 text-base sm:flex-col sm:items-center sm:gap-3 sm:p-5 sm:text-center",
        unfinished ? "border-dash border-dashed" : "border-line",
      )}
    >
      <TeacherAvatar
        size="lg"
        name={name}
        photo={photo ?? undefined}
        className="sm:size-24"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:w-full sm:items-center">
        <div className="max-w-full wrap-anywhere">
          <h3 className="text-base font-semibold">
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                title="Open the RUET profile"
                className="hover:underline hover:underline-offset-4 max-lg:-my-2.5 max-lg:inline-block max-lg:py-2.5"
              >
                {name}
              </a>
            ) : (
              name
            )}
          </h3>
          {detail && (
            <p className="text-muted-foreground text-sm tabular-nums">
              {detail}
            </p>
          )}
        </div>
        {!!lines.length && (
          <div className="max-w-full text-sm">
            {lines.map(({ icon: Icon, label, text, href }) => (
              <p
                key={label}
                className={cn(
                  "text-muted-foreground flex items-start gap-2 py-1 wrap-anywhere sm:justify-center",
                  href && "max-lg:py-3",
                )}
              >
                <Icon aria-label={label} className="mt-0.5 size-4 shrink-0" />
                {href ? (
                  <a
                    href={href}
                    className="text-action hover:underline max-lg:-my-3 max-lg:py-3"
                  >
                    {text}
                  </a>
                ) : (
                  <span>{text}</span>
                )}
              </p>
            ))}
          </div>
        )}
        {children && <div className="mt-auto pt-1 sm:w-full">{children}</div>}
      </div>
    </div>
  );
}
