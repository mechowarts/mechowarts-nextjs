"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { SheetTrigger } from "@/components/ui/sheet";

import { Bell, Menu } from "lucide-react";

function pageTitle(pathname: string) {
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
  pathname,
  navigating,
}: {
  course: { code: string; href: string } | null;
  editToggle?: React.ReactNode;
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
          className="text-muted-foreground min-w-0 overflow-hidden text-[10px] leading-tight"
        >
          <ol className="flex items-center gap-1 whitespace-nowrap">
            {crumbs.map((crumb, index) => {
              const isLast = index === crumbs.length - 1;
              return (
                <li
                  key={index + crumb.label}
                  className={cn(
                    "flex min-w-0 items-center gap-1",
                    course && index === 0 && "max-sm:hidden",
                  )}
                >
                  {index > 0 && (
                    <span
                      className={
                        course && index === 1 ? "max-sm:hidden" : undefined
                      }
                      aria-hidden="true"
                    >
                      /
                    </span>
                  )}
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
      <div
        ref={actionsRef}
        id="page-actions"
        hidden={navigating}
        className={cn(
          "flex min-w-0 [scrollbar-width:none] items-center gap-0.5 overflow-x-auto py-1 whitespace-nowrap sm:gap-1 [&_[data-size=icon-sm]]:max-sm:size-8 [&_[data-slot=button]]:rounded-lg [&_svg]:size-4 [&>*]:shrink-0",
          calendar ? "flex-1 max-sm:gap-0" : "ml-auto",
        )}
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
