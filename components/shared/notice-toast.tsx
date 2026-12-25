"use client";

import type { ReactNode } from "react";
import { X, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

/** The one look for every message that slides in. Show it with `toast.custom`. */
export default function NoticeToast({
  icon: Icon,
  title,
  body,
  onDismiss,
  children,
}: {
  icon: LucideIcon;
  title: string;
  body?: string;
  onDismiss: () => void;
  /** Buttons for what to do about it. */
  children?: ReactNode;
}) {
  return (
    <div className="bg-popover text-popover-foreground shadow-overlay flex w-full flex-col gap-3 rounded-xl border p-4 font-sans text-sm">
      <div className="flex items-start gap-3">
        <span className="bg-secondary text-secondary-foreground grid size-9 shrink-0 place-items-center rounded-lg">
          <Icon aria-hidden className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold break-words">{title}</p>
          {body && (
            <p className="text-muted-foreground line-clamp-3 text-sm leading-relaxed break-words">
              {body}
            </p>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          className="-mt-1.5 -mr-1.5"
          aria-label="Dismiss"
          onClick={onDismiss}
        >
          <X />
        </Button>
      </div>
      {children && <div className="flex flex-wrap gap-2 pl-12">{children}</div>}
    </div>
  );
}
