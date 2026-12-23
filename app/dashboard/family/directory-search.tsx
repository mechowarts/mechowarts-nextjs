import Form from "next/form";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export type DirectoryProps = {
  searchParams?: Promise<{ q?: string | string[]; sort?: string | string[] }>;
};

export async function directoryOptions({ searchParams }: DirectoryProps) {
  const params = await searchParams;
  const q = typeof params?.q === "string" ? params.q.trim() : "";
  const sorted = params?.sort === "name";
  const words = q.toLowerCase().split(/\s+/);
  function matches(...values: (string | null | undefined)[]) {
    const text = values.join(" ").toLowerCase();
    return words.every((word) => text.includes(word));
  }
  function order<T>(items: T[], name: (item: T) => string) {
    return sorted
      ? [...items].sort((a, b) => name(a).localeCompare(name(b)))
      : items;
  }
  return { q, sorted, matches, order };
}

export default function DirectorySearch({
  page,
  q,
  sorted,
  count,
}: {
  page: "students" | "teachers" | "staff";
  q: string;
  sorted: boolean;
  count: number;
}) {
  const path = "/dashboard/family/" + page;
  const placeholder = {
    students: "Name, roll or series",
    teachers: "Name, designation or office",
    staff: "Name, role or office",
  }[page];
  return (
    <div className="grid gap-2">
      <Form
        action={path}
        key={q + ":" + sorted}
        role="search"
        className="flex flex-wrap items-center gap-2"
      >
        <Input
          name="q"
          type="search"
          defaultValue={q}
          placeholder={placeholder}
          aria-label={"Search " + page}
          className="min-w-0 basis-full sm:min-w-48 sm:flex-1"
        />
        <select
          className="border-input h-10 min-w-0 flex-1 rounded-md border px-2 text-sm sm:flex-none"
          aria-label="Sort within groups"
          name="sort"
          defaultValue={sorted ? "name" : "default"}
        >
          <option value="default">Default order</option>
          <option value="name">Name A–Z</option>
        </select>
        <Button type="submit">Search</Button>
        {(q || sorted) && (
          <Button asChild variant="ghost">
            <Link href={path}>Clear</Link>
          </Button>
        )}
      </Form>
      {q && (
        <p
          role="status"
          className="text-muted-foreground text-sm wrap-anywhere"
        >
          {count
            ? count + (count === 1 ? " match" : " matches") + " for “" + q + "”"
            : "No matches for “" +
              q +
              "”. Try a shorter search or clear the filters."}
        </p>
      )}
    </div>
  );
}
