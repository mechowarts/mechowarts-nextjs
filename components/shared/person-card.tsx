"use client";

import type { ReactNode } from "react";
import TeacherAvatar from "@/components/schedule/teacher-avatar";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

/**
 * One person in a grid of people: picture, name and one line about them.
 * Everything else is in the side panel that the card opens.
 */
export default function PersonCard({
  name,
  photo,
  detail,
  unfinished = false,
  open,
  onOpenChange,
  children,
}: {
  name: string;
  photo?: string | null;
  detail?: ReactNode;
  /** A dashed outline, for a card that still needs something. */
  unfinished?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The rest of the side panel. */
  children: ReactNode;
}) {
  const picture = photo ?? undefined;
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>
        <button
          type="button"
          data-guide="person"
          className={cn(
            "hover:bg-muted flex h-full w-full cursor-pointer items-center gap-3 rounded-xl border p-3 text-left",
            unfinished ? "border-dash border-dashed" : "border-line",
          )}
        >
          <TeacherAvatar name={name} photo={picture} className="size-14" />
          <span className="min-w-0 flex-1 wrap-anywhere">
            <span className="block text-base font-semibold">{name}</span>
            {detail && (
              <span className="text-muted-foreground block text-sm tabular-nums">
                {detail}
              </span>
            )}
          </span>
        </button>
      </SheetTrigger>
      <SheetContent
        className="overflow-y-auto sm:max-w-md"
        {...(!detail && { "aria-describedby": undefined })}
      >
        <SheetHeader className="gap-4 pb-4">
          <TeacherAvatar size="xl" name={name} photo={picture} />
          <div className="grid gap-1 wrap-anywhere">
            <SheetTitle className="text-title">{name}</SheetTitle>
            {detail && (
              <SheetDescription className="text-muted-foreground text-base tabular-nums">
                {detail}
              </SheetDescription>
            )}
          </div>
        </SheetHeader>
        <div className="flex flex-col gap-6 px-6 pb-6">{children}</div>
      </SheetContent>
    </Sheet>
  );
}
