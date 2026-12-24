"use client";

import NewGroup from "./new-group";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  LoaderCircle,
  MessageSquareText,
  Search,
  Send,
  Users,
  X,
} from "lucide-react";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyMedia,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldLabel } from "@/components/ui/field";
import { Marker, MarkerContent } from "@/components/ui/marker";
import { Message, MessageContent } from "@/components/ui/message";
import {
  MessageScrollerProvider,
  MessageScroller,
  MessageScrollerViewport,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerButton,
} from "@/components/ui/message-scroller";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { refreshChat, olderMessages, sendMessage } from "@/lib/chat/actions";
import {
  GROUP,
  isRoom,
  MESSAGE_LIMIT,
  mergeMessages,
  threadFor,
  type ChatMessage,
  type Person,
} from "@/lib/chat/model";

type Snapshot = Awaited<ReturnType<typeof refreshChat>>;
const day = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dhaka",
  day: "numeric",
  month: "short",
  year: "numeric",
});
const time = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Dhaka",
  hour: "numeric",
  minute: "2-digit",
});
// The dot is decorative: every place that shows it also says "Online".
function Face({ person, online }: { person: Person; online?: boolean }) {
  if (isRoom(person.roll))
    return (
      <span className="bg-primary text-primary-foreground grid size-10 shrink-0 place-items-center rounded-xl">
        <Users aria-hidden className="size-5" />
      </span>
    );
  return (
    <Avatar size="lg">
      {person.image && <AvatarImage src={person.image} alt="" />}
      <AvatarFallback>
        {person.name === person.roll
          ? person.roll.slice(-3)
          : person.name
              .split(/\s+/)
              .slice(0, 2)
              .map((word) => word[0])
              .join("")
              .toUpperCase()}
      </AvatarFallback>
      {online && <AvatarBadge aria-hidden className="bg-online ring-card" />}
    </Avatar>
  );
}

