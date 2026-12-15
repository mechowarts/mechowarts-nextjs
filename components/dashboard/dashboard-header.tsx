"use client";

import { Bell, Menu } from "lucide-react";
import { usePathname } from "next/navigation";

function pageTitle(pathname: string) {
  if (pathname === "/dashboard") return "Home";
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
  onMenuToggle,
}: {
  onMenuToggle?: () => void;
}) {
  const pathname = usePathname();
  const title = pageTitle(pathname);

  return (
    <header className="border-border bg-card/80 border-b backdrop-blur-sm">
      <div className="flex h-14 items-center gap-3 px-4 md:px-6">
        <button
          type="button"
          onClick={onMenuToggle}
          className="text-muted-foreground hover:bg-accent hover:text-foreground flex h-9 w-9 items-center justify-center rounded-lg transition-colors md:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
        </button>

        <h1 className="text-foreground min-w-0 flex-1 truncate text-base font-semibold tracking-tight">
          {title}
        </h1>

        <button
          type="button"
          className="text-muted-foreground hover:bg-accent hover:text-foreground relative flex h-9 w-9 items-center justify-center rounded-lg transition-colors"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          <span className="bg-primary absolute top-2 right-2 h-1.5 w-1.5 rounded-full" />
        </button>
      </div>
    </header>
  );
}
