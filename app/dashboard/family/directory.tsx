"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { ArrowLeft, Check, ListFilter, Search } from "lucide-react";
import { TopBarTools } from "@/components/shared/toolbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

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

/**
 * A grid of people, grouped, that filters while you type. The search and
 * filters sit in the top bar. Phones fold them into one button there.
 */
export default function Directory({
  label,
  placeholder,
  orders = ["Default order", "Name, A to Z"],
  orderBy = "name",
  groups,
  missing = "Try a shorter search.",
}: {
  label: string;
  placeholder: string;
  /** The order the members come in, and the one to offer beside it. */
  orders?: [string, string];
  orderBy?: "name" | "id";
  groups: DirectoryGroup[];
  /** What to say after a search that finds nobody. */
  missing?: string;
}) {
  const params = useSearchParams();
  const [query, setQuery] = useState(params?.get("q") ?? "");
  const [sorted, setSorted] = useState(params?.get("sort") === orderBy);
  const [only, setOnly] = useState("");
  const [searching, setSearching] = useState(!!query || sorted);
  const [filtering, setFiltering] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);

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

  const total = shown.reduce((sum, group) => sum + group.members.length, 0);

  function clear() {
    setQuery("");
    setSorted(false);
    setOnly("");
  }
  function closeSearch() {
    clear();
    setSearching(false);
    opener.current?.focus();
  }
  const option = (
    text: string,
    chosen: boolean,
    choose: () => void,
    matches?: number,
  ) => (
    <button
      key={text}
      type="button"
      aria-pressed={chosen}
      onClick={() => {
        choose();
        setFiltering(false);
      }}
      className={cn(
        "flex min-h-11 items-center gap-2 rounded-lg px-3 text-left text-base",
        chosen ? "bg-selected text-action font-semibold" : "hover:bg-muted",
      )}
    >
      <span className="flex-1">{text}</span>
      {matches !== undefined && (
        <span className="text-muted-foreground text-sm font-normal tabular-nums">
          {matches}
        </span>
      )}
      <Check aria-hidden className={cn("size-4", !chosen && "invisible")} />
    </button>
  );
  const grouped = shown.length > 1;

  return (
    <>
      <TopBarTools>
        <Button
          ref={opener}
          data-guide="search"
          variant="ghost"
          size="icon-lg"
          aria-label={"Search " + label}
          title="Search"
          className="text-muted-foreground lg:hidden"
          onClick={() => {
            flushSync(() => setSearching(true));
            input.current?.focus();
          }}
        >
          <Search className="size-5" aria-hidden />
        </Button>
        <form
          role="search"
          data-guide="search"
          onSubmit={(event) => {
            event.preventDefault();
            input.current?.blur();
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape" && !filtering) closeSearch();
          }}
          className={cn(
            "bg-sheet flex items-center gap-2",
            searching
              ? "max-lg:absolute max-lg:inset-0 max-lg:z-10 max-lg:px-2 max-lg:pt-[env(safe-area-inset-top)]"
              : "max-lg:hidden",
          )}
        >
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            aria-label="Close search"
            className="text-muted-foreground lg:hidden"
            onClick={closeSearch}
          >
            <ArrowLeft className="size-5" aria-hidden />
          </Button>
          <Input
            ref={input}
            name="q"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={placeholder}
            aria-label={"Search " + label}
            className="min-w-0 flex-1 lg:w-56 xl:w-80"
          />
          <Popover open={filtering} onOpenChange={setFiltering}>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                aria-label={"Filter and sort, " + (only || "everyone")}
                className={cn(
                  "max-lg:size-11 max-lg:p-0",
                  (only || sorted) && "border-action bg-selected text-action",
                )}
              >
                <ListFilter aria-hidden />
                <span className="max-lg:hidden">
                  {only || (grouped ? "Everyone" : "Sort")}
                </span>
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="grid w-64 gap-3 p-2">
              {grouped && (
                <div role="group" aria-label="Show" className="grid gap-1">
                  <p className="text-muted-foreground px-3 pt-1 text-sm">
                    Show
                  </p>
                  {option("Everyone", !only, () => setOnly(""), total)}
                  {shown.map(({ title, members }) =>
                    option(
                      title,
                      only === title,
                      () => setOnly(title),
                      members.length,
                    ),
                  )}
                </div>
              )}
              <div role="group" aria-label="Sort by" className="grid gap-1">
                <p className="text-muted-foreground px-3 pt-1 text-sm">
                  Sort by
                </p>
                {option(orders[0], !sorted, () => setSorted(false))}
                {option(orders[1], sorted, () => setSorted(true))}
              </div>
            </PopoverContent>
          </Popover>
        </form>
      </TopBarTools>
      <div
        className={cn(
          "flex flex-wrap items-center gap-x-4",
          !words.length && !only && "sr-only",
        )}
      >
        <p role="status" className="text-base wrap-anywhere">
          {words.length
            ? count
              ? count + (count === 1 ? " match" : " matches")
              : "No matches for “" + query.trim() + "”. " + missing
            : ""}
        </p>
        {(!!words.length || only) && (
          <Button variant="ghost" onClick={clear}>
            Clear
          </Button>
        )}
      </div>
      {visible.map(({ title, members }) =>
        members.length ? (
          <section key={title} aria-label={title}>
            {grouped && <h2 className="text-section mb-3">{title}</h2>}
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))] gap-3">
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
