"use client";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import type { CourseView } from "@/lib/schedule/types";
import { cn } from "@/lib/utils";
import { typeNames } from "./course-fields";

export function EmptySlot({
  label,
  disabled,
  children,
  className,
  text,
}: {
  label: string;
  disabled: boolean;
  children: (close: () => void) => ReactNode;
  className?: string;
  /** What to show on it, when it does not look like a free square. */
  text?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          aria-label={label}
          title={label}
          disabled={disabled}
          className={cn(
            "hover:bg-primary/5 absolute inset-0 h-full w-full rounded-none p-0 focus-visible:ring-inset",
            className,
          )}
        >
          {text}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        aria-label={label}
        className="max-h-[min(22rem,var(--radix-popover-content-available-height))] gap-1 overflow-y-auto p-1"
      >
        {open && children(() => setOpen(false))}
      </PopoverContent>
    </Popover>
  );
}

export function CourseSlot({
  courses,
  label,
  disabled,
  onChoose,
  className,
  text,
  missing = [],
}: {
  courses: CourseView[];
  label: string;
  disabled: boolean;
  onChoose: (course: CourseView) => void;
  className?: string;
  text?: string;
  /** Why a course that one would look for is not in the list. */
  missing?: string[];
}) {
  return (
    <EmptySlot
      label={label}
      disabled={disabled}
      className={className}
      text={text}
    >
      {(close) => (
        <>
          {courses.map((course) => (
            <Button
              key={course.id}
              type="button"
              variant="ghost"
              className="h-auto flex-col items-start gap-0 px-2 py-2 text-left"
              onClick={() => {
                close();
                onChoose(course);
              }}
            >
              <span>
                {course.code} · {typeNames[course.type]}
              </span>
              <span className="text-muted-foreground max-w-full truncate text-sm">
                {course.title}
              </span>
            </Button>
          ))}
          {(courses.length || missing.length
            ? missing
            : ["No course is left for this time."]
          ).map((note) => (
            <p key={note} className="text-muted-foreground p-2 text-sm">
              {note}
            </p>
          ))}
        </>
      )}
    </EmptySlot>
  );
}
