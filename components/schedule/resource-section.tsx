import ConfirmAction from "@/components/shared/confirm-action";
import type { ReactNode } from "react";
import {
  BookOpen,
  FileText,
  Presentation,
  Download,
  ExternalLink,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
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
  const Icon = kind === "book" ? BookOpen : Presentation;
  const heading = kind === "book" ? "Books" : "Lecture slides";
  return (
    <section className="space-y-4" aria-label={heading}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <Icon className="text-primary size-5" aria-hidden />
          {heading}
          <span className="text-muted-foreground text-sm font-normal tabular-nums">
            {count}
          </span>
        </h3>
        {onAdd && (
          <Button size="sm" variant="outline" onClick={onAdd}>
            <Plus aria-hidden />
            Add {kind}
          </Button>
        )}
      </div>
      {children}
    </section>
  );
}
export function ResourceRow({
  kind,
  title,
  url,
  details,
  children,
  controls,
}: {
  kind: Kind;
  title: string;
  url: string | null;
  details?: ReactNode;
  children?: ReactNode;
  controls?: { edit: () => void; remove: () => void; pending: boolean };
}) {
  const Icon = kind === "book" ? BookOpen : FileText;
  const preview = drivePreviewUrl(url);
  const download = driveDownloadUrl(url);
  const label = preview ? "Preview" : "Open";
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-2 px-3 py-3 sm:px-4">
      <div className="contents sm:flex sm:min-w-0 sm:items-start sm:gap-3">
        <span className="bg-primary/10 text-primary hidden size-9 shrink-0 place-items-center rounded-lg sm:grid">
          <Icon aria-hidden className="size-4" />
        </span>
        <div className="contents sm:flex sm:min-w-0 sm:flex-wrap sm:items-start sm:gap-x-2 sm:gap-y-1 sm:pt-1.5">
          <p className="pt-1.5 text-sm font-medium wrap-anywhere sm:pt-0">
            {title}
          </p>
          {details && <div className="col-span-full min-w-0">{details}</div>}
        </div>
      </div>
      <div className="col-start-2 row-start-1 flex items-center gap-1 self-start">
        {url && (
          <Button size="xs" variant="secondary" asChild>
            <a
              href={preview ?? url}
              target="_blank"
              rel="noreferrer"
              aria-label={label + " " + title}
            >
              <ExternalLink aria-hidden />
              <span className="max-sm:sr-only">{label}</span>
            </a>
          </Button>
        )}
        {download && (
          <Button variant="ghost" size="icon-sm" asChild>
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
              size="icon-sm"
              title={"Edit " + kind}
              aria-label={"Edit " + title}
              onClick={controls.edit}
            >
              <Pencil />
            </Button>
            <ConfirmAction
              title={"Remove this " + kind + "?"}
              description={
                "“" + title + "” will be removed from this course for everyone."
              }
              confirm={"Remove " + kind}
              onConfirm={controls.remove}
            >
              <Button
                variant="ghost"
                size="icon-sm"
                title={"Delete " + kind}
                aria-label={"Delete " + title}
                className="hover:text-destructive"
                disabled={controls.pending}
              >
                <Trash2 />
              </Button>
            </ConfirmAction>
          </>
        )}
      </div>
      {children}
    </li>
  );
}
