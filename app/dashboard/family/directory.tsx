"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export type DirectoryGroup = {
  title: string;
  /** Shown under the title, even when the group has nobody in it. */
  intro?: ReactNode;
  members: {
    id: string;
    name: string;
    /** Everything a search can find this person by. */
    keywords: (string | null | undefined)[];
    card: ReactNode;
  }[];
};

/** A list of people, grouped, that filters while you type. */
export default function Directory({
  label,
  placeholder,
  orders = ["Default order", "Name A–Z"],
  orderBy = "name",
  groups,
}: {
  label: string;
  placeholder: string;
  /** The order the members come in, and the one to offer beside it. */
  orders?: [string, string];
  orderBy?: "name" | "id";
  groups: DirectoryGroup[];
}) {
  const params = useSearchParams();
  const [query, setQuery] = useState(params?.get("q") ?? "");
  const [sorted, setSorted] = useState(params?.get("sort") === orderBy);

  // Keeps the address shareable without asking the server again.
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = new URLSearchParams();
      if (query.trim()) next.set("q", query.trim());
      if (sorted) next.set("sort", orderBy);
      const search = next.size ? "?" + next : "";
      if (search !== window.location.search)
        window.history.replaceState(
          null,
          "",
          window.location.pathname + search,
        );
    }, 300);
    return () => clearTimeout(timer);
  }, [query, sorted, orderBy]);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = groups.map((group) => {
    const members = group.members.filter((member) => {
      const text = [member.name, ...member.keywords].join(" ").toLowerCase();
      return words.every((word) => text.includes(word));
    });
    if (sorted) members.sort((a, b) => a[orderBy].localeCompare(b[orderBy]));
    return { ...group, members };
  });
  const count = shown.reduce((sum, group) => sum + group.members.length, 0);

  return (
    <>
      <div className="grid gap-2">
        <form
          role="search"
          className="flex flex-wrap items-center gap-2"
          onSubmit={(event) => event.preventDefault()}
        >
          <Input
            name="q"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={placeholder}
            aria-label={"Search " + label}
            className="min-w-0 basis-full sm:min-w-48 sm:flex-1"
          />
          <select
            className="border-input h-10 min-w-0 flex-1 rounded-md border px-2 text-sm sm:flex-none"
            aria-label="Sort within groups"
            name="sort"
            value={sorted ? orderBy : "default"}
            onChange={(event) => setSorted(event.target.value === orderBy)}
          >
            <option value="default">{orders[0]}</option>
            <option value={orderBy}>{orders[1]}</option>
          </select>
          {(query || sorted) && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setQuery("");
                setSorted(false);
              }}
            >
              Clear
            </Button>
          )}
        </form>
        <p
          role="status"
          className="text-muted-foreground text-sm wrap-anywhere empty:hidden"
        >
          {words.length
            ? count
              ? count + (count === 1 ? " match" : " matches")
              : "No matches for “" + query.trim() + "”. Try a shorter search."
            : ""}
        </p>
      </div>
      {shown.map(({ title, intro, members }) =>
        members.length || (intro && !words.length) ? (
          <section key={title} aria-label={title}>
            <h2 className="mb-3 flex items-center gap-2 text-base font-semibold">
              {title}
              {members.length > 0 && (
                <span className="text-muted-foreground text-sm font-normal">
                  {members.length}
                </span>
              )}
            </h2>
            {intro && <div className="mb-3">{intro}</div>}
            {members.length > 0 && (
              <ul className="bg-card grid divide-y rounded-xl border lg:grid-cols-2 lg:[&>li]:border-b lg:[&>li:last-child]:border-b-0 lg:[&>li:nth-child(odd):not(:last-child)]:border-r lg:[&>li:nth-last-child(2):nth-child(odd)]:border-b-0">
                {members.map((member) => (
                  <li key={member.id} className="min-w-0 p-4 text-sm sm:p-5">
                    {member.card}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : null,
      )}
    </>
  );
}
