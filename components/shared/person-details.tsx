import type { LucideIcon } from "lucide-react";

export type PersonLine = {
  icon: LucideIcon;
  label: string;
  text: string;
  href?: string;
};

/** What we know about a person, one labelled line each, for their panel. */
export default function PersonDetails({ lines }: { lines: PersonLine[] }) {
  return (
    <dl className="border-line divide-line divide-y border-y">
      {lines.map(({ icon: Icon, label, text, href }) => (
        <div
          key={label}
          className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-3 py-3"
        >
          <dt className="text-muted-foreground col-span-2 grid grid-cols-subgrid items-center text-sm">
            <Icon aria-hidden className="size-5" />
            {label}
          </dt>
          <dd className="col-start-2 text-base wrap-anywhere">
            {href ? (
              <a
                href={href}
                {...(href.startsWith("https:") && {
                  target: "_blank",
                  rel: "noopener noreferrer",
                })}
                className="text-action inline-block hover:underline max-lg:-my-2.5 max-lg:py-2.5"
              >
                {text}
              </a>
            ) : (
              text
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
