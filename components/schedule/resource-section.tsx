import ConfirmAction from "@/components/shared/confirm-action";
import type { ReactNode } from "react";
import { Download, Pencil, Plus, Trash2 } from "lucide-react";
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
  const preview = drivePreviewUrl(url);
  const download = driveDownloadUrl(url);
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2">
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
                size="icon"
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
    </li>
  );
}
