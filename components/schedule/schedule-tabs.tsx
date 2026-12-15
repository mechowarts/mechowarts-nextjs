"use client";

import Link from "next/link";

export default function ScheduleTabs({
  page,
  seriesCode,
  semesterId,
}: {
  page: "class-routine" | "exam-schedule";
  seriesCode: string;
  semesterId?: string;
}) {
  const params = new URLSearchParams();
  if (seriesCode) params.set("series", seriesCode);
  if (semesterId) params.set("semester", semesterId);
  const suffix = params.toString() ? `?${params.toString()}` : "";

  const tabs: Array<{
    key: "class-routine" | "exam-schedule";
    label: string;
    href: string;
  }> = [
    {
      key: "class-routine",
      label: "Class Routine",
      href: `/dashboard/schedule/class-routine${suffix}`,
    },
    {
      key: "exam-schedule",
      label: "Exam Schedule",
      href: `/dashboard/schedule/exam-schedule${suffix}`,
    },
  ];

  return (
    <nav
      aria-label="Schedule pages"
      role="tablist"
      className="border-border bg-muted/50 inline-flex rounded-lg border p-1"
    >
      {tabs.map((tab) => {
        const active = tab.key === page;
        return (
          <Link
            key={tab.key}
            href={tab.href}
            role="tab"
            aria-selected={active}
            onClick={() => {
              document.cookie = `schedule_last_page=${tab.key}; path=/; max-age=31536000; samesite=lax`;
            }}
            className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-foreground/70 hover:bg-accent hover:text-accent-foreground"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
