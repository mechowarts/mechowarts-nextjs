import {
  kinds,
  type Cover,
  type CoverEntry,
  type CoverTeacher,
} from "./report-cover";

/*
 * Takes covers from Mechowarts to Itqan for printing. Both projects keep this
 * same file. The covers travel after the # in the link, which browsers never
 * send to a server.
 */
const KEY = "#covers=";
const MOST_COVERS = 20;
const MOST_TEACHERS = 12;

/** The link that puts these covers in an Itqan order. */
export function coverLink(site: string, covers: Cover[]) {
  const [cover] = covers;
  const entries = covers.map(({ number, topic, done }) => ({
    number,
    topic,
    done,
  }));
  return (
    new URL("/cover", site).href +
    KEY +
    encodeURIComponent(JSON.stringify({ cover, entries }))
  );
}

type Loose<T> = Partial<Record<keyof T, unknown>>;
const text = (value: unknown, most = 200) =>
  typeof value === "string" ? value.slice(0, most) : "";

/**
 * The covers in a link, or null if it carries none. Anyone can write a link, so
 * every value is checked. A link that can't be read gives an empty list.
 */
export function readCoverLink(hash: string): Cover[] | null {
  if (!hash.startsWith(KEY)) return null;
  try {
    const sent = JSON.parse(decodeURIComponent(hash.slice(KEY.length))) as {
      cover: Loose<Cover>;
      entries: Loose<CoverEntry>[];
    };
    const { cover } = sent;
    const kind = kinds.find((item) => item === cover.kind);
    if (!kind) return [];
    const style = (cover.style ?? {}) as Loose<Cover["style"]>;
    const teachers = Array.isArray(cover.teachers)
      ? (cover.teachers as Loose<CoverTeacher>[])
      : [];
    const shared = {
      kind,
      code: text(cover.code),
      course: text(cover.course),
      teachers: teachers.slice(0, MOST_TEACHERS).map((teacher) => ({
        name: text(teacher.name),
        designation: text(teacher.designation),
        department: text(teacher.department),
      })),
      name: text(cover.name),
      roll: text(cover.roll, 12),
      department: text(cover.department),
      section: text(cover.section, 20),
      group: text(cover.group, 40),
      session: text(cover.session, 20),
      submitted: text(cover.submitted, 10),
      style: {
        logo: style.logo === true,
        boxes: style.boxes === true,
        session: style.session === true,
        marks: style.marks === true,
      },
    };
    return sent.entries.slice(0, MOST_COVERS).map((entry) => ({
      ...shared,
      number: text(entry.number, 12),
      topic: text(entry.topic),
      done: text(entry.done, 10),
    }));
  } catch {
    return [];
  }
}
