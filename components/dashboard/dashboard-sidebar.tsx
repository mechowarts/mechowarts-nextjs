"use client";

import Link from "next/link";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import FocusBadge from "@/components/focus/focus-badge";
import Brand from "@/components/shared/brand";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { places } from "./places";

type MenuProps = {
  /** The label of the place on screen. */
  current: string | undefined;
  onNavigate: (href: string) => void;
};

/** The five places, down the side of large screens. */
export default function DashboardSidebar({
  current,
  onNavigate,
  collapsed,
  onToggleCollapse,
}: MenuProps & { collapsed: boolean; onToggleCollapse: () => void }) {
  const Toggle = collapsed ? PanelLeftOpen : PanelLeftClose;
  const label = collapsed ? "Expand sidebar" : "Collapse sidebar";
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
          collapsed ? "justify-center" : "px-5",
        )}
      >
        <Link href="/dashboard" aria-label="Mechowarts, go to Today">
          <Brand compact={collapsed} />
        </Link>
      </div>
      <nav aria-label="Main menu" className="flex flex-1 flex-col gap-1 p-3">
        {places.map(({ label, href, icon: Icon }) => {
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
                active
                  ? "bg-selected text-action font-semibold"
                  : "text-ink hover:bg-page",
              )}
            >
              {Icon && <Icon className="size-5 shrink-0" aria-hidden />}
              {!collapsed && <span className="flex-1">{label}</span>}
              {label === "Practice" && <FocusBadge />}
            </Link>
          );
        })}
      </nav>
      <div className="p-3">
        <Button
          variant="ghost"
          size={collapsed ? "icon" : "default"}
          aria-label={label}
          title={label}
          onClick={onToggleCollapse}
          className="text-muted-foreground w-full justify-start px-3"
        >
          <Toggle aria-hidden />
          {!collapsed && "Collapse"}
        </Button>
      </div>
    </aside>
  );
}

/** The same five places along the bottom of phones and tablets. */
export function TabBar({ current, onNavigate }: MenuProps) {
  return (
    <nav
      aria-label="Main menu"
      className="border-line bg-sheet z-40 grid shrink-0 grid-cols-5 border-t pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {places.map(({ label, href, icon: Icon }) => {
        const active = label === current;
        return (
          <Link
            key={href}
            href={href}
            onNavigate={() => onNavigate(href)}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex h-14 flex-col items-center justify-center gap-0.5 text-xs -outline-offset-2",
              active ? "text-action font-semibold" : "text-muted-foreground",
            )}
          >
            {Icon && <Icon className="size-5" aria-hidden />}
            {label}
            {label === "Practice" && (
              <span className="bg-sheet absolute top-0.5 left-1/2 ml-3 rounded-sm px-0.5">
                <FocusBadge />
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
