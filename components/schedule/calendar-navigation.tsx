"use client";
import { useState } from "react";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { ListFilter } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import HeaderActions from "@/components/dashboard/header-actions";
import { Button } from "@/components/ui/button";
import HeaderTool from "@/components/dashboard/header-tool";
import type { SemesterOption, SeriesOption } from "@/lib/schedule/types";
import {
  calendarDate,
  type CalendarFilters,
  moveMonth,
  type CalendarView,
} from "@/lib/schedule/calendar";
import { addDays } from "@/lib/schedule/dates";
import { labLabels } from "@/lib/schedule/groups";
import { semesterLabel } from "./schedule-pickers";
import WeekPicker from "./week-picker";

export default function CalendarNavigation({
  filters,
  courses,
  teachers,
  series,
  options,
  semesters,
  semester,
  week,
  today,
  label,
  view,
  date,
  weekTitle,
  showGroups,
  group,
}: {
  filters: CalendarFilters;
  courses: { id: string; code: string; title: string }[];
  teachers: string[];
  series: string;
  options: SeriesOption[];
  semesters: SemesterOption[];
  semester?: SemesterOption;
  week?: string;
  today: string;
  label: string;
  view: CalendarView;
  date: string;
  weekTitle: string;
  showGroups: boolean;
  group: string | null;
}) {
  const router = useRouter();
  const path = "/dashboard/schedule/class-routine?series=";
  const base = path + series + "&semester=";
  const [open, setOpen] = useState(false);
  const href = (target: string, g = group, mode = view, f = filters) => {
    const query = new URLSearchParams({
      series,
      semester: semester?.id ?? "",
      week: target,
      view: mode,
    });
    if (g) query.set("group", g);
    if (f.weekends) query.set("weekends", "1");
    for (const key of ["kind", "teacher", "course"] as const)
      if (f[key]) query.set(key, f[key]);
    return "/dashboard/schedule/class-routine?" + query;
  };
  const step = (offset: number) =>
    view === "month"
      ? moveMonth(date, offset)
      : view === "day"
        ? calendarDate(date, offset, filters.weekends)
        : addDays(date, offset * 7);
  const style =
    "bg-card h-10 rounded-md border border-input text-sm font-medium shrink-0 px-1";
  const viewSelect = (
    <select
      aria-label="Calendar view"
      className={style + " w-full min-w-0"}
      value={view}
      onChange={(e) =>
        router.push(href(date, group, e.target.value as CalendarView))
      }
    >
      {["Day", "Week", "Month", "Semester"].map((v) => (
        <option value={v.toLowerCase()} key={v}>
          {v}
        </option>
      ))}
    </select>
  );
  const selectors = (
    <>
      {options.length > 1 && (
        <select
          aria-label="Series"
          title="Series"
          value={series}
          className={style + " w-full min-w-0"}
          onChange={(e) => router.push(path + e.target.value + "&view=" + view)}
        >
          {options.map((o) => (
            <option key={o.code} value={o.code}>
              {o.code} Series
            </option>
          ))}
        </select>
      )}
      {semesters.length > 1 && (
        <select
          aria-label="Semester"
          value={semester?.id}
          className={style + " w-full min-w-0"}
          onChange={(e) => router.push(base + e.target.value + "&view=" + view)}
        >
          {semesters.map((s) => (
            <option key={s.id} value={s.id} title={s.academicSession}>
              {semesterLabel(s)}
            </option>
          ))}
        </select>
      )}
    </>
  );
  return (
    <>
      {week && (
        <div className="bg-card flex shrink-0 items-center justify-between gap-2 border-b px-3 py-1 sm:hidden">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium">{label}</p>
            <p className="text-muted-foreground text-xs">
              {series} Series{semester && " · " + semester.level}
            </p>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link
              href={href(today, group, view === "semester" ? "week" : view)}
            >
              Today
            </Link>
          </Button>
          <div className="w-25">{viewSelect}</div>
        </div>
      )}
      <HeaderActions primary>
        {week && (
          <>
            <WeekPicker
              week={week}
              label={
                view === "month" || view === "semester" ? label : weekTitle
              }
            />
            <div className="hidden w-28 sm:block">{viewSelect}</div>
            {(
              [
                ["Previous " + view, step(-1), ChevronLeft],
                ["Today", today, CalendarDays],
                ["Next " + view, step(1), ChevronRight],
              ] as const
            ).map(([name, target, Icon]) =>
              view === "semester" && name !== "Today" ? null : (
                <HeaderTool key={name} label={name}>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    className={name === "Today" ? "max-sm:hidden" : undefined}
                    asChild
                  >
                    <Link
                      aria-label={name}
                      href={href(
                        target,
                        group,
                        view === "semester" ? "week" : view,
                      )}
                    >
                      <Icon />
                    </Link>
                  </Button>
                </HeaderTool>
              ),
            )}
            {(view === "week" || view === "day") && (
              <span className="hidden min-w-0 shrink! truncate px-2 text-sm font-medium xl:block">
                {label}
              </span>
            )}
          </>
        )}
      </HeaderActions>
      <HeaderActions>
        <div
          className={
            week
              ? "hidden items-center gap-1 xl:flex [&>select]:w-32"
              : "flex min-w-0 gap-1 [&>select]:max-w-32"
          }
        >
          {selectors}
        </div>
        {week && (
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                size="icon-sm"
                variant={
                  filters.kind ||
                  filters.course ||
                  filters.teacher ||
                  group ||
                  filters.weekends
                    ? "secondary"
                    : "ghost"
                }
                aria-label="Calendar settings"
                title="Calendar settings"
              >
                <ListFilter />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              align="end"
              className="max-h-[85dvh] max-w-[calc(100vw-1rem)] overflow-y-auto"
            >
              <form
                className="grid gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  const values = new FormData(e.currentTarget);
                  const get = (key: string) => String(values.get(key) ?? "");
                  router.push(
                    href(date, get("group"), view, {
                      weekends: values.has("weekends"),
                      course: get("course"),
                      kind: get("kind"),
                      teacher: get("teacher"),
                    }),
                  );
                  setOpen(false);
                }}
              >
                <h2 className="text-sm font-semibold">Calendar settings</h2>

                {(options.length > 1 || semesters.length > 1) && (
                  <div className="grid min-w-0 gap-2 xl:hidden">
                    {selectors}
                  </div>
                )}
                <label className="flex items-center gap-2 text-sm">
                  <Checkbox name="weekends" defaultChecked={filters.weekends} />{" "}
                  Show weekends
                </label>
                <label className="grid gap-1 text-sm">
                  Event type
                  <select
                    name="kind"
                    defaultValue={filters.kind}
                    className={style}
                  >
                    <option value="">All events</option>
                    <option value="class">Classes</option>
                    <option value="lab">Labs</option>
                    <option value="test">Class tests</option>
                    <option value="final">Semester exams</option>
                  </select>
                </label>
                <label className="grid min-w-0 gap-1 text-sm">
                  Course
                  <select
                    name="course"
                    defaultValue={filters.course}
                    className={style + " w-full min-w-0"}
                  >
                    <option value="">All courses</option>
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} · {c.title}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1 text-sm">
                  Teacher
                  <select
                    name="teacher"
                    defaultValue={filters.teacher}
                    className={style}
                  >
                    <option value="">All teachers</option>
                    {teachers.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
                {showGroups && (
                  <label className="grid gap-1 text-sm">
                    Lab group
                    <select
                      name="group"
                      defaultValue={group ?? ""}
                      className={style}
                    >
                      <option value="">All rolls</option>
                      <option value="first">{labLabels.first}</option>
                      <option value="second">{labLabels.second}</option>
                    </select>
                  </label>
                )}
                <div className="flex justify-between">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      router.push(
                        href(date, null, view, {
                          weekends: false,
                          course: "",
                          teacher: "",
                          kind: "",
                        }),
                      );
                      setOpen(false);
                    }}
                  >
                    Reset
                  </Button>
                  <Button size="sm">Apply</Button>
                </div>
              </form>
            </PopoverContent>
          </Popover>
        )}
      </HeaderActions>
    </>
  );
}
