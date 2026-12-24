import {
  BookOpen,
  CalendarDays,
  House,
  Target,
  Users,
  type LucideIcon,
} from "lucide-react";

export type Tab = { label: string; href: string; board?: string };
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
    ],
    keep: ["series", "level"],
  },
  {
    label: "Practice",
    href: "/dashboard/pomodoro",
    icon: Target,
    tabs: [
      { label: "Focus timer", href: "/dashboard/pomodoro" },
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

// Reached from the top bar and the account menu instead of the main menu.
const otherPlaces: Place[] = [
  { label: "Chat", href: "/dashboard/chat", tabs: [] },
  { label: "My profile", href: "/dashboard/profile", tabs: [] },
  {
    label: "Administration",
    href: "/dashboard/admin/semesters",
    tabs: [
      { label: "Semesters", href: "/dashboard/admin/semesters" },
      { label: "Users", href: "/dashboard/admin/roll-access" },
      { label: "Teachers", href: "/dashboard/admin/teachers" },
    ],
  },
];

const boardOf = (params: URLSearchParams) => params.get("board") ?? "classes";

/** The place and tab for an address such as "/dashboard/theories?level=2-2". */
export function locate(address: string) {
  const [pathname, query = ""] = address.split("?");
  const params = new URLSearchParams(query);
  for (const place of [...places, ...otherPlaces]) {
    const tab = place.tabs.find(
      (tab) =>
        tab.href === pathname && (!tab.board || tab.board === boardOf(params)),
    );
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
