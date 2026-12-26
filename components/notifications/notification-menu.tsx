"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, Bell, ChevronRight, Undo2 } from "lucide-react";
import ResultEntry from "@/components/schedule/result-entry";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import type { Note } from "@/lib/notifications/feed";
import { cn } from "@/lib/utils";
import NotificationItem from "./notification-item";
import NotificationSettings from "./notification-settings";
import { useNotifications } from "./use-notifications";
import { usePushSettings } from "./use-push-settings";

export default function NotificationMenu(props: {
  onNavigate: (href: string) => void;
}) {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <Menu {...props} />
    </QueryClientProvider>
  );
}

function Menu({ onNavigate }: { onNavigate: (href: string) => void }) {
  const [open, setOpen] = useState(false);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [marksFor, setMarksFor] = useState<Note | null>(null);
  const push = usePushSettings();
  const {
    data,
    isError,
    isFetching,
    refetch,
    on,
    change,
    clear,
    cleared,
    setCleared,
    undo,
    saved,
  } = useNotifications({
    menuOpen: open,
    openMenu: () => toggle(true),
    onOpen: (href) => {
      setOpen(false);
      onNavigate(href);
    },
    addMarks: (note) => {
      setOpen(false);
      setMarksFor(note);
    },
  });
  const notes = data?.notes ?? [];
  const unread = notes.filter((note) => !note.read);
  const listed = unreadOnly ? unread : notes;

  function toggle(next: boolean) {
    setOpen(next);
    setCleared([]);
    if (!next) return;
    setSettingsOpen(false);
    void refetch();
  }

  return (
    <>
      <Popover open={open} onOpenChange={toggle}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="icon-lg"
            className="text-muted-foreground relative"
            title="Notifications"
            aria-label={
              "Notifications" +
              (unread.length ? `, ${unread.length} unread` : "")
            }
          >
            <Bell className="size-5" aria-hidden />
            {!!unread.length && (
              <span
                aria-hidden
                className="bg-action text-on-action ring-sheet absolute top-0.5 right-0.5 grid h-5 min-w-5 place-items-center rounded-full px-1 text-sm leading-none font-semibold tabular-nums ring-2"
              >
                {unread.length > 9 ? "9+" : unread.length}
              </span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          sideOffset={8}
          collisionPadding={8}
          aria-label="Notifications"
          className="max-h-[min(40rem,var(--radix-popover-content-available-height))] w-[min(25rem,calc(100vw-1rem))] gap-0 overflow-hidden p-0"
        >
          {settingsOpen ? renderSettings() : renderList()}
        </PopoverContent>
      </Popover>
      <Dialog
        open={!!marksFor}
        onOpenChange={(next) => {
          if (!next) setMarksFor(null);
        }}
      >
        {marksFor?.action.type === "marks" && (
          <DialogContent>
            <DialogHeader className="pr-8">
              <DialogTitle>
                {marksFor.action.result ? "Change marks" : "Add marks"}
              </DialogTitle>
              <DialogDescription>
                {marksFor.title.replace(/ is over$/, "")}. Only you can see your
                marks.
              </DialogDescription>
            </DialogHeader>
            <ResultEntry
              kind="test"
              assessmentId={marksFor.action.testId}
              result={marksFor.action.result}
              close={() => {
                setMarksFor(null);
                void saved(marksFor);
              }}
            />
          </DialogContent>
        )}
      </Dialog>
    </>
  );

  function renderList() {
    return (
      <>
        <div className="border-line shrink-0 border-b px-4 pt-3 pb-2">
          <div className="flex min-h-10 items-center justify-between gap-2">
            <PopoverTitle>Notifications</PopoverTitle>
            {!!listed.length && (
              <Button
                variant="ghost"
                size="xs"
                className="text-action -mr-2"
                onClick={() => void clear(listed)}
              >
                Clear all
              </Button>
            )}
          </div>
          <div className="flex items-center justify-between gap-2">
            <div role="group" aria-label="Show" className="-ml-2 flex">
              {([false, true] as const).map((only) => (
                <Button
                  key={String(only)}
                  variant="ghost"
                  size="xs"
                  aria-pressed={unreadOnly === only}
                  className={cn(
                    unreadOnly === only
                      ? "bg-selected text-action hover:bg-selected hover:text-action font-semibold"
                      : "text-muted-foreground",
                  )}
                  onClick={() => setUnreadOnly(only)}
                >
                  {only ? `Unread (${unread.length})` : "All"}
                </Button>
              ))}
            </div>
            {!!unread.length && (
              <Button
                variant="ghost"
                size="xs"
                className="text-action -mr-2"
                onClick={() => void change(unread, "read")}
              >
                Mark all as read
              </Button>
            )}
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {listed.length ? (
            <ul className="divide-line divide-y">
              {listed.map((note) => (
                <NotificationItem
                  key={note.key}
                  note={note}
                  now={data!.now}
                  on={on}
                  onClear={() => void clear([note])}
                />
              ))}
            </ul>
          ) : (
            <div role="status" className="px-4 py-8">
              {data ? (
                <>
                  <p className="text-base font-semibold">
                    {unreadOnly && notes.length
                      ? "You have read everything"
                      : "Nothing new"}
                  </p>
                  <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                    Here you find finished and changed classes, class tests,
                    exams, messages, lessons to go over again, badges, and
                    answers about your notes and reports.
                  </p>
                </>
              ) : isError && !isFetching ? (
                <>
                  <p className="text-base font-semibold">
                    Your notifications could not be loaded
                  </p>
                  <Button
                    variant="outline"
                    className="mt-3"
                    onClick={() => void refetch()}
                  >
                    Try again
                  </Button>
                </>
              ) : (
                <div className="flex flex-col gap-3">
                  <span className="sr-only">Loading notifications</span>
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              )}
            </div>
          )}
        </div>
        {/* Below the list, so that nothing moves under the pointer. */}
        <div role="status" className="shrink-0">
          {!!cleared.length && (
            <div className="border-line flex min-h-12 items-center justify-between gap-2 border-t px-4 text-sm">
              {cleared.length === 1
                ? "Notification cleared"
                : cleared.length + " notifications cleared"}
              <Button
                variant="ghost"
                size="xs"
                className="text-action -mr-2"
                onClick={() => void undo()}
              >
                <Undo2 />
                Undo
              </Button>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          className="border-line hover:bg-muted/50 flex min-h-12 shrink-0 items-center gap-2 border-t px-4 text-left text-sm font-medium -outline-offset-2"
        >
          <span className="flex-1">Alerts on this device</span>
          <span className="text-muted-foreground font-normal">
            {push.ready && (push.subscribed ? "On" : "Off")}
          </span>
          <ChevronRight
            aria-hidden
            className="text-muted-foreground size-4 shrink-0"
          />
        </button>
      </>
    );
  }

  function renderSettings() {
    return (
      <>
        <div className="border-line flex shrink-0 items-center gap-1 border-b px-2 py-2">
          <Button
            autoFocus
            variant="ghost"
            size="icon-sm"
            aria-label="Back to notifications"
            onClick={() => setSettingsOpen(false)}
          >
            <ArrowLeft />
          </Button>
          <PopoverTitle>Alerts and app</PopoverTitle>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <NotificationSettings {...push} />
        </div>
      </>
    );
  }
}
