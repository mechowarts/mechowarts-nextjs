"use client";

import { Download, Plus, Share2, X } from "lucide-react";
import {
  useEffect,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { readCoverMemory, saveCoverMemory } from "@/lib/cover-memory";
import type { CoverTools } from "@/lib/cover-pdf";
import {
  addEntry,
  coverFileName,
  kinds,
  nextNumber,
  suggestDates,
  type Cover,
  type CoverEntry,
  type CoverKind,
  type CoverStyle,
  type CoverTeacher,
} from "@/lib/report-cover";
import type { CoverMakerProps } from "./cover-maker";
import CoverPreview, { CREST } from "./cover-preview";

const OTHER = "other";
const MOST = 20;
const styles: [keyof CoverStyle, string][] = [
  ["logo", "RUET logo"],
  ["boxes", "Boxes around the names"],
  ["session", "Your session"],
  ["marks", "Space for marks and a signature"],
];
const usual: CoverStyle = {
  logo: true,
  boxes: false,
  session: true,
  marks: false,
};
const loadPdf = () => import("@/lib/cover-pdf");

function Field({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="grid content-start gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}
function TextField({
  id,
  label,
  onText,
  ...props
}: {
  id: string;
  label: string;
  onText: (text: string) => void;
} & ComponentProps<typeof Input>) {
  return (
    <Field id={id} label={label}>
      <Input
        id={id}
        maxLength={200}
        autoComplete="off"
        onChange={(e) => onText(e.target.value)}
        {...props}
      />
    </Field>
  );
}
function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="grid min-w-0 gap-4">
      <legend className="text-section text-ink mb-4">{title}</legend>
      {children}
    </fieldset>
  );
}

export default function CoverForm({
  courses,
  people,
  name: ownName,
  roll,
  session,
  today,
}: CoverMakerProps) {
  const [memory, setMemory] = useState(() => readCoverMemory(roll));
  const fresh = (code: string, kind: CoverKind): CoverEntry[] => {
    const dates = courses.find((c) => c.code === code)?.dates ?? [];
    const last = memory.numbers?.[code + " " + kind];
    return [
      {
        number: last ? nextNumber(last) : "01",
        topic: "",
        done: suggestDates(dates, today).done,
      },
    ];
  };
  const usualKind = (code: string): CoverKind =>
    courses.find((c) => c.code === code)?.lab === false
      ? "Assignment"
      : "Lab report";

  const [picked, setPicked] = useState(courses[0]?.code ?? OTHER);
  const course = courses.find((item) => item.code === picked);
  const [kind, setKind] = useState<CoverKind>(usualKind(picked));
  const [entries, setEntries] = useState(() => fresh(picked, kind));
  const [shown, setShown] = useState(0);
  const [submitted, setSubmitted] = useState(
    suggestDates(course?.dates ?? [], today).submitted,
  );
  const [own, setOwn] = useState({ code: "", title: "" });
  const [left, setLeft] = useState<string[]>([]);
  const [added, setAdded] = useState<CoverTeacher[]>([]);
  const [name, setName] = useState(memory.name ?? ownName);
  const [group, setGroup] = useState(memory.group ?? "");
  const [style, setStyle] = useState({ ...usual, ...memory.style });
  const [report, setReport] = useState<File | null>(null);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const [tools, setTools] = useState<CoverTools | null>(null);
  useEffect(() => {
    let here = true;
    loadPdf()
      .then((pdf) => pdf.loadCoverTools())
      .then((loaded) => here && setTools(loaded))
      .catch(
        () =>
          here &&
          setProblem(
            "The preview didn’t load. Check your internet and reload.",
          ),
      );
    return () => {
      here = false;
    };
  }, []);

  const lab = kind === "Lab report";
  const covers: Cover[] = entries.map((entry) => ({
    ...entry,
    kind,
    code: course?.code ?? own.code,
    course: course?.title ?? own.title,
    teachers: [
      ...(course?.teachers.filter((t) => !left.includes(t.name)) ?? []),
      ...added.filter((t) => t.name.trim()),
    ],
    name,
    roll,
    group,
    session,
    submitted,
    style,
  }));
  const seen = Math.min(shown, covers.length - 1);
  const missing =
    tools?.missing(
      covers
        .flatMap((c) => [
          c.number,
          c.topic,
          c.code,
          c.course,
          c.name,
          c.group,
          ...c.teachers.flatMap((t) => [t.name, t.designation, t.department]),
        ])
        .join(""),
    ) ?? [];
  const canShare =
    typeof navigator.canShare === "function" &&
    navigator.canShare({
      files: [new File([], "a.pdf", { type: "application/pdf" })],
    });

  function pick(code: string) {
    const next = usualKind(code);
    setPicked(code);
    setKind(next);
    setEntries(fresh(code, next));
    setShown(0);
    setLeft([]);
    setAdded([]);
    setSubmitted(
      suggestDates(courses.find((c) => c.code === code)?.dates ?? [], today)
        .submitted,
    );
  }
  const change = (at: number, part: Partial<CoverEntry>) => {
    setShown(at);
    setEntries(entries.map((e, i) => (i === at ? { ...e, ...part } : e)));
  };
  const changeAdded = (at: number, part: Partial<CoverTeacher>) =>
    setAdded(added.map((t, i) => (i === at ? { ...t, ...part } : t)));

  async function make(share: boolean) {
    setBusy(true);
    setProblem("");
    try {
      const pdf = await loadPdf();
      let logo = null;
      if (style.logo) {
        const response = await fetch(CREST.src);
        if (!response.ok) throw new Error("No logo");
        logo = {
          bytes: new Uint8Array(await response.arrayBuffer()),
          ratio: CREST.ratio,
        };
      }
      const pages = report ? await report.arrayBuffer() : undefined;
      if (pages) {
        const trouble = await pdf.checkReport(pages);
        if (trouble) return setProblem(trouble);
      }
      const bytes = await pdf.makeCoverPdf(covers, { logo, report: pages });
      const file = new File([bytes as BlobPart], coverFileName(covers), {
        type: "application/pdf",
      });
      if (share) await navigator.share({ files: [file] });
      else {
        const url = URL.createObjectURL(file);
        const link = document.createElement("a");
        link.href = url;
        link.download = file.name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
        toast.success("Saved as " + file.name);
      }
      const last = covers[covers.length - 1];
      const next = {
        name: name.trim() && name !== ownName ? name : undefined,
        group,
        style,
        numbers: {
          ...memory.numbers,
          ...(last.code && last.number
            ? { [last.code + " " + kind]: last.number }
            : {}),
        },
      };
      setMemory(next);
      saveCoverMemory(roll, next);
    } catch (error) {
      // Closing the share sheet is not a problem.
      if (!(error instanceof DOMException && error.name === "AbortError"))
        setProblem("The PDF wasn’t made. Check your internet and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-12">
      <form
        className="grid min-w-0 gap-10"
        onSubmit={(e) => {
          e.preventDefault();
          void make(false);
        }}
      >
        <Group title="The work">
          <div className="grid gap-4 sm:grid-cols-2" data-guide="cover-course">
            <Field id="cover-course" label="Course">
              <Select value={picked} onValueChange={pick}>
                <SelectTrigger id="cover-course" className="w-full min-w-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {courses.map((item) => (
                    <SelectItem key={item.code} value={item.code}>
                      {item.code} · {item.title}
                    </SelectItem>
                  ))}
                  <SelectItem value={OTHER}>Another course</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field id="cover-kind" label="Kind">
              <Select
                value={kind}
                onValueChange={(value) => {
                  setKind(value as CoverKind);
                  setEntries(fresh(picked, value as CoverKind));
                }}
              >
                <SelectTrigger id="cover-kind" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {kinds.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            {!course && (
              <>
                <TextField
                  id="own-code"
                  label="Course code"
                  maxLength={20}
                  value={own.code}
                  onText={(code) => setOwn({ ...own, code })}
                />
                <TextField
                  id="own-title"
                  label="Course title"
                  value={own.title}
                  onText={(title) => setOwn({ ...own, title })}
                />
              </>
            )}
          </div>
          <ol className="grid gap-6">
            {entries.map((entry, i) => (
              <li
                key={i}
                className="grid grid-cols-[6rem_minmax(0,1fr)] gap-4 sm:grid-cols-[6rem_minmax(0,1fr)_10rem]"
                onFocus={() => setShown(i)}
              >
                <TextField
                  id={"number-" + i}
                  label="Number"
                  maxLength={12}
                  value={entry.number}
                  onText={(number) => change(i, { number })}
                />
                <TextField
                  id={"topic-" + i}
                  label={lab ? "Name of the experiment" : "Topic"}
                  value={entry.topic}
                  onText={(topic) => change(i, { topic })}
                />
                {lab && (
                  <div className="max-sm:col-span-2">
                    <TextField
                      id={"done-" + i}
                      label="Date of experiment"
                      type="date"
                      value={entry.done}
                      onText={(done) => change(i, { done })}
                    />
                  </div>
                )}
                {entries.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="col-span-full justify-self-start"
                    aria-label={"Remove cover " + (i + 1)}
                    onClick={() => {
                      setEntries(entries.filter((_, n) => n !== i));
                      setShown(Math.max(0, i - 1));
                    }}
                  >
                    <X aria-hidden /> Remove
                  </Button>
                )}
              </li>
            ))}
          </ol>
          {entries.length < MOST && (
            <Button
              type="button"
              variant="outline"
              className="justify-self-start"
              data-guide="cover-more"
              onClick={() => {
                setEntries(addEntry(entries, course?.dates ?? [], submitted));
                setShown(entries.length);
              }}
            >
              <Plus aria-hidden />{" "}
              {lab ? "Add another experiment" : "Add another cover"}
            </Button>
          )}
          <div className="sm:max-w-60">
            <TextField
              id="submitted"
              label="Date of submission"
              type="date"
              value={submitted}
              onText={setSubmitted}
            />
          </div>
        </Group>

        <Group title="Submitted to">
          {!!course?.teachers.length && (
            <div className="grid">
              {course.teachers.map((teacher) => (
                <Label
                  key={teacher.name}
                  className="min-h-11 text-base font-normal"
                >
                  <Checkbox
                    checked={!left.includes(teacher.name)}
                    onCheckedChange={(on) =>
                      setLeft(
                        on
                          ? left.filter((item) => item !== teacher.name)
                          : [...left, teacher.name],
                      )
                    }
                  />
                  {teacher.name}
                </Label>
              ))}
            </div>
          )}
          {added.map((teacher, i) => (
            <div key={i} className="grid gap-4 sm:grid-cols-2">
              <TextField
                id={"teacher-" + i}
                label="Teacher"
                list="ruet-teachers"
                value={teacher.name}
                onText={(text) =>
                  changeAdded(
                    i,
                    people.find((person) => person.name === text) ?? {
                      name: text,
                    },
                  )
                }
              />
              <TextField
                id={"designation-" + i}
                label="Position"
                value={teacher.designation}
                onText={(designation) => changeAdded(i, { designation })}
              />
              <TextField
                id={"department-" + i}
                label="Department"
                value={teacher.department}
                onText={(department) => changeAdded(i, { department })}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="self-end justify-self-start"
                aria-label={"Remove teacher " + (teacher.name || i + 1)}
                onClick={() => setAdded(added.filter((_, n) => n !== i))}
              >
                <X aria-hidden /> Remove
              </Button>
            </div>
          ))}
          <datalist id="ruet-teachers">
            {people.map((person) => (
              <option key={person.name} value={person.name}>
                {person.designation}
              </option>
            ))}
          </datalist>
          {added.length < 3 && (
            <Button
              type="button"
              variant="outline"
              className="justify-self-start"
              onClick={() =>
                setAdded([
                  ...added,
                  { name: "", designation: "", department: "" },
                ])
              }
            >
              <Plus aria-hidden /> Add a teacher
            </Button>
          )}
        </Group>

        <Group title="Submitted by">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id="cover-name"
              label="Your name"
              maxLength={100}
              value={name}
              onText={setName}
            />
            <TextField
              id="cover-group"
              label="Group, if you have one"
              maxLength={40}
              value={group}
              onText={setGroup}
            />
          </div>
        </Group>

        <Group title="How it looks">
          <div className="grid gap-x-8 sm:grid-cols-2">
            {styles.map(([key, label]) => (
              <Label
                key={key}
                className="min-h-11 justify-between text-base font-normal"
              >
                {label}
                <Switch
                  checked={style[key]}
                  onCheckedChange={(on) => setStyle({ ...style, [key]: on })}
                />
              </Label>
            ))}
          </div>
        </Group>

        {covers.length === 1 && (
          <Group title="Join it to your report">
            <div className="grid gap-2" data-guide="cover-report">
              <Label htmlFor="cover-report">Your report as a PDF</Label>
              <Input
                id="cover-report"
                type="file"
                accept="application/pdf,.pdf"
                aria-describedby="cover-report-help"
                onChange={(e) => {
                  setProblem("");
                  setReport(e.target.files?.[0] ?? null);
                }}
              />
              <p
                id="cover-report-help"
                className="text-muted-foreground text-sm"
              >
                If you choose one, the cover becomes its first page. The file
                stays on your device.
              </p>
            </div>
          </Group>
        )}

        <div className="grid gap-3">
          {missing.length > 0 && (
            <p role="status" className="text-base">
              The cover can’t print {missing.join(" ")}. Write it in English
              letters instead.
            </p>
          )}
          {problem && (
            <p role="alert" className="text-destructive text-base">
              {problem}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <Button size="lg" className="text-base" disabled={busy || !tools}>
              <Download aria-hidden />
              {busy
                ? "Making the PDF"
                : covers.length > 1
                  ? "Download " + covers.length + " covers"
                  : report
                    ? "Download the report"
                    : "Download the cover"}
            </Button>
            {canShare && (
              <Button
                type="button"
                size="lg"
                variant="outline"
                className="text-base"
                disabled={busy || !tools}
                onClick={() => void make(true)}
              >
                <Share2 aria-hidden /> Share
              </Button>
            )}
          </div>
        </div>
      </form>

      <figure className="mx-auto w-full max-w-sm min-w-0 lg:sticky lg:top-6">
        <figcaption className="text-muted-foreground mb-2 text-sm">
          {covers.length > 1
            ? "Preview of cover " + (seen + 1) + " of " + covers.length
            : "Preview"}
        </figcaption>
        <div className="border-line border">
          {tools ? (
            <CoverPreview cover={covers[seen]} tools={tools} />
          ) : (
            <Skeleton className="aspect-[210/297] w-full rounded-none" />
          )}
        </div>
      </figure>
    </div>
  );
}