function previewMap(previews: ChatMessage[], me: string) {
  return new Map(previews.map((m) => [threadFor(m, me), m]));
}
export default function Chat({
  people,
  initial,
  incomplete,
  initialThread = GROUP,
}: {
  people: Person[];
  initial: Snapshot;
  incomplete: boolean;
  initialThread?: string;
}) {
  const { me } = initial;
  const [thread, setThread] = useState(initialThread);
  const [mobileOpen, setMobileOpen] = useState(initialThread !== GROUP);
  const [search, setSearch] = useState("");
  const [previews, setPreviews] = useState(() =>
    previewMap(initial.previews, me),
  );
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<ChatMessage[]>([]);
  const [pending, setPending] = useState<string | null>(null);
  const [failed, setFailed] = useState<Record<string, string>>({});
  const attempts = useRef(
    new Map<string, { body: string; clientId: string }>(),
  );
  const series = me.slice(0, 2);
  const [groups, setGroups] = useState(initial.groups);
  const [online, setOnline] = useState(() => new Set(initial.online));
  const room: Person = { roll: GROUP, name: series + " Series", image: null };
  const directory = new Map(people.map((p) => [p.roll, p]));
  for (const roll of previews.keys())
    if (!isRoom(roll) && !directory.has(roll))
      directory.set(roll, { roll, name: roll, image: null });
  const rooms = groups.map((g) => ({ ...g, image: null }));
  const active =
    rooms.find((g) => g.roll === thread) ?? directory.get(thread) ?? room;
  const query = search.trim().toLowerCase();
  const contacts = [...directory.values()]
    .filter(
      (p) =>
        p.roll !== me &&
        (p.name.toLowerCase().includes(query) || p.roll.includes(query)),
    )
    .sort(
      (a, b) =>
        (previews.get(b.roll)?.id ?? 0) - (previews.get(a.roll)?.id ?? 0),
    );
  const recent = contacts.filter((p) => previews.has(p.roll));
  const others = contacts.filter((p) => !previews.has(p.roll));
  const classmates = [...online].filter(
    (roll) => roll !== me && roll.startsWith(series),
  ).length;
  function open(roll: string) {
    setThread(roll);
    setMobileOpen(true);
  }
  function row(person: Person) {
    const preview = previews.get(person.roll);
    const group = isRoom(person.roll);
    const prefix =
      preview?.sender === me
        ? "You · "
        : group && preview
          ? (directory.get(preview.sender)?.name ?? preview.sender) + " · "
          : "";
    return (
      <button
        key={person.roll}
        type="button"
        onClick={() => open(person.roll)}
        aria-current={thread === person.roll ? "true" : undefined}
        className={cn(
          "hover:bg-muted/60 focus-visible:ring-ring flex w-full min-w-0 items-center gap-3 rounded-xl p-3 text-left focus-visible:ring-2 focus-visible:ring-inset",
          thread === person.roll && "bg-secondary text-secondary-foreground",
        )}
      >
        <Face person={person} online={online.has(person.roll)} />
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex items-baseline gap-2">
            <span className="min-w-0 flex-1 truncate text-sm font-semibold">
              {person.name}
            </span>
            {preview && (
              <time
                dateTime={preview.createdAt}
                title={day.format(new Date(preview.createdAt))}
                className="text-muted-foreground text-[11px]"
              >
                {time.format(new Date(preview.createdAt))}
              </time>
            )}
          </span>
          <span className="text-muted-foreground flex items-baseline gap-2 text-xs">
            <span className="min-w-0 flex-1 truncate">
              {preview
                ? prefix + preview.body
                : group
                  ? person.roll === GROUP
                    ? "Class group"
                    : "Private group"
                  : person.roll}
            </span>
            {online.has(person.roll) && (
              <span className="text-[11px]">Online</span>
            )}
          </span>
        </span>
      </button>
    );
  }
  const draft = drafts[thread] ?? "";
  async function send() {
    const body = draft.trim();
    if (!body || pending) return;
    const previous = attempts.current.get(thread);
    const request =
      previous?.body === body
        ? previous
        : { clientId: crypto.randomUUID(), body };
    attempts.current.set(thread, request);
    setPending(thread);
    setFailed((current) => ({ ...current, [thread]: "" }));
    try {
      const result = await sendMessage({
        ...request,
        thread,
        expectedRoll: me,
      });
      if (!result.message) {
        setFailed((current) => ({ ...current, [thread]: result.error }));
        return;
      }
      const message = result.message;
      attempts.current.delete(thread);
      setSent((current) => [...current, message]);
      setPreviews((prev) => new Map(prev).set(thread, message));
      setDrafts((current) => ({ ...current, [thread]: "" }));
    } catch {
      setFailed((current) => ({
        ...current,
        [thread]: "Message not sent. Check your connection and try again.",
      }));
    } finally {
      setPending(null);
    }
  }
  return (
    <div className="bg-card flex h-full min-h-0">
      <aside
        aria-label="Conversations"
        className={cn(
          "min-h-0 w-full shrink-0 flex-col border-r lg:flex lg:w-64 xl:w-72 2xl:w-80",
          mobileOpen ? "max-lg:hidden" : "max-lg:flex",
        )}
      >
        <div className="p-3">
          <div className="relative">
            <label className="sr-only" htmlFor="chat-search">
              Search by name or roll
            </label>
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              id="chat-search"
              type="search"
              className="rounded-lg pr-9 pl-9 [&::-webkit-search-cancel-button]:hidden"
              placeholder="Search by name or roll"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {search && (
              <Button
                variant="ghost"
                size="icon-sm"
                className="absolute top-1/2 right-1 -translate-y-1/2"
                aria-label="Clear search"
                onClick={() => setSearch("")}
              >
                <X />
              </Button>
            )}
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
          {(!query || room.name.toLowerCase().includes(query)) && row(room)}
          <NewGroup
            people={people}
            me={me}
            created={(g) => {
              setGroups((prev) => [
                g,
                ...prev.filter((p) => p.roll !== g.roll),
              ]);
              setSearch("");
              open(g.roll);
            }}
          />
          {rooms.filter((g) => g.name.toLowerCase().includes(query)).map(row)}
          {incomplete && (
            <p
              role="status"
              className="text-muted-foreground px-3 py-2 text-xs"
            >
              Some students could not be loaded. Refresh to try again.
            </p>
          )}
          {recent.length > 0 && (
            <>
              <h2 className="text-muted-foreground px-3 pt-5 pb-1 text-xs font-semibold">
                Direct messages
              </h2>
              {recent.map(row)}
            </>
          )}
          {others.length > 0 && (
            <>
              <h2 className="text-muted-foreground px-3 pt-5 pb-1 text-xs font-semibold">
                Students
              </h2>
              {others.map(row)}
            </>
          )}
          {!contacts.length && (
            <p className="text-muted-foreground px-3 py-6 text-sm">
              {query
                ? "No students match your search."
                : "Other students will appear here when they join."}
            </p>
          )}
        </div>
      </aside>
      <section
        aria-label={active.name}
        className={cn(
          "min-h-0 min-w-0 flex-1 flex-col lg:flex",
          mobileOpen ? "max-lg:flex" : "max-lg:hidden",
        )}
      >
        <div className="flex shrink-0 items-center gap-3 border-b px-3 py-3 md:px-5">
          <Button
            className="xl:hidden"
            variant="ghost"
            size="icon-sm"
            aria-label="Back to conversations"
            onClick={() => setMobileOpen(false)}
          >
            <ArrowLeft />
          </Button>
          <Face person={active} online={online.has(active.roll)} />
          <div className="min-w-0">
            <h2 className="truncate font-semibold">{active.name}</h2>
            <p className="text-muted-foreground text-xs">
              {thread === GROUP
                ? "Class group · " +
                  (classmates
                    ? classmates +
                      (classmates === 1 ? " classmate" : " classmates") +
                      " online"
                    : "Mechatronics Engineering")
                : isRoom(thread)
                  ? "Private group"
                  : active.roll +
                    (online.has(active.roll) ? " · Online" : " · Offline")}
            </p>
          </div>
        </div>
        <Transcript
          key={thread}
          thread={thread}
          initial={initial}
          directory={directory}
          sent={sent}
          setGroups={setGroups}
          setOnline={setOnline}
          setPreviews={setPreviews}
          open={open}
        />
        <form
          className="safe-bottom flex flex-col gap-2 border-t p-3 md:p-4"
          onSubmit={(event) => {
            event.preventDefault();
            void send();
          }}
        >
          {failed[thread] && (
            <Alert variant="destructive">
              <AlertDescription>{failed[thread]}</AlertDescription>
            </Alert>
          )}
          <div className="flex items-end gap-2">
            <Field className="min-w-0 flex-1">
              <FieldLabel htmlFor="chat-message" className="sr-only">
                Message {active.name}
              </FieldLabel>
              <Textarea
                id="chat-message"
                className="max-h-36 min-h-11 rounded-xl"
                rows={1}
                placeholder={"Message " + active.name}
                maxLength={MESSAGE_LIMIT}
                value={draft}
                readOnly={pending === thread}
                onChange={(e) => {
                  setDrafts({ ...drafts, [thread]: e.target.value });
                  if (failed[thread]) setFailed({ ...failed, [thread]: "" });
                }}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey &&
                    !event.nativeEvent.isComposing
                  ) {
                    event.preventDefault();
                    event.currentTarget.form?.requestSubmit();
                  }
                }}
              />
            </Field>
            <Button
              size="icon"
              className="size-11 rounded-lg"
              type="submit"
              aria-label="Send message"
              disabled={!draft.trim() || !!pending}
            >
              {pending === thread ? (
                <LoaderCircle className="animate-spin" />
              ) : (
                <Send />
              )}
            </Button>
          </div>
          {draft.length > MESSAGE_LIMIT - 300 && (
            <span className="text-muted-foreground text-right text-xs">
              {draft.length} / {MESSAGE_LIMIT}
            </span>
          )}
        </form>
      </section>
    </div>
  );
}
function Transcript({
  thread,
  initial,
  directory,
  sent,
  setGroups,
  setOnline,
  setPreviews,
  open,
}: {
  thread: string;
  initial: Snapshot;
  directory: Map<string, Person>;
  sent: ChatMessage[];
  setGroups: React.Dispatch<React.SetStateAction<Snapshot["groups"]>>;
  setOnline: React.Dispatch<React.SetStateAction<Set<string>>>;
  setPreviews: React.Dispatch<React.SetStateAction<Map<string, ChatMessage>>>;
  open: (roll: string) => void;
}) {
  const me = initial.me;
  const [page, setPage] = useState<Pick<Snapshot, "messages" | "more"> | null>(
    thread === GROUP ? initial : null,
  );
  const [offline, setOffline] = useState(false);
  const [loading, setLoading] = useState(false);
  const [olderError, setOlderError] = useState(false);
  useEffect(() => {
    let stopped = false,
      busy = false;
    async function refresh() {
      if (busy || document.hidden) return;
      busy = true;
      try {
        const result = await refreshChat(thread);
        if (stopped) return;
        if (result.me !== me) {
          window.location.reload();
          return;
        }
        setOffline(false);
        setOnline(new Set(result.online));
        setPage((current) => {
          if (
            !current?.messages.length ||
            (result.more &&
              result.messages[0].id >
                current.messages[current.messages.length - 1].id)
          )
            return result;
          return {
            messages: mergeMessages(current.messages, result.messages),
            more: current.more,
          };
        });
        setGroups((current) => [
          ...result.groups,
          ...current.filter(
            (g) => !result.groups.some((r) => r.roll === g.roll),
          ),
        ]);
        setPreviews((current) => {
          const next = new Map(current);
          for (const m of result.previews) {
            const key = threadFor(m, me);
            if ((next.get(key)?.id ?? 0) < m.id) next.set(key, m);
          }
          return next;
        });
      } catch {
        if (stopped) return;
        setOffline(true);
        // Without a refresh these statuses would only go stale.
        setOnline(new Set());
      } finally {
        busy = false;
      }
    }
    void refresh();
    const timer = window.setInterval(refresh, 7000);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [me, thread, setPreviews, setGroups, setOnline]);
  async function earlier() {
    if (!page?.messages.length || loading) return;
    setLoading(true);
    setOlderError(false);
    try {
      const result = await olderMessages(thread, page.messages[0].id);
      if (result.me !== me) {
        window.location.reload();
        return;
      }
      setPage((current) =>
        current && current.messages[0]?.id === page.messages[0].id
          ? {
              messages: mergeMessages(current.messages, result.messages),
              more: result.more,
            }
          : current,
      );
    } catch {
      setOlderError(true);
    } finally {
      setLoading(false);
    }
  }
  const messages = mergeMessages(
    page?.messages ?? [],
    sent.filter(
      (m) =>
        threadFor(m, me) === thread && m.id > (page?.messages.at(-1)?.id ?? 0),
    ),
  );
  return (
    <>
      {offline && (
        <Alert>
          <AlertDescription>
            Couldn’t refresh messages. Retrying automatically.
          </AlertDescription>
        </Alert>
      )}
      {!messages.length ? (
        !page ? (
          <div
            className="flex-1 space-y-4 overflow-hidden p-5"
            role="status"
            aria-label="Loading messages"
          >
            <Skeleton className="h-12 w-2/5" />
            <Skeleton className="ml-auto h-12 w-1/3" />
          </div>
        ) : (
          <Empty className="min-h-0 flex-1 overflow-auto">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <MessageSquareText />
              </EmptyMedia>
              <EmptyTitle>Start the conversation</EmptyTitle>
              <EmptyDescription>
                {thread === GROUP
                  ? "Everyone in your series can read messages here."
                  : isRoom(thread)
                    ? "Only group members can read messages here."
                    : "Only you and this student can read this conversation."}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )
      ) : (
        <MessageScrollerProvider autoScroll defaultScrollPosition="end">
          <MessageScroller className="flex-1">
            <MessageScrollerViewport
              preserveScrollOnPrepend
              aria-label="Messages"
            >
              <MessageScrollerContent className="gap-3 p-4 md:p-6">
                {page?.more && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="self-center"
                    disabled={loading}
                    onClick={earlier}
                  >
                    {loading
                      ? "Loading…"
                      : olderError
                        ? "Retry loading earlier messages"
                        : "Load earlier messages"}
                  </Button>
                )}
                {messages.map((message, i) => {
                  const mine = message.sender === me;
                  const person = directory.get(message.sender);
                  const date = new Date(message.createdAt);
                  const newDay =
                    !i ||
                    day.format(date) !==
                      day.format(new Date(messages[i - 1].createdAt));
                  const showSender =
                    isRoom(thread) &&
                    !mine &&
                    (newDay || messages[i - 1].sender !== message.sender);
                  const align = mine ? "end" : "start";
                  return (
                    <MessageScrollerItem
                      messageId={String(message.id)}
                      key={message.id}
                    >
                      {newDay && (
                        <Marker variant="separator" className="my-4">
                          <MarkerContent>{day.format(date)}</MarkerContent>
                        </Marker>
                      )}
                      <Message align={align}>
                        <MessageContent className="gap-1">
                          {showSender &&
                            (person ? (
                              <button
                                type="button"
                                className="hover:text-primary flex items-center gap-2 self-start text-xs font-semibold"
                                onClick={() => open(person.roll)}
                              >
                                <Face person={person} />
                                {person.name}
                              </button>
                            ) : (
                              <span className="text-xs font-semibold">
                                {message.sender}
                              </span>
                            ))}
                          <Bubble
                            align={align}
                            variant={mine ? "default" : "outline"}
                          >
                            <BubbleContent
                              className={cn(
                                "rounded-2xl px-3 py-2 wrap-anywhere whitespace-pre-wrap",
                                mine ? "rounded-br-sm" : "rounded-bl-sm",
                              )}
                            >
                              {message.body}
                            </BubbleContent>
                            <time
                              className={cn(
                                "text-muted-foreground text-[11px]",
                                mine && "self-end",
                              )}
                              dateTime={message.createdAt}
                            >
                              {time.format(date)}
                            </time>
                          </Bubble>
                        </MessageContent>
                      </Message>
                    </MessageScrollerItem>
                  );
                })}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
        </MessageScrollerProvider>
      )}
    </>
  );
}
