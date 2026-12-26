"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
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

/**
 * Asks before a sheet or dialog closes over what was typed in it. Give
 * `onOpenChange` to the panel and `onChange` to its content, and put `question`
 * inside the content. A Cancel button goes in a `SheetClose` or `DialogClose`.
 */
export function useAskFirst(
  open: boolean,
  onOpenChange: (open: boolean) => void,
  /** What the panel is about. Something else starts with nothing typed. */
  about = "",
) {
  const typed = useRef(false);
  const [asking, setAsking] = useState(false);
  useEffect(() => {
    typed.current = false;
  }, [open, about]);
  return {
    onOpenChange: (next: boolean) => {
      if (!next && typed.current) setAsking(true);
      else onOpenChange(next);
    },
    onChange: ({ target }: ChangeEvent) => {
      // The words of a search are no loss.
      if (!(target instanceof HTMLInputElement && target.type === "search"))
        typed.current = true;
    },
    question: (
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
    ),
  };
}
