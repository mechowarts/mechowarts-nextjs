import {
  BookOpen,
  CalendarDays,
  House,
  Target,
  Users,
  type LucideIcon,
} from "lucide-react";

export type Tab = {
  label: string;
  href: string;
  board?: string;
  /** Who sees it: people who run a series, or look after its content. */
  only?: "managers" | "content";
};
export type Place = {
  label: string;
  href: string;
  icon?: LucideIcon;
  tabs: Tab[];
  /** Filters that should survive a move between this place's tabs. */
  keep?: string[];
};

const ROUTINE = "/dashboard/schedule/exam-schedule";

/** The five places in the menu. Each page is a place, or one tab inside it. */
export const places: Place[] = [
  { label: "Today", href: "/dashboard", icon: House, tabs: [] },
  {
    label: "Courses",
    href: "/dashboard/theories",
    icon: BookOpen,
    tabs: [
      { label: "Theories", href: "/dashboard/theories" },
      { label: "Sessionals", href: "/dashboard/sessionals" },
      { label: "Notes", href: "/dashboard/notes" },
      { label: "All semesters", href: "/dashboard/semesters" },
      { label: "Report cover", href: "/dashboard/report-cover" },
    ],
    keep: ["series", "level"],
  },
  {
    label: "Practice",
    href: "/dashboard/pomodoro",
    icon: Target,
    tabs: [
      { label: "Focus timer", href: "/dashboard/pomodoro" },
      { label: "Question bank", href: "/dashboard/questions" },
      { label: "Championship", href: "/dashboard/championship" },
      { label: "Leagues", href: "/dashboard/leagues" },
      { label: "Stats", href: "/dashboard/pomodoro/stats" },
    ],
  },
  {
    label: "Calendar",
    href: "/dashboard/schedule/class-routine",
    icon: CalendarDays,
    tabs: [
      { label: "Calendar", href: "/dashboard/schedule/class-routine" },
      { label: "Timetable", href: ROUTINE, board: "classes" },
      { label: "Class tests", href: ROUTINE, board: "test" },
      { label: "Lab finals", href: ROUTINE, board: "lab-finals" },
      { label: "Semester exams", href: ROUTINE, board: "final" },
    ],
    keep: ["series", "semester"],
  },
  {
    label: "People",
    href: "/dashboard/family/students",
    icon: Users,
    tabs: [
      { label: "Students", href: "/dashboard/family/students" },
      { label: "Teachers", href: "/dashboard/family/teachers" },
      { label: "Staff", href: "/dashboard/family/staff" },
    ],
  },
];

/** Opened from the student's own picture, so it isn't in the list of places. */
export const profilePlace: Place = {
  label: "Profile",
  href: "/dashboard/profile",
  tabs: [
    { label: "My profile", href: "/dashboard/profile" },
    {
      label: "Semesters",
      href: "/dashboard/admin/semesters",
      only: "managers",
    },
    { label: "Users", href: "/dashboard/admin/roll-access", only: "managers" },
    { label: "Questions", href: "/dashboard/admin/questions", only: "content" },
    {
      label: "Course teachers",
      href: "/dashboard/admin/teachers",
      only: "managers",
    },
  ],
};

// Reached from the top bar instead of the main menu.
const chat: Place = { label: "Chat", href: "/dashboard/chat", tabs: [] };

/** The place and tab for an address such as "/dashboard/theories?level=2-2". */
export function locate(address: string) {
  const [pathname, query = ""] = address.split("?");
  const params = new URLSearchParams(query);
  for (const place of [...places, profilePlace, chat]) {
    const here = place.tabs.filter((tab) => tab.href === pathname);
    // A page with several boards opens the first one for an unknown name.
    const tab =
      here.find((tab) => tab.board === params.get("board")) ?? here[0];
    if (tab || place.href === pathname) return { place, tab, params };
  }
  return { place: undefined, tab: undefined, params };
}

/** A tab's address, with the filters its place keeps. */
export function tabHref(place: Place, tab: Tab, params: URLSearchParams) {
  const query = new URLSearchParams();
  for (const key of place.keep ?? []) {
    const value = params.get(key);
    if (value) query.set(key, value);
  }
  if (tab.board) query.set("board", tab.board);
  return tab.href + (query.size ? "?" + query : "");
}
