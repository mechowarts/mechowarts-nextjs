// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { startPages } from "@/lib/notes/actions";
import { sendPages } from "./make-pages";

vi.mock("@/lib/notes/actions", () => ({
  startPages: vi.fn(async () => ({ ok: true })),
}));

const photos = (count: number) =>
  Array.from(
    { length: count },
    (_, i) => new File(["x"], `photo-${i + 1}.jpg`),
  );
const sent: number[] = [];
let answer: (page: number) => Promise<Response>;
beforeEach(() => {
  sent.length = 0;
  vi.mocked(startPages).mockClear();
  answer = async () => new Response("{}");
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubGlobal("createImageBitmap", async (file: File) => {
    if (file.name === "broken.heic") throw new Error("no");
    return { width: 10, height: 10, close() {} };
  });
  vi.stubGlobal("fetch", async (url: string) => {
    const page = Number(url.split("/").at(-1));
    const response = await answer(page);
    if (response.ok) sent.push(page);
    return response;
  });
  HTMLCanvasElement.prototype.getContext = vi.fn(() => ({
    drawImage() {},
  })) as never;
  HTMLCanvasElement.prototype.toBlob = (done) => done(new Blob(["x"]));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("clears the old pages first and sends the first page last", async () => {
  const progress = vi.fn();
  expect(await sendPages("n1", photos(6), progress)).toEqual({ pages: 6 });
  expect(startPages).toHaveBeenCalledWith("n1");
  expect([...sent].sort()).toEqual([1, 2, 3, 4, 5, 6]);
  expect(sent.at(-1)).toBe(1);
  expect(progress).toHaveBeenCalledWith({ step: "Reading", done: 5, count: 6 });
  expect(progress).toHaveBeenLastCalledWith({
    step: "Sending",
    done: 6,
    count: 6,
  });
});

it("names the picture it can't read, and keeps the pages from before", async () => {
  const files = photos(9);
  files[8] = new File(["x"], "broken.heic");
  const result = await sendPages("n1", files, vi.fn());
  expect(result).toHaveProperty(
    "error",
    expect.stringMatching(/^broken\.heic could not be read/),
  );
  expect(startPages).not.toHaveBeenCalled();
  expect(sent).toEqual([]);
});

it("stops for good when a page is refused", async () => {
  // The others are still busy when it fails.
  answer = (page) =>
    new Promise((done) =>
      setTimeout(
        () => done(new Response("{}", { status: page === 4 ? 409 : 200 })),
        20,
      ),
    );
  const progress = vi.fn();
  expect(await sendPages("n1", photos(9), progress)).toHaveProperty("error");
  const calls = progress.mock.calls.length;
  await new Promise((done) => setTimeout(done, 60));
  expect(progress).toHaveBeenCalledTimes(calls);
  // So the server refuses to publish what did arrive.
  expect(sent).not.toContain(1);
});

it("says what the server said", async () => {
  answer = async () =>
    Response.json({ error: "These notes are too big." }, { status: 409 });
  expect(await sendPages("n1", photos(2), vi.fn())).toEqual({
    error: "These notes are too big.",
  });
});
