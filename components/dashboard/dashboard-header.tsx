"use client";

import { cn } from "@/lib/utils";
import { SheetTrigger } from "@/components/ui/sheet";

import { Bell, Menu } from "lucide-react";

function pageTitle(pathname: string) {
  if (pathname === "/dashboard") return "Home";
  if (pathname === "/dashboard/family") return "MTE Family";
  if (pathname === "/dashboard/report-cover") return "Report Cover Generator";
  if (pathname === "/dashboard/pomodoro") return "Pomodoro Timer";
  if (
    pathname === "/dashboard/admin" ||
    pathname.startsWith("/dashboard/admin/")
  ) {
    return "Administration";
  }
  if (pathname === "/dashboard/schedule") return "Schedule";
  if (pathname.startsWith("/dashboard/schedule/class-routine"))
    return "Class Routine";
  if (pathname.startsWith("/dashboard/schedule/exam-schedule"))
    return "Exam Schedule";
  const segment = pathname.split("/").filter(Boolean).pop();
  if (!segment) return "Dashboard";
  return segment
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default function DashboardHeader({
  actionsRef,
  pathname,
  navigating,
}: {
  pathname: string;
  navigating: boolean;
  actionsRef: (node: HTMLDivElement | null) => void;
}) {
  const calendar = pathname.startsWith("/dashboard/schedule/class-routine");
  const title = pageTitle(pathname);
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

      <h1
        className={cn(
          "min-w-0 shrink-0 truncate text-sm font-semibold tracking-tight max-sm:max-w-[28vw] sm:text-base",
          calendar && "max-lg:sr-only",
        )}
      >
        {title}
      </h1>
      <div
        ref={actionsRef}
        id="page-actions"
        hidden={navigating}
        className={cn(
          "flex min-w-0 [scrollbar-width:none] items-center gap-0.5 overflow-x-auto py-1 whitespace-nowrap sm:gap-1 [&_[data-size=icon-sm]]:max-sm:size-8 [&_[data-slot=button]]:rounded-lg [&_svg]:size-4 [&>*]:shrink-0",
          calendar ? "flex-1 max-sm:gap-0" : "ml-auto",
        )}
      />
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
