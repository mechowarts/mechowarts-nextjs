"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { formatWeekRange, weekStartFor } from "@/lib/schedule/dates";

type Options = {
  weeks: { week: string; label: string }[];
  series: string;
  semester: string;
};
const WeekContext = createContext<Options | null>(null);

export function WeekOptions({
  value,
  children,
}: {
  value: Options;
  children: ReactNode;
}) {
  return <WeekContext value={value}>{children}</WeekContext>;
}

export default function WeekPicker({
  week,
  label,
  detail,
}: {
  week: string;
  label: string;
  /** A second line under the label, such as "Week 6". */
  detail?: string;
}) {
  const options = useContext(WeekContext);
  const [open, setOpen] = useState(false);
  if (!options) return <span>{label}</span>;
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          className="text-action h-auto min-h-10 min-w-0 flex-1 flex-col gap-0 px-2 py-0.5 font-semibold"
          aria-label={[label, detail, "jump to week"]
            .filter(Boolean)
            .join(", ")}
        >
          <span className="max-w-full truncate">{label}</span>
          {detail && (
            <span className="text-muted-foreground max-w-full truncate font-normal">
              {detail}
            </span>
          )}
        </Button>
      </DialogTrigger>
      {open && (
        <WeekChoices
          {...options}
          selected={week}
          close={() => setOpen(false)}
        />
      )}
    </Dialog>
  );
}

function WeekChoices({
  weeks,
  series,
  semester,
  selected,
  close,
}: Options & { selected: string; close: () => void }) {
  const router = useRouter();
  function jump(date: string) {
    const url = new URL(window.location.href);
    url.searchParams.set("series", series);
    url.searchParams.set("semester", semester);
    url.searchParams.set("view", "week");
    url.searchParams.set("week", weekStartFor(date));
    router.push(url.pathname + url.search);
    close();
  }
  return (
    <DialogContent
      className="gap-4 max-sm:grid-rows-[auto_minmax(6rem,1fr)_auto]"
      onOpenAutoFocus={(event) => {
        const active =
          event.currentTarget instanceof HTMLElement
            ? event.currentTarget.querySelector<HTMLElement>(
                '[aria-current="date"]',
              )
            : null;
        if (active) {
          event.preventDefault();
          active.focus();
        }
      }}
    >
      <DialogHeader className="pr-8">
        <DialogTitle>Jump to week</DialogTitle>
        <DialogDescription>
          Choose a semester week or enter any date.
        </DialogDescription>
      </DialogHeader>
      <div className="flex min-h-0 flex-col gap-1 overflow-y-auto overscroll-contain p-1 sm:max-h-[45dvh]">
        {weeks.map(({ week, label }) => (
          <Button
            key={week}
            type="button"
            variant={week === selected ? "secondary" : "ghost"}
            className="h-auto min-h-11 flex-wrap justify-between gap-1 px-3 py-2"
            aria-current={week === selected ? "date" : undefined}
            onClick={() => jump(week)}
          >
            <span className="flex items-center gap-1">
              {label}
              {week === selected && <Check aria-hidden="true" />}
            </span>
            <span className="text-sm font-normal">{formatWeekRange(week)}</span>
          </Button>
        ))}
      </div>
      <form
        className="flex flex-col gap-2 border-t pt-4 min-[380px]:flex-row min-[380px]:items-center"
        onSubmit={(event) => {
          event.preventDefault();
          jump(String(new FormData(event.currentTarget).get("date")));
        }}
      >
        <Input
          type="date"
          aria-label="Date in week"
          name="date"
          defaultValue={selected}
          required
          className="min-w-0 min-[380px]:flex-1"
        />
        <Button type="submit" size="sm">
          Go to week
        </Button>
      </form>
    </DialogContent>
  );
}
