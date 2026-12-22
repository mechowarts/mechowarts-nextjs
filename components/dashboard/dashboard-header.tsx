"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { SheetTrigger } from "@/components/ui/sheet";

import { useLayoutEffect, useRef, useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Bell, Menu, Ellipsis } from "lucide-react";

function pageTitle(pathname: string) {
  if (pathname === "/dashboard/pomodoro/stats") return "Pomodoro stats";
  if (pathname === "/dashboard") return "Home";
  if (pathname === "/dashboard/family") return "MTE Family";
  if (pathname === "/dashboard/report-cover") return "Report Cover Generator";
  if (
    pathname === "/dashboard/admin" ||
    pathname.startsWith("/dashboard/admin/")
  ) {
    return segmentLabel(pathname.split("/").at(-1)!);
  }
  if (pathname === "/dashboard/schedule") return "Schedule";
  if (pathname.startsWith("/dashboard/schedule/class-routine"))
    return "Calendar";
  if (pathname.startsWith("/dashboard/schedule/exam-schedule"))
    return "Routine";
  const segment = pathname.split("/").filter(Boolean).pop();
  if (!segment) return "Dashboard";
  return segment
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

const SEGMENT_LABELS: Record<string, string> = {
  schedule: "Schedule",
  "class-routine": "Calendar",
  "exam-schedule": "Routine",
  theories: "Theories",
  sessionals: "Sessionals",
  admin: "Administration",
  semesters: "Semester setup",
  "roll-access": "Users",
  teachers: "Teacher directory",
  series: "Series & roles",
  family: "MTE Family",
  notes: "Notes",
  chat: "Chat",
  "grade-calculator": "Grade Calculator",
  "report-cover": "Report Cover Generator",
  pomodoro: "Pomodoro Timer",
};

function segmentLabel(segment: string) {
  if (SEGMENT_LABELS[segment]) return SEGMENT_LABELS[segment];
  return segment
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

type Crumb = { label: string; href?: string };

function breadcrumbTrail(pathname: string): Crumb[] {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) return [];
  const trail: Crumb[] = [{ label: "Dashboard", href: "/dashboard" }];
  for (let i = 1; i < segments.length; i++) {
    const segment = segments[i];
    if (segment === "schedule") {
      trail.push({ label: "Schedule", href: "/dashboard/schedule" });
      continue;
    }
    if (segment === "admin") {
      trail.push({ label: "Administration", href: "/dashboard/admin" });
      continue;
    }
    trail.push({ label: segmentLabel(segment) });
  }
  return trail;
}

export default function DashboardHeader({
  course,
  editToggle,
  actionsRef,
  primaryRef,
  pathname,
  navigating,
}: {
  course: { code: string; href: string } | null;
  editToggle?: React.ReactNode;
  primaryRef: (node: HTMLDivElement | null) => void;
  actionsRef: (node: HTMLDivElement | null) => void;
  pathname: string;
  navigating: boolean;
}) {
  const calendar = pathname.startsWith("/dashboard/schedule/class-routine");
  const title = pageTitle(pathname);
  const crumbs = breadcrumbTrail(pathname);
  if (course) {
    crumbs[crumbs.length - 1].href = course.href;
    crumbs.push({ label: course.code });
  }
  return (
    <header className="bg-card sticky top-0 z-40 flex h-12 shrink-0 items-center gap-1 border-b px-1.5 sm:gap-3 sm:px-4">
      <SheetTrigger asChild>
        <button
          type="button"
          className="text-muted-foreground hover:bg-accent hover:text-foreground flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors md:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
        </button>
      </SheetTrigger>

      <div className="flex min-w-0 flex-col justify-center">
        <h1
          className={cn(
            "min-w-0 shrink-0 truncate text-sm font-semibold tracking-tight max-sm:max-w-[28vw] sm:text-base",
            calendar && "max-lg:sr-only",
          )}
        >
          {title}
        </h1>
        <nav
          aria-label="Breadcrumb"
          className="text-muted-foreground hidden min-w-0 overflow-hidden text-[10px] leading-tight sm:block"
        >
          <ol className="flex items-center gap-1 whitespace-nowrap">
            {crumbs.map((crumb, index) => {
              const isLast = index === crumbs.length - 1;
              return (
                <li
                  key={index + crumb.label}
                  className="flex min-w-0 items-center gap-1"
                >
                  {index > 0 && <span aria-hidden="true">/</span>}
                  {crumb.href && !isLast ? (
                    <Link
                      href={crumb.href}
                      className="hover:text-foreground truncate underline underline-offset-4"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span
                      aria-current={isLast ? "page" : undefined}
                      className="truncate"
                    >
                      {crumb.label}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
      <PageTools
        key={pathname}
        primaryRef={primaryRef}
        actionsRef={actionsRef}
        calendar={calendar}
        navigating={navigating}
      />
      {editToggle}
      <button
        type="button"
        className="text-muted-foreground hover:bg-accent hover:text-foreground relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors"
        title="Notifications"
        aria-label="Notifications"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        <span className="bg-primary absolute top-2 right-2 h-1.5 w-1.5 rounded-full" />
      </button>
    </header>
  );
}

type TargetRef = (node: HTMLDivElement | null) => void;

function PageTools({
  actionsRef,
  primaryRef,
  calendar,
  navigating,
}: {
  actionsRef: TargetRef;
  primaryRef: TargetRef;
  calendar: boolean;
  navigating: boolean;
}) {
  const area = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    const container = area.current;
    const tools = row.current;
    if (!container || !tools || open || typeof ResizeObserver === "undefined")
      return;
    const observer = new ResizeObserver(() => {
      setOverflow(tools.offsetWidth > container.clientWidth);
    });
    observer.observe(container);
    observer.observe(tools);
    return () => observer.disconnect();
  }, [open]);

  return (
    <div
      hidden={navigating}
      className="flex min-w-0 flex-1 items-center justify-end gap-1 [&_[data-size=icon-sm]]:max-sm:size-8 [&_svg]:size-4"
    >
      <div
        ref={primaryRef}
        className={cn(
          "flex min-w-0 items-center gap-1 empty:hidden",
          calendar ? "max-sm:gap-0" : "max-w-[calc(100%-2.5rem)] shrink-0",
        )}
      />
      <div
        className={cn(
          "relative flex min-w-9 justify-end overflow-hidden",
          calendar ? "flex-1" : "max-w-max flex-auto",
          overflow && "max-w-none flex-1",
        )}
        ref={area}
      >
        <div
          ref={row}
          className={cn(
            "flex w-max shrink-0 items-center gap-1 py-1 whitespace-nowrap [&>*]:shrink-0",
            overflow && "invisible absolute",
          )}
        >
          <div
            id="page-actions"
            className="contents"
            ref={open ? undefined : actionsRef}
          />
        </div>
        {overflow && (
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="More page actions"
              >
                <Ellipsis />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              align="end"
              aria-label="Page actions"
              ref={panel}
              onInteractOutside={(event) => {
                // Header actions are React portals. Radix treats their events as outside the panel.
                const target = event.target;
                if (
                  target instanceof Element &&
                  (panel.current?.contains(target) ||
                    target.closest(
                      '[data-slot="select-content"], [data-slot="popover-content"]',
                    ))
                )
                  event.preventDefault();
              }}
              className="max-h-[80dvh] max-w-[calc(100vw-1rem)] overflow-y-auto p-3"
            >
              <div
                ref={open ? actionsRef : undefined}
                data-header-menu=""
                className="grid min-w-0 gap-3 [&_[data-size=icon-sm]]:after:content-[attr(aria-label)] [&_[data-slot=button]]:h-10 [&_[data-slot=button]]:w-full [&_[data-slot=button]]:justify-start [&_[data-slot=button]]:gap-2 [&_[data-slot=button]]:px-3 [&_[role=combobox]]:h-10 [&_[role=combobox]]:w-full [&_[role=combobox]]:px-3 [&_[role=combobox]]:text-sm"
              />
            </PopoverContent>
          </Popover>
        )}
      </div>
    </div>
  );
}
