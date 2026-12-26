"use client";

import { useEffect, useId, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import ActionError from "@/components/schedule/action-error";
import { useScheduleAction } from "@/components/schedule/use-schedule-action";
import CourseTopics, { TickList } from "@/components/shared/course-topics";
import FilterPills from "@/components/shared/filter-pills";
import { useAskFirst } from "@/components/shared/use-ask-first";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { courseExtras, saveNote } from "@/lib/notes/actions";
import type { NoteView } from "@/lib/notes/data";
import {
  HIGHEST_NOTE_PRICE,
  LOWEST_NOTE_PRICE,
  MOST_LINKS,
  noteHref,
} from "@/lib/notes/words";
import type { CourseOption } from "@/lib/schedule/curriculum";

export type NoteFormChoices = {
  courses: CourseOption[];
  level?: string;
  course?: string;
  /** Whether paid notes are set up on this site. */
  paid: boolean;
};

export function AddNote(choices: NoteFormChoices) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const ask = useAskFirst(open, setOpen);
  return (
    <Sheet open={open} onOpenChange={ask.onOpenChange}>
      <SheetTrigger asChild>
        <Button data-guide="add-note">
          <Plus aria-hidden /> Add notes
        </Button>
      </SheetTrigger>
      <SheetContent
        className="overflow-y-auto sm:max-w-xl"
        onChange={ask.onChange}
      >
        {ask.question}
        <SheetHeader>
          <SheetTitle>Add notes</SheetTitle>
          <SheetDescription>
            Everyone in the department sees them with your name. Only add notes
            that are yours to share.
          </SheetDescription>
        </SheetHeader>
        <div className="px-6 pb-6">
          <NoteForm
            {...choices}
            onDone={(id) => {
              setOpen(false);
              router.push(noteHref(id));
            }}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}

type Extras = {
  topics: string[];
  slides: { id: string; title: string }[];
  books: { id: string; title: string }[];
};
const NOTHING: Extras = { topics: [], slides: [], books: [] };

export default function NoteForm({
  courses,
  level,
  course: first = "",
  paid,
  note,
  onDone,
}: NoteFormChoices & { note?: NoteView; onDone: (id: string) => void }) {
  const action = useScheduleAction();
  const field = useId();
  const [kind, setKind] = useState<"free" | "paid">(
    note && note.price !== null ? "paid" : "free",
  );
  const [course, setCourse] = useState(note?.course.code ?? first);
  const [topics, setTopics] = useState(note?.topics ?? []);
  const linked = (kind: "slide" | "book") =>
    note?.links.flatMap((link) =>
      link.kind === kind && link.id ? [link.id] : [],
    ) ?? [];
  const [slides, setSlides] = useState(() => linked("slide"));
  const [books, setBooks] = useState(() => linked("book"));
  const [links, setLinks] = useState(() =>
    (note?.links ?? [])
      .filter((link) => link.kind === "link")
      .map(({ title, url }, key) => ({ key, title, url: url ?? "" })),
  );
  const [extras, setExtras] = useState<Extras | null>(null);
  useEffect(() => {
    if (!course) return;
    let left = false;
    void courseExtras(course).then(
      (result) => !left && setExtras(result.data ?? NOTHING),
      () => !left && setExtras(NOTHING),
    );
    return () => {
      left = true;
    };
  }, [course]);
  const pick = (code: string) => {
    setCourse(code);
    setTopics([]);
    setSlides([]);
    setBooks([]);
    setExtras(null);
  };
  const change = (key: number, part: { title?: string; url?: string }) =>
    setLinks(links.map((l) => (l.key === key ? { ...l, ...part } : l)));
  const files = (rows: Extras["slides"] | undefined) =>
    (rows ?? []).map(({ id, title }) => ({ value: id, label: title }));

  function submit(form: FormData) {
    const text = (name: string) => String(form.get(name) ?? "");
    const details = {
      title: text("title"),
      course,
      topics,
      about: text("about"),
      links: [
        ...slides.map((id) => ({ kind: "slide" as const, id })),
        ...books.map((id) => ({ kind: "book" as const, id })),
        ...links.map(({ title, url }) => ({
          kind: "link" as const,
          title,
          url,
        })),
      ],
    };
    void action.run(
      () =>
        saveNote({
          id: note?.id,
          note:
            kind === "free"
              ? { kind, ...details, driveUrl: text("driveUrl") }
              : {
                  kind,
                  ...details,
                  price: Number(text("price")),
                  payTo: text("payTo"),
                },
        }),
      (saved) => saved && onDone(saved.id),
    );
  }

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        submit(new FormData(event.currentTarget));
      }}
    >
      {!note && paid && (
        <div className="grid gap-2">
          <FilterPills
            label="Price"
            value={kind}
            onChange={(next) => setKind(next as typeof kind)}
            options={[
              { value: "free", label: "Free" },
              { value: "paid", label: "Paid" },
            ]}
          />
          <p className="text-muted-foreground text-sm">
            {kind === "free"
              ? "A link to your notes on Google Drive."
              : "We keep the pages encrypted and nobody can download them. You add the pages in the next step."}
          </p>
        </div>
      )}
      <div className="grid gap-2">
        <Label htmlFor={field + "title"}>Title</Label>
        <Input
          id={field + "title"}
          name="title"
          required
          minLength={3}
          maxLength={120}
          defaultValue={note?.title}
          placeholder="Fourier series, solved examples"
        />
      </div>
      <CourseTopics
        courses={courses}
        level={level}
        course={course}
        onCourse={pick}
        topics={extras && extras.topics}
        chosen={topics}
        onChosen={setTopics}
      />
      {kind === "free" ? (
        <div className="grid gap-2">
          <Label htmlFor={field + "drive"}>Google Drive link</Label>
          <Input
            id={field + "drive"}
            name="driveUrl"
            inputMode="url"
            autoCapitalize="none"
            required
            defaultValue={note?.driveUrl ?? undefined}
            placeholder="https://drive.google.com/…"
            aria-describedby={field + "drive-help"}
          />
          <p
            id={field + "drive-help"}
            className="text-muted-foreground text-sm"
          >
            A file or a folder. In Drive, choose Share, then Anyone with the
            link.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid content-start gap-2">
            <Label htmlFor={field + "price"}>Price, in taka</Label>
            <Input
              id={field + "price"}
              name="price"
              type="number"
              inputMode="numeric"
              required
              min={LOWEST_NOTE_PRICE}
              max={HIGHEST_NOTE_PRICE}
              defaultValue={note?.price ?? undefined}
            />
          </div>
          <div className="grid content-start gap-2">
            <Label htmlFor={field + "pay"}>Your bKash number</Label>
            <Input
              id={field + "pay"}
              name="payTo"
              type="tel"
              required
              autoComplete="tel-national"
              defaultValue={note?.payTo ?? undefined}
              placeholder="01712345678"
              aria-describedby={field + "pay-help"}
            />
          </div>
          <p
            id={field + "pay-help"}
            className="text-muted-foreground text-sm sm:col-span-2"
          >
            Students see this number and pay you directly. All of it is yours.
          </p>
        </div>
      )}
      <div className="grid gap-2">
        <Label htmlFor={field + "about"}>About these notes, if you like</Label>
        <Textarea
          id={field + "about"}
          name="about"
          maxLength={1000}
          defaultValue={note?.about ?? undefined}
          placeholder="Handwritten, with every problem from the last five class tests."
        />
      </div>
      {course && extras && (
        <>
          <TickList
            key={course + "slides"}
            search="Search slides"
            legend="Slides that go with them"
            options={files(extras.slides)}
            chosen={slides}
            onChange={setSlides}
          />
          <TickList
            key={course + "books"}
            search="Search books"
            legend="Books that go with them"
            options={files(extras.books)}
            chosen={books}
            onChange={setBooks}
          />
        </>
      )}
      <fieldset className="grid gap-3">
        <legend className="mb-2 text-sm font-medium">
          Other links, such as YouTube videos
        </legend>
        {links.map((link, i) => (
          <div
            key={link.key}
            className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto]"
          >
            <Input
              aria-label={`Title of link ${i + 1}`}
              placeholder="Title"
              required
              maxLength={160}
              value={link.title}
              onChange={(e) => change(link.key, { title: e.target.value })}
            />
            <Input
              aria-label={`Address of link ${i + 1}`}
              placeholder="https://…"
              inputMode="url"
              autoCapitalize="none"
              required
              className="max-sm:col-start-1 max-sm:row-start-2"
              value={link.url}
              onChange={(e) => change(link.key, { url: e.target.value })}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Remove link ${i + 1}`}
              onClick={() => setLinks(links.filter((l) => l !== link))}
            >
              <X aria-hidden />
            </Button>
          </div>
        ))}
        {links.length < MOST_LINKS && (
          <Button
            type="button"
            variant="outline"
            className="justify-self-start"
            onClick={() =>
              setLinks([
                ...links,
                {
                  key: Math.max(-1, ...links.map((l) => l.key)) + 1,
                  title: "",
                  url: "",
                },
              ])
            }
          >
            <Plus aria-hidden /> Add a link
          </Button>
        )}
      </fieldset>
      <ActionError error={action.error} />
      <Button disabled={action.pending} className="self-start">
        {action.pending
          ? "Saving…"
          : note
            ? "Save changes"
            : kind === "free"
              ? "Share notes"
              : "Next, add the pages"}
      </Button>
    </form>
  );
}
