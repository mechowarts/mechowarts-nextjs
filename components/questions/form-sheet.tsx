"use client";

import type { ReactNode } from "react";
import { useAskFirst } from "@/components/shared/use-ask-first";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

/**
 * A side panel with something to write in. It asks before it closes over what
 * was typed. Put `SheetClose` around a Cancel button inside it.
 */
export default function FormSheet({
  open,
  onOpenChange,
  about,
  trigger,
  className,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** What the panel is about. Something else starts with nothing typed. */
  about?: string;
  trigger?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const ask = useAskFirst(open, onOpenChange, about);
  return (
    <Sheet open={open} onOpenChange={ask.onOpenChange}>
      {trigger && <SheetTrigger asChild>{trigger}</SheetTrigger>}
      <SheetContent
        className={cn("overflow-y-auto", className)}
        onChange={ask.onChange}
      >
        {children}
        {ask.question}
      </SheetContent>
    </Sheet>
  );
}
