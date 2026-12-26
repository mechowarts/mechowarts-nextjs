import Link from "next/link";
import EmptyNote from "@/components/shared/empty-note";
import ListRow, { ListSection } from "@/components/shared/list-row";
import PageHeader from "@/components/shared/page-header";
import PersonAvatar from "@/components/schedule/teacher-avatar";
import ViewLinks from "@/components/shared/view-links";
import { Button } from "@/components/ui/button";
import {
  listNotes,
  listOwnNotes,
  loadNote,
  type NoteRow,
  type OwnNotes,
} from "@/lib/notes/data";
import { vaultReady } from "@/lib/notes/vault";
import { NOTES, noteHref } from "@/lib/notes/words";
import { getScheduleAccess } from "@/lib/schedule/access";
import { listCourses } from "@/lib/schedule/curriculum";
import { pickSemester } from "@/lib/schedule/page-data";
import { getSemesterOptions } from "@/lib/schedule/queries";
import { requireStudent } from "@/lib/student-session";
import { taka } from "@/lib/notes/words";
import NoteFilters from "./note-filters";
import { AddNote } from "./note-form";
import NotePage from "./note-page";
import { PaymentRow } from "./note-tools";

export const metadata = { title: "Notes" };

type Params = { view?: string; level?: string; course?: string; note?: string };

export default async function NotesPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  await requireStudent();
  const [access, params, courses] = await Promise.all([
    getScheduleAccess(),
    searchParams,
    listCourses(),
  ]);
  if (!access) return null;
  const own = !params.note && params.view === "yours";
  const course = courses.find((c) => c.code === params.course);
  const level =
    course?.level ?? courses.find((c) => c.level === params.level)?.level;
  const [note, list, yours, semesters] = await Promise.all([
    params.note ? loadNote(access, params.note) : null,
    params.note || own
      ? null
      : listNotes(access, { level, course: course?.code }),
    own ? listOwnNotes(access) : null,
    getSemesterOptions(access.ownSeries, false),
  ]);
  const form = {
    courses,
    level: level ?? pickSemester(semesters, undefined)?.level,
    course: course?.code,
    paid: vaultReady(),
  };
  if (params.note)
    return (
      <div className="mx-auto flex max-w-[70rem] flex-col gap-8">
        {note ? (
          <NotePage key={note.id} note={note} form={form} />
        ) : (
          <EmptyNote
            level="h1"
            title="These notes are no longer here"
            action={
              <Button asChild>
                <Link href={NOTES}>See all notes</Link>
              </Button>
            }
          >
            Their owner or the administrator may have deleted them.
          </EmptyNote>
        )}
      </div>
    );
  const add = <AddNote key={form.level + (form.course ?? "")} {...form} />;
  return (
    <div className="mx-auto flex max-w-[70rem] flex-col gap-8">
      <ViewLinks
        label="Notes"
        guide="notes-view"
        links={[
          { label: "All notes", href: NOTES, open: !own },
          { label: "Yours", href: NOTES + "?view=yours", open: own },
        ]}
      />
      {list && (
        <>
          <PageHeader
            title={listTitle(list.length, course?.title ?? level)}
            detail={
              "Shared by students." + (form.paid ? " Most are free." : "")
            }
            actions={add}
          />
          <NoteFilters courses={courses} level={level} course={course?.code} />
          {list.length ? (
            <ul className="border-line divide-line divide-y border-y">
              {list.map((row) => (
                <ListRow
                  key={row.id}
                  guide="note"
                  href={noteHref(row.id)}
                  picture={
                    <PersonAvatar
                      size="md"
                      name={row.owner.name}
                      photo={row.owner.image ?? undefined}
                    />
                  }
                  title={row.title}
                  detail={row.course.title + " · " + row.owner.name}
                  aside={<Price note={row} mine={isMine(row)} />}
                />
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground max-w-prose text-base">
              Be the first. A Google Drive link is enough.
            </p>
          )}
        </>
      )}
      {yours && (
        <>
          <PageHeader title="Your notes" actions={add} />
          <Yours {...yours} paid={form.paid} />
        </>
      )}
    </div>
  );

  function isMine(row: NoteRow) {
    return row.roll === access!.studentId.slice(8);
  }
}

function listTitle(count: number, where?: string) {
  const place = where ? " for " + where : "";
  if (!count) return "No notes" + place + " yet";
  return count + (count === 1 ? " set of notes" : " sets of notes") + place;
}

function Price({
  note: { price, bought, away },
  mine,
}: {
  note: Pick<NoteRow, "price" | "bought" | "away">;
  mine?: boolean;
}) {
  return (
    <>
      <span className="block font-semibold">
        {price === null ? "Free" : taka(price)}
      </span>
      {(mine || bought || away) && (
        <span className="text-muted-foreground block">
          {mine
            ? "Yours"
            : away && bought !== "paid"
              ? "On hold"
              : bought && boughtText[bought]}
        </span>
      )}
    </>
  );
}

const boughtText = {
  paid: "Bought",
  waiting: "Being checked",
  refused: "Not found",
};

function Yours({ own, bought, payments, paid }: OwnNotes & { paid: boolean }) {
  if (!own.length && !bought.length)
    return (
      <EmptyNote title="Nothing here yet">
        {paid
          ? "Notes you add and notes you buy appear here."
          : "Notes you add appear here."}
      </EmptyNote>
    );
  return (
    <>
      {!!payments.length && (
        <ListSection title="Payments to check">
          {payments.map((payment) => (
            <PaymentRow
              key={payment.noteId + payment.buyer.roll}
              payment={payment}
            />
          ))}
        </ListSection>
      )}
      {!!own.length && (
        <ListSection title="Added by you">
          {own.map((row) => (
            <ListRow
              key={row.id}
              href={noteHref(row.id)}
              title={row.title}
              detail={row.course.title}
              aside={
                <>
                  <span className="block font-semibold">
                    {row.price === null ? "Free" : taka(row.price)}
                  </span>
                  <span className="text-muted-foreground block">
                    {row.state === "draft"
                      ? "Not published"
                      : row.price !== null &&
                        row.sold +
                          " sold" +
                          (row.state === "archived" ? ", not on sale" : "")}
                  </span>
                </>
              }
            />
          ))}
        </ListSection>
      )}
      {!!bought.length && (
        <ListSection title="Bought">
          {bought.map((row) => (
            <ListRow
              key={row.id}
              href={noteHref(row.id)}
              title={row.title}
              detail={row.course.title + " · " + row.owner.name}
              aside={<Price note={row} />}
            />
          ))}
        </ListSection>
      )}
    </>
  );
}
