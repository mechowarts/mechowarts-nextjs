import { startPages } from "@/lib/notes/actions";
import {
  MOST_PAGES,
  MOST_UPLOAD_BYTES,
  noteRequest,
  pagesText,
} from "@/lib/notes/words";

const WIDTH = 1400;
const TALLEST = 2600;
const AT_ONCE = 3;

/** A problem the owner can fix. Its message is shown to them. */
class FileProblem extends Error {}

type Source = {
  count: number;
  /** What to call a page when something is wrong with it. */
  name: (page: number) => string;
  /** What to do about a page that can't be read. */
  advice: string;
  draw: (page: number) => Promise<HTMLCanvasElement>;
  close: () => void;
};

export type Progress = {
  step: "Reading" | "Sending";
  done: number;
  count: number;
};

/**
 * Turns a PDF or photos into pictures here, in the owner's browser, and sends
 * them one by one. The file itself never leaves the device.
 */
export async function sendPages(
  id: string,
  files: File[],
  onProgress: (progress: Progress) => void,
): Promise<{ pages: number } | { error: string }> {
  let source: Source | undefined;
  try {
    source = await open(files);
    const { count, draw, name, advice } = source;
    if (count > MOST_PAGES)
      throw new FileProblem(
        `This has ${pagesText(count)}. A note can have ${MOST_PAGES} at most.`,
      );
    // Every page is read before the first one is sent. A file with a problem
    // must not cost the owner the pages that are already there.
    const pictures: Blob[] = [];
    for (let page = 1; page <= count; page++) {
      onProgress({ step: "Reading", done: page - 1, count });
      const canvas = await draw(page).catch((error) => {
        console.error(error);
        throw new FileProblem(`${name(page)} could not be read. ${advice}`);
      });
      pictures.push(await picture(canvas, name(page)));
    }
    const ready = await startPages(id);
    if (!ready.ok)
      throw new FileProblem(ready.error ?? "This note could not be changed.");
    const stop = new AbortController();
    let done = 0;
    onProgress({ step: "Sending", done, count });
    const one = async (page: number) => {
      await send(id, page, pictures[page - 1], stop.signal);
      if (!stop.signal.aborted)
        onProgress({ step: "Sending", done: ++done, count });
    };
    // The first page goes last. Without it a note can't be published, so one
    // that was cut off half way is never sold with pages missing.
    let next = 2;
    const worker = async () => {
      while (next <= count && !stop.signal.aborted) await one(next++);
    };
    const workers = Array.from({ length: AT_ONCE }, () =>
      worker().catch((error) => {
        // The others stop too, so nothing reports progress after a failure.
        if (!stop.signal.aborted) stop.abort(error);
      }),
    );
    await Promise.all(workers);
    stop.signal.throwIfAborted();
    await one(1);
    return { pages: count };
  } catch (error) {
    if (!(error instanceof FileProblem)) console.error(error);
    return {
      error:
        error instanceof FileProblem
          ? error.message
          : "This file could not be read. Try another PDF, or JPG or PNG photos.",
    };
  } finally {
    source?.close();
  }
}

const isPdf = (file: File) =>
  file.type === "application/pdf" || /\.pdf$/i.test(file.name);

async function open(files: File[]): Promise<Source> {
  if (!files.some(isPdf)) return openPhotos(files);
  if (files.length > 1)
    throw new FileProblem("Choose one PDF, or some photos, but not both.");
  return openPdf(files[0]);
}

function openPhotos(files: File[]): Source {
  return {
    count: files.length,
    name: (page) => files[page - 1].name,
    advice:
      "Save it again as JPG or PNG, or leave it out. Then choose all the photos again.",
    async draw(page) {
      const photo = await createImageBitmap(files[page - 1], {
        imageOrientation: "from-image",
      });
      const canvas = sheet(photo.width, photo.height);
      canvas
        .getContext("2d")!
        .drawImage(photo, 0, 0, canvas.width, canvas.height);
      photo.close();
      return canvas;
    },
    close() {},
  };
}

async function openPdf(file: File): Promise<Source> {
  // Only owners of paid notes need this, so it loads when they do. The older
  // build also works on phones that haven't been updated for a while.
  const pdf = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const port = new Worker(
    new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url),
    { type: "module" },
  );
  // Its types only know a port that is missing.
  const worker = new pdf.PDFWorker({ port: port as unknown as null });
  const close = () => {
    worker.destroy();
    port.terminate();
  };
  try {
    const document = await pdf.getDocument({
      data: new Uint8Array(await file.arrayBuffer()),
      worker,
      wasmUrl: "/pdf/",
      enableXfa: false,
    }).promise;
    return {
      count: document.numPages,
      name: (page) => `Page ${page} of this PDF`,
      advice: "Try another PDF, or photos of the pages.",
      async draw(number) {
        const page = await document.getPage(number);
        const { width, height } = page.getViewport({ scale: 1 });
        const canvas = sheet(width, height, true);
        await page.render({
          canvas,
          viewport: page.getViewport({ scale: canvas.width / width }),
        }).promise;
        page.cleanup();
        return canvas;
      },
      close,
    };
  } catch (error) {
    close();
    if (error instanceof Error && error.name === "PasswordException")
      throw new FileProblem(
        "This PDF has a password. Remove it first, then choose the file again.",
      );
    throw error;
  }
}

/** A canvas in the shape of a page. Photos are never made bigger. */
function sheet(width: number, height: number, grow = false) {
  const scale = Math.min(WIDTH / width, TALLEST / height, grow ? Infinity : 1);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  return canvas;
}

async function picture(canvas: HTMLCanvasElement, name: string) {
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.85),
  );
  // Phones keep the memory of a canvas until it is made small.
  canvas.width = canvas.height = 0;
  if (!blob) throw new Error("The browser could not make a picture.");
  if (blob.size > MOST_UPLOAD_BYTES)
    throw new FileProblem(`${name} is too detailed to send.`);
  return blob;
}

async function send(id: string, page: number, body: Blob, stop: AbortSignal) {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(...noteRequest(id, page, body, stop)).catch(
      () => null,
    );
    if (response?.ok) return;
    stop.throwIfAborted();
    // A dropped connection deserves another try. A clear answer does not.
    if (response && response.status < 500) {
      const answer = await response.json().catch(() => null);
      throw new FileProblem(answer?.error ?? "This page could not be saved.");
    }
    if (attempt === 3)
      throw new FileProblem(
        "The connection was lost. Check it, then choose the file again.",
      );
    await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
  }
}
