import ConfirmAction from "@/components/shared/confirm-action";
import { useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  Download,
  Ellipsis,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { driveDownloadUrl, drivePreviewUrl } from "@/lib/schedule/drive";
type Kind = "book" | "slide";
export function ResourceSection({
  kind,
  count,
  onAdd,
  children,
}: {
  kind: Kind;
  count: number;
  onAdd?: () => void;
  children: ReactNode;
}) {
  const heading = kind === "book" ? "Books" : "Lecture slides";
  return (
    <section className="flex flex-col gap-3" aria-label={heading}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-section flex items-baseline gap-2">
          {heading}
          <span className="text-muted-foreground text-sm font-normal tabular-nums">
            {count}
          </span>
        </h2>
        {onAdd && (
          <Button variant="outline" onClick={onAdd}>
            <Plus aria-hidden />
            Add {kind}
          </Button>
        )}
      </div>
      {children}
    </section>
  );
}
type Controls = {
  edit: () => void;
  remove: () => void;
  /** Only where the order can change, and there is something to pass. */
  up?: () => void;
  down?: () => void;
  pending: boolean;
};
export function ResourceRow({
  id,
  kind,
  title,
  url,
  details,
  children,
  controls,
}: {
  id?: string;
  kind: Kind;
  title: string;
  url: string | null;
  details?: ReactNode;
  children?: ReactNode;
  controls?: Controls;
}) {
  const preview = drivePreviewUrl(url);
  const download = driveDownloadUrl(url);
  const more = !!controls && !!(controls.up || controls.down);
  return (
    <li id={id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2">
      <div className="flex min-w-0 flex-[1_1_16rem] flex-col gap-1 py-1">
        {url ? (
          <a
            href={preview ?? url}
            target="_blank"
            rel="noreferrer"
            aria-label={(preview ? "Preview " : "Open ") + title}
            className="text-action text-base font-semibold wrap-anywhere hover:underline"
          >
            {title}
          </a>
        ) : (
          <p className="text-base font-semibold wrap-anywhere">{title}</p>
        )}
        {details}
        {children}
      </div>
      <div className="text-muted-foreground flex items-center max-sm:-ml-3">
        {download && (
          <Button variant="ghost" size="icon" asChild>
            <a
              href={download}
              title="Download"
              aria-label={"Download " + title}
            >
              <Download />
            </a>
          </Button>
        )}
        {controls && (
          <>
            <Button
              variant="ghost"
              size="icon"
              title={"Edit " + kind}
              aria-label={"Edit " + title}
              onClick={controls.edit}
            >
              <Pencil />
            </Button>
            {more ? (
              <MoreActions title={title} controls={controls}>
                {remove(controls, true)}
              </MoreActions>
            ) : (
              remove(controls, false)
            )}
          </>
        )}
      </div>
    </li>
  );

  function remove({ remove, pending }: Controls, named: boolean) {
    return (
      <ConfirmAction
        title={"Remove this " + kind + "?"}
        description={
          "“" + title + "” will be removed from this course for everyone."
        }
        confirm={"Remove " + kind}
        onConfirm={remove}
      >
        <Button
          variant="ghost"
          size={named ? "default" : "icon"}
          title={"Delete " + kind}
          aria-label={"Delete " + title}
          className={named ? "justify-start" : "hover:text-destructive"}
          disabled={pending}
        >
          <Trash2 aria-hidden />
          {named && "Delete"}
        </Button>
      </ConfirmAction>
    );
  }
}

function MoreActions({
  title,
  controls: { up, down, pending },
  children,
}: {
  title: string;
  controls: Controls;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          title="More"
          aria-label={"More for " + title}
        >
          <Ellipsis />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-44 gap-0 p-1.5">
        {(
          [
            ["Move up", ArrowUp, up],
            ["Move down", ArrowDown, down],
          ] as const
        ).map(
          ([name, Icon, move]) =>
            move && (
              <Button
                key={name}
                variant="ghost"
                className="justify-start"
                disabled={pending}
                onClick={() => {
                  setOpen(false);
                  move();
                }}
              >
                <Icon aria-hidden />
                {name}
              </Button>
            ),
        )}
        {children}
      </PopoverContent>
    </Popover>
  );
}
