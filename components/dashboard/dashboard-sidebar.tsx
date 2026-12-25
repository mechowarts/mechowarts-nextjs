"use client";

import Link from "next/link";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import FocusBadge from "@/components/focus/focus-badge";
import PersonAvatar from "@/components/schedule/teacher-avatar";
import Brand from "@/components/shared/brand";
import { Button } from "@/components/ui/button";
import type { StudentProfile } from "@/lib/student-session";
import { cn } from "@/lib/utils";
import { openToGuests } from "@/lib/guest-rules";
import { places, profilePlace } from "./places";

type MenuProps = {
  /** The label of the place on screen. */
  current: string | undefined;
  onNavigate: (href: string) => void;
  guest?: boolean;
};

const shown = (guest?: boolean) =>
  places.filter((place) => !guest || openToGuests(place.href));

const chosen = "bg-selected text-action font-semibold";

/** The places down the side of large screens, with your profile at the foot. */
export default function DashboardSidebar({
  current,
  onNavigate,
  guest,
  profile,
  collapsed,
  onToggleCollapse,
}: MenuProps & {
  profile: StudentProfile | null;
  collapsed: boolean;
  onToggleCollapse: () => void;
}) {
  const own = current === profilePlace.label;
  const name = profile?.fullName ?? profilePlace.label;
  const account = profile?.email || profile?.roll;
  return (
    <aside
      className={cn(
        "border-line bg-sheet hidden h-dvh shrink-0 flex-col border-r lg:flex",
        collapsed ? "w-18" : "w-56",
      )}
    >
      <div
        className={cn(
          "workspace-bar flex shrink-0 items-center",
          collapsed ? "justify-center" : "justify-between gap-2 pr-3 pl-5",
        )}
      >
        {collapsed ? (
          // There is only room for one, so the logo opens the sidebar.
          <button
            type="button"
            aria-label="Expand sidebar"
            title="Expand sidebar"
            onClick={onToggleCollapse}
            className="group relative grid size-11 cursor-pointer place-items-center rounded-lg"
          >
            <Brand compact />
            <span className="bg-primary text-primary-foreground absolute inset-1.5 grid place-items-center rounded-md opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              <PanelLeftOpen className="size-4" aria-hidden />
            </span>
          </button>
        ) : (
          <>
            <Link href="/dashboard" aria-label="Mechowarts, go to Today">
              <Brand />
            </Link>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              onClick={onToggleCollapse}
              className="text-muted-foreground shrink-0"
            >
              <PanelLeftClose className="size-5" aria-hidden />
            </Button>
          </>
        )}
      </div>
      <nav aria-label="Main menu" className="flex min-h-0 flex-1 flex-col">
        <div className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
          {shown(guest).map(({ label, href, icon: Icon }) => {
            const active = label === current;
            return (
              <Link
                key={href}
                href={href}
                onNavigate={() => onNavigate(href)}
                aria-label={collapsed ? label : undefined}
                title={collapsed ? label : undefined}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center gap-3 rounded-lg px-3 text-base",
                  collapsed && "flex-col justify-center gap-0.5 px-0",
                  active ? chosen : "text-ink hover:bg-muted",
                )}
              >
                {Icon && <Icon className="size-5 shrink-0" aria-hidden />}
                {!collapsed && <span className="flex-1">{label}</span>}
                {label === "Practice" && <FocusBadge />}
              </Link>
            );
          })}
        </div>
        <div className={cn("border-line border-t p-3", guest && "hidden")}>
          <Link
            href={profilePlace.href}
            onNavigate={() => onNavigate(profilePlace.href)}
            aria-label={"Profile, " + name}
            title={[name, account].filter(Boolean).join("\n")}
            aria-current={own ? "page" : undefined}
            className={cn(
              "flex min-h-13 items-center gap-2.5 rounded-lg px-2",
              collapsed && "justify-center px-0",
              own ? "bg-selected" : "hover:bg-muted",
            )}
          >
            <PersonAvatar name={name} photo={profile?.imageUrl ?? undefined} />
            {!collapsed && (
              <span className="min-w-0 flex-1">
                <span
                  className={cn(
                    "block truncate text-base",
                    own ? "text-action font-semibold" : "text-ink",
                  )}
                >
                  {name}
                </span>
                {account && (
                  <span className="text-muted-foreground block truncate text-sm tabular-nums">
                    {account}
                  </span>
                )}
              </span>
            )}
          </Link>
        </div>
      </nav>
    </aside>
  );
}

/** The same places along the bottom of phones and tablets. */
export function TabBar({ current, onNavigate, guest }: MenuProps) {
  return (
    <nav
      aria-label="Main menu"
      className={cn(
        "border-line bg-sheet z-40 grid shrink-0 gap-1 border-t p-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] lg:hidden",
        guest ? "grid-cols-4" : "grid-cols-5",
      )}
    >
      {shown(guest).map(({ label, href, icon: Icon }) => {
        const active = label === current;
        return (
          <Link
            key={href}
            href={href}
            onNavigate={() => onNavigate(href)}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex h-13 flex-col items-center justify-center gap-0.5 rounded-lg text-xs -outline-offset-2",
              active ? chosen : "bg-sheet text-muted-foreground",
            )}
          >
            {Icon && <Icon className="size-5 shrink-0" aria-hidden />}
            {label === "Practice" && (
              // A running timer takes the place of the name.
              <span className="peer contents">
                <FocusBadge />
              </span>
            )}
            <span className="peer-has-[span]:sr-only">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
