import Link from "next/link";
import { ArrowLeft, BookOpen, Link2, Play, Presentation } from "lucide-react";
import PersonAvatar from "@/components/schedule/teacher-avatar";
import PageHeader from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import type { NoteView } from "@/lib/notes/data";
import { isVideo, NOTES, pagesText } from "@/lib/notes/words";
import { taka } from "@/lib/notes/words";
import type { NoteFormChoices } from "./note-form";
import { Buy, Draft, OwnerTools, SellAgain } from "./note-tools";
import Reader from "./reader";

const linkKinds = {
  slide: { icon: Presentation, text: "Slides" },
  book: { icon: BookOpen, text: "Book" },
  video: { icon: Play, text: "Video" },
  link: { icon: Link2, text: "Link" },
};

/** One note: what it is, where to read it, and what goes with it. */
export default function NotePage({
  note,
  form,
}: {
  note: NoteView;
  form: NoteFormChoices;
}) {
  const paid = note.price !== null;
  const buying = paid && !note.full;
  return (
    <>
      <PageHeader
        eyebrow={
          <Link
            href={NOTES}
            className="hover:text-ink inline-flex items-center gap-1.5 max-lg:min-h-11"
          >
            <ArrowLeft aria-hidden className="size-4" /> All notes
          </Link>
        }
        title={note.title}
        detail={`${note.course.title} · ${note.course.level} · ${status(note)}`}
        actions={
          <>
            {note.driveUrl && (
              <Button asChild data-guide="open-note">
                <a href={note.driveUrl} target="_blank" rel="noreferrer">
                  Open in Google Drive
                </a>
              </Button>
            )}
            {(note.mine || note.admin) && (
              <OwnerTools note={note} form={form} />
            )}
          </>
        }
      />
      <div className="grid items-start gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        {paid && (
          <div className="flex min-w-0 flex-col gap-6">
            {note.mine && note.state === "draft" ? (
              <Draft note={note} />
            ) : (
              <>
                {note.mine && note.state === "published" && (
                  <section className="border-line grid gap-2 border-y py-6">
                    <h2 className="text-section">
                      Your notes are on sale for {taka(note.price!)}
                    </h2>
                    <p className="text-muted-foreground max-w-prose text-base">
                      Everyone can see the first page. When someone pays, the
                      bell tells you, and you confirm it under{" "}
                      <Link
                        href={NOTES + "?view=yours"}
                        className="text-action underline max-lg:-my-2.5 max-lg:inline-block max-lg:py-2.5"
                      >
                        Yours
                      </Link>
                      .
                    </p>
                  </section>
                )}
                {note.mine && note.state === "archived" && (
                  <SellAgain id={note.id} pages={note.pages.length} />
                )}
                {buying && <Buy note={note} />}
                {buying && (
                  <h2 className="text-section">A look at the first page</h2>
                )}
                <Reader
                  key={String(note.full)}
                  id={note.id}
                  title={note.title}
                  pages={note.full ? note.pages : note.pages.slice(0, 1)}
                  total={note.pages.length}
                />
              </>
            )}
          </div>
        )}
        <div
          className={
            "flex min-w-0 flex-col gap-8 " + (paid ? "max-lg:order-first" : "")
          }
        >
          <div className="flex items-center gap-3">
            <PersonAvatar
              size="md"
              name={note.owner.name}
              photo={note.owner.image ?? undefined}
            />
            <p className="min-w-0 text-base wrap-anywhere">
              {note.mine ? "You" : note.owner.name}
              <span className="text-muted-foreground block text-sm">
                {note.owner.roll.slice(0, 2)} Series
              </span>
            </p>
          </div>
          {note.about && (
            <p className="max-w-prose text-base wrap-anywhere whitespace-pre-line">
              {note.about}
            </p>
          )}
          <section aria-label="Topics" className="grid gap-2">
            <h2 className="text-section">Topics</h2>
            {note.topics.length ? (
              <ul className="list-disc space-y-1 pl-5 text-base wrap-anywhere">
                {note.topics.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ul>
            ) : (
              <p className="text-base">The whole course</p>
            )}
          </section>
          {!!note.links.length && (
            <section
              aria-label="Goes with"
              className="grid gap-2"
              data-guide="note-links"
            >
              <h2 className="text-section">Goes with</h2>
              <ul className="border-line divide-line divide-y border-y">
                {note.links.map((link, i) => {
                  const { icon: Icon, text } =
                    linkKinds[
                      link.kind === "link" && link.url && isVideo(link.url)
                        ? "video"
                        : link.kind
                    ];
                  const content = (
                    <>
                      <Icon
                        aria-hidden
                        className="text-muted-foreground size-5 shrink-0"
                      />
                      <span className="min-w-0 text-base wrap-anywhere">
                        {link.title}
                        <span className="text-muted-foreground block text-sm">
                          {text}
                          {link.kind === "link" &&
                            link.url &&
                            " · " +
                              new URL(link.url).hostname.replace(/^www\./, "")}
                        </span>
                      </span>
                    </>
                  );
                  const row = "flex items-center gap-3 py-3 lg:px-2";
                  return (
                    <li key={i}>
                      {link.url ? (
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={row + " hover:bg-muted"}
                        >
                          {content}
                        </a>
                      ) : (
                        <div className={row}>{content}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>
      </div>
    </>
  );
}

function status(note: NoteView) {
  if (note.price === null) return "Free";
  const pages = pagesText(note.pages.length);
  if (note.state === "draft") return "Only you can see it until you publish";
  if (note.purchase?.state === "paid") return pages + ", yours to read";
  if (note.state === "archived") return pages + ", not on sale";
  if (note.ownerAway) return pages + ", can’t be bought now";
  if (note.mine) return `On sale for ${taka(note.price)}, ${pages}`;
  return pages + ", " + taka(note.price);
}
