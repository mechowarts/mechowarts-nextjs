"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Choice from "@/components/shared/choice";
import FilterPills from "@/components/shared/filter-pills";

export type DirectoryGroup = {
  title: string;
  members: {
    id: string;
    name: string;
    /** Everything a search can find this person by. */
    keywords: (string | null | undefined)[];
    card: ReactNode;
  }[];
};

/** A grid of people, grouped, that filters while you type. */
export default function Directory({
  label,
  placeholder,
  orders = ["Default order", "Name, A to Z"],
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
  const [only, setOnly] = useState("");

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
  const shown = groups
    .filter((group) => group.members.length)
    .map((group) => {
      const members = group.members.filter((member) => {
        const text = [member.name, ...member.keywords].join(" ").toLowerCase();
        return words.every((word) => text.includes(word));
      });
      if (sorted) members.sort((a, b) => a[orderBy].localeCompare(b[orderBy]));
      return { ...group, members };
    });
  const visible = shown.filter((group) => !only || group.title === only);
  const count = visible.reduce((sum, group) => sum + group.members.length, 0);

  return (
    <>
      <div className="grid gap-3">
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
            className="min-w-0 basis-full sm:max-w-md sm:flex-1"
          />
          <Choice
            label="Sort within groups"
            className="max-sm:flex-1"
            value={sorted ? orderBy : "default"}
            options={[
              ["default", orders[0]],
              [orderBy, orders[1]],
            ]}
            onChange={(order) => setSorted(order === orderBy)}
          />
          {(query || sorted || only) && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setQuery("");
                setSorted(false);
                setOnly("");
              }}
            >
              Clear
            </Button>
          )}
        </form>
        {shown.length > 1 && (
          <FilterPills
            label={"Show " + label}
            value={only}
            onChange={setOnly}
            options={[
              {
                value: "",
                label: "Everyone",
                count: shown.reduce((sum, g) => sum + g.members.length, 0),
              },
              ...shown.map(({ title, members }) => ({
                value: title,
                label: title,
                count: members.length,
              })),
            ]}
          />
        )}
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
      {visible.map(({ title, members }) =>
        members.length ? (
          <section key={title} aria-label={title}>
            <h2 className="text-section mb-3">{title}</h2>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-3">
              {members.map((member) => (
                <li key={member.id} className="min-w-0">
                  {member.card}
                </li>
              ))}
            </ul>
          </section>
        ) : null,
      )}
    </>
  );
}
