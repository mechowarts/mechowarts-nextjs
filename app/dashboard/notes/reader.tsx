"use client";

import { useEffect, useRef, useState } from "react";
import SignInAgain from "@/components/shared/sign-in-again";
import { Button } from "@/components/ui/button";
import { noteRequest } from "@/lib/notes/words";

type Page = { page: number; width: number; height: number };
/** What the server said, and whether asking again could help. */
type Failure = { text?: string; gone?: boolean };

/**
 * The pages of a paid note. Each is drawn on a canvas instead of being a
 * picture with an address, so there is nothing to save, drag or open alone.
 */
export default function Reader({
  id,
  title,
  pages,
  total,
}: {
  id: string;
  title: string;
  pages: Page[];
  total: number;
}) {
  return (
    <>
      <ol
        aria-label={"Pages of " + title}
        className="flex flex-col gap-4 select-none print:hidden"
        onContextMenu={(event) => event.preventDefault()}
      >
        {pages.map((page) => (
          <PageSheet key={page.page} id={id} {...page} total={total} />
        ))}
      </ol>
      <p className="hidden print:block">Paid notes can’t be printed.</p>
    </>
  );
}

function PageSheet({
  id,
  page,
  width,
  height,
  total,
}: Page & { id: string; total: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [near, setNear] = useState(false);
  const [state, setState] = useState<"loading" | "ready" | Failure>("loading");
  const failed = typeof state === "object" && state;

  // Only pages close to the screen are kept, so long notes stay light.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setNear(entry.isIntersecting),
      { rootMargin: "1200px 0px" },
    );
    observer.observe(canvas.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!near || failed) return;
    const sheet = canvas.current!;
    const stop = new AbortController();
    void (async () => {
      const response = await fetch(
        ...noteRequest(id, page, undefined, stop.signal),
      );
      if (!response.ok) {
        // A clear no, such as deleted or signed out. Anything else may pass.
        const answer =
          response.status < 500 && (await response.json().catch(() => null));
        if (stop.signal.aborted) return;
        return setState({
          text: answer?.error,
          gone: response.status === 404,
        });
      }
      const picture = await createImageBitmap(await response.blob());
      if (stop.signal.aborted) return picture.close();
      sheet.width = picture.width;
      sheet.height = picture.height;
      sheet.getContext("2d")!.drawImage(picture, 0, 0);
      picture.close();
      setState("ready");
    })().catch(() => {
      if (!stop.signal.aborted) setState({});
    });
    return () => {
      stop.abort();
      sheet.width = sheet.height = 0;
      setState((now) => (now === "ready" ? "loading" : now));
    };
  }, [id, near, page, failed]);

  return (
    <li className="border-line relative overflow-hidden rounded-lg border bg-white">
      <canvas
        ref={canvas}
        role="img"
        aria-label={`Page ${page} of ${total}`}
        aria-busy={state === "loading"}
        className="block h-auto w-full"
        style={{ aspectRatio: `${width} / ${height}` }}
      />
      {failed && (
        <div className="bg-sheet absolute inset-0 grid place-content-center justify-items-center gap-3 p-4 text-center">
          <p role="alert" className="max-w-prose text-base">
            {failed.text ?? `Page ${page} could not be opened.`}
          </p>
          {!failed.gone && (
            <div className="flex flex-wrap justify-center gap-2">
              <SignInAgain message={failed.text ?? ""} />
              <Button
                variant="outline"
                size="sm"
                onClick={() => setState("loading")}
              >
                Try again
              </Button>
            </div>
          )}
        </div>
      )}
    </li>
  );
}
