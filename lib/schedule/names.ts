/** Text without spaces around it or two in a row. */
export const tidy = (text: string) => text.trim().replace(/\s+/g, " ");

/** "chem 1127" and "Chem  1127" are one course. */
export const codeKey = (code: string) => code.replace(/\s+/g, "").toLowerCase();

/** Names that differ only in capitals and spaces are one teacher's. */
export const nameKey = (name: string) => tidy(name).toLowerCase();

type Named = { name: string; fullName?: string | null };

/** The teacher somebody means, by the name on the timetable or the full one. */
export function findTeacher<T extends Named>(teachers: T[], text: string) {
  const key = nameKey(text);
  return (
    teachers.find(({ name }) => name === tidy(text)) ??
    teachers.find(({ name }) => nameKey(name) === key) ??
    teachers.find(({ fullName }) => fullName && nameKey(fullName) === key)
  );
}

/** "1 credit", "3 credits". */
export const counted = (count: number, one: string, many = one + "s") =>
  `${count} ${count === 1 ? one : many}`;

/** How many letters to add, drop or change to turn one text into the other. */
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(
        row[j] + 1,
        next[j - 1] + 1,
        row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    row = next;
  }
  return row[b.length];
}

/** Teachers whose name is nearly this one, the nearest first. */
export function similarTeachers<T extends Named>(teachers: T[], text: string) {
  const key = nameKey(text);
  if (key.length < 3) return [];
  const slips = key.length < 6 ? 1 : 3;
  return teachers
    .map((teacher) => ({
      teacher,
      away: Math.min(
        ...[teacher.name, teacher.fullName ?? teacher.name]
          .map(nameKey)
          .map((name) =>
            name.length > 2 && (name.includes(key) || key.includes(name))
              ? 1
              : distance(name, key),
          ),
      ),
    }))
    .filter(({ away }) => away <= slips)
    .sort((a, b) => a.away - b.away)
    .slice(0, 3)
    .map(({ teacher }) => teacher);
}

/** "a, b and c" */
export const listed = (items: string[]) =>
  new Intl.ListFormat("en-GB").format(items);
