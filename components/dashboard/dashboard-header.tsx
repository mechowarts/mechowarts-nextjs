"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { MessageSquare } from "lucide-react";
import NotificationMenu from "@/components/notifications/notification-menu";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { tabHref, type Place, type Tab } from "./places";

/**
 * The same bar on every page: the pages of this place on the left, then chat,
 * notifications and the account. Tools for one page belong in that page.
 */
export default function DashboardHeader({
  place,
  tab,
  params,
  onNavigate,
  account,
}: {
  place: Place | undefined;
  tab: Tab | undefined;
  params: URLSearchParams;
  onNavigate: (href: string) => void;
  account: ReactNode;
}) {
  const tabs = useRef<HTMLElement>(null);
  const chat = place?.href === "/dashboard/chat";
  // Phones scroll the tabs sideways, so bring the open one into view.
  useEffect(() => {
    const row = tabs.current;
    const open = row?.querySelector<HTMLElement>("[aria-current]");
    if (row && open)
      row.scrollLeft =
        open.offsetLeft - (row.clientWidth - open.offsetWidth) / 2;
  }, [tab]);

  return (
    <header className="border-line bg-sheet z-40 shrink-0 border-b">
      <div className="workspace-bar flex items-center gap-4 px-4.5 lg:px-7.5">
        <p
          className={cn(
            "text-section text-ink min-w-0 flex-1 truncate",
            place?.tabs.length && "lg:hidden",
          )}
        >
          {place?.label ?? "Mechowarts"}
        </p>
        {!!place?.tabs.length && (
          <div className="hidden min-w-0 flex-1 self-stretch lg:block">
            {renderTabs(place)}
          </div>
        )}
        <div className="flex shrink-0 items-center gap-1">
          <Button
            asChild
            variant="ghost"
            size="icon-lg"
            className={
              chat ? "bg-selected text-action" : "text-muted-foreground"
            }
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
          <NotificationMenu />
          {account}
        </div>
      </div>
      {!!place?.tabs.length && (
        <div className="lg:hidden">{renderTabs(place, tabs)}</div>
      )}
    </header>
  );

  function renderTabs(place: Place, ref?: React.RefObject<HTMLElement | null>) {
    return (
      <nav
        ref={ref}
        aria-label={place.label + " pages"}
        className="no-scrollbar flex h-full gap-6 overflow-x-auto max-lg:h-11 max-lg:px-4.5"
      >
        {place.tabs.map((item) => {
          const active = item === tab;
          const href = tabHref(place, item, params);
          return (
            <Link
              key={item.label}
              href={href}
              onNavigate={(event) => {
                // Boards share one page that is already loaded.
                if (tab?.board && item.board) {
                  event.preventDefault();
                  window.history.pushState(null, "", href);
                } else onNavigate(href);
              }}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex shrink-0 items-center border-b-2 pt-0.5 text-base whitespace-nowrap -outline-offset-2",
                active
                  ? "border-action text-ink font-semibold"
                  : "text-muted-foreground hover:text-ink border-transparent",
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    );
  }
}
