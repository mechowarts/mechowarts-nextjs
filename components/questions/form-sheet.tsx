"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

/**
 * A side panel with something to write in. It asks before it closes over what
 * was typed. Put `SheetClose` around a Cancel button inside it.
 */
export default function FormSheet({
  open,
  onOpenChange,
  about = "",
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
  const typed = useRef(false);
  const [asking, setAsking] = useState(false);
  useEffect(() => {
    typed.current = false;
  }, [open, about]);
  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (!next && typed.current) setAsking(true);
        else onOpenChange(next);
      }}
    >
      {trigger && <SheetTrigger asChild>{trigger}</SheetTrigger>}
      <SheetContent
        className={cn("overflow-y-auto", className)}
        onChange={() => {
          typed.current = true;
        }}
      >
        {children}
        <AlertDialog open={asking} onOpenChange={setAsking}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Close without saving?</AlertDialogTitle>
              <AlertDialogDescription>
                What you typed here will be lost.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep writing</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                onClick={() => onOpenChange(false)}
              >
                Close it
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </SheetContent>
    </Sheet>
  );
}
