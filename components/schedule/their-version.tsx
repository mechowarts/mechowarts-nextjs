/** What somebody else saved while this person was typing, in the same form. */
export default function TheirVersion({
  kind,
  title,
  url,
  details,
}: {
  kind: "book" | "slide";
  title: string;
  url: string | null;
  details: (string | null | undefined)[];
}) {
  return (
    <section
      role="status"
      className="border-line grid gap-2 border-y py-3 text-base wrap-anywhere"
    >
      <h3 className="font-semibold">Somebody changed this {kind} meanwhile</h3>
      <p>
        What you typed is still here. If you save now, it replaces their
        version:
      </p>
      <p>
        {url ? (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="text-action underline"
          >
            {title}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : (
          title
        )}
        <span className="text-muted-foreground block text-sm">
          {details.filter(Boolean).join(" · ")}
        </span>
      </p>
    </section>
  );
}
