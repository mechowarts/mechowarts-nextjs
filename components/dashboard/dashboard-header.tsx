"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, ChevronDown, MessageSquare } from "lucide-react";
import NotificationMenu from "@/components/notifications/notification-menu";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { tabHref, type Place, type Tab } from "./places";

/**
 * The same bar on every page: the pages of this place on the left, then chat
 * and notifications. Phones keep the pages in a menu under the page's name.
 * Tools for one page belong in that page.
 */
export default function DashboardHeader({
  place,
  tab,
  params,
  canManage,
  onNavigate,
}: {
  place: Place | undefined;
  tab: Tab | undefined;
  params: URLSearchParams;
  canManage: boolean;
  onNavigate: (href: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const chat = place?.href === "/dashboard/chat";
  const tabs = place?.tabs.filter((item) => canManage || !item.manage) ?? [];
  const many = tabs.length > 1;
  const name = place?.label ?? "Mechowarts";

  const links = (row: string, chosen: string, rest: string) =>
    tabs.map((item) => {
      const active = item === tab;
      const href = tabHref(place!, item, params);
      return (
        <Link
          key={item.label}
          href={href}
          onNavigate={(event) => {
            setOpen(false);
            // Boards share one page that is already loaded.
            if (tab?.board && item.board) {
              event.preventDefault();
              window.history.pushState(null, "", href);
            } else onNavigate(href);
          }}
          aria-current={active ? "page" : undefined}
          className={cn("group flex items-center", row, active ? chosen : rest)}
        >
          {item.label}
          <Check
            aria-hidden
            className="ml-auto hidden size-4 group-aria-[current]:max-lg:block"
          />
        </Link>
      );
    });

  return (
    <header className="border-line bg-sheet workspace-bar z-40 flex shrink-0 items-center gap-4 border-b px-4.5 lg:px-7.5">
      <div className="flex min-w-0 flex-1 self-stretch">
        {many ? (
          <>
            <nav
              aria-label={name + " pages"}
              className="flex gap-6 max-lg:hidden"
            >
              {links(
                "shrink-0 border-b-2 pt-0.5 text-base whitespace-nowrap -outline-offset-2",
                "border-action text-ink font-semibold",
                "text-muted-foreground hover:text-ink border-transparent",
              )}
            </nav>
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  aria-label={(tab?.label ?? name) + ", " + name + " pages"}
                  className="text-section text-ink -ml-2 flex min-h-11 min-w-0 items-center gap-1.5 self-center rounded-lg px-2 lg:hidden"
                >
                  <span className="truncate">{tab?.label ?? name}</span>
                  <ChevronDown
                    aria-hidden
                    className={cn(
                      "text-muted-foreground size-5 shrink-0 transition-transform",
                      open && "rotate-180",
                    )}
                  />
                </button>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-60 p-2 lg:hidden">
                <nav aria-label={name + " pages"} className="grid gap-1">
                  {links(
                    "min-h-11 rounded-lg px-3 text-base",
                    "bg-selected text-action font-semibold",
                    "text-ink hover:bg-muted",
                  )}
                </nav>
              </PopoverContent>
            </Popover>
          </>
        ) : (
          <p className="text-section text-ink self-center truncate">{name}</p>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <Button
          asChild
          variant="ghost"
          size="icon-lg"
          className={chat ? "bg-selected text-action" : "text-muted-foreground"}
        >
          <Link
            href="/dashboard/chat"
            onNavigate={() => onNavigate("/dashboard/chat")}
            aria-label="Chat"
            aria-current={chat ? "page" : undefined}
            title="Chat"
          >
            <MessageSquare className="size-5" aria-hidden />
          </Link>
        </Button>
        <NotificationMenu onNavigate={onNavigate} />
      </div>
    </header>
  );
}
