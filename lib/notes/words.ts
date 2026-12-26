import { canonicalDriveUrl, parseDriveLink } from "@/lib/schedule/drive";

export const LOWEST_NOTE_PRICE = 10;
export const HIGHEST_NOTE_PRICE = 2000;
export const MOST_PAGES = 100;
export const MOST_LINKS = 10;
/** A note, one person, and everyone. The database has to hold the rest too. */
export const MOST_NOTE_BYTES = 20 * 1024 * 1024;
export const MOST_OWNER_BYTES = 60 * 1024 * 1024;
export const MOST_BYTES = 200 * 1024 * 1024;
/** One picture on its way to the server. */
export const MOST_UPLOAD_BYTES = 3 * 1024 * 1024;

export const taka = (amount: number) =>
  amount.toLocaleString("en-US") + " taka";

/** Sent with every request for a page, so no other site can ask for one. */
export const PAGE_HEADER = "x-mechowarts-notes";

/** Many people copy an address without its https://. */
export function fullAddress(input: string) {
  const text = input.trim();
  return !text || /^[a-z][a-z\d+.-]*:/i.test(text) ? text : "https://" + text;
}

/** A tidy address for a Drive file, document or folder, or nothing. */
export function noteDriveUrl(input: string) {
  const address = fullAddress(input);
  const file = parseDriveLink(address);
  if (file) return canonicalDriveUrl(file);
  const folder =
    /^https?:\/\/drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\/([\w-]+)(?:[?#]|$)/i.exec(
      address,
    );
  return folder ? "https://drive.google.com/drive/folders/" + folder[1] : null;
}

const VIDEO_HOSTS = ["youtube.com", "youtu.be", "vimeo.com"];
export function isVideo(url: string) {
  if (!URL.canParse(url)) return false;
  const host = new URL(url).hostname;
  return VIDEO_HOSTS.some((name) => host === name || host.endsWith("." + name));
}

export const pagesText = (pages: number) =>
  pages + (pages === 1 ? " page" : " pages");

/** How a page is asked for, or sent when there is a body. */
export const noteRequest = (
  id: string,
  page: number,
  body?: Blob,
  signal?: AbortSignal,
): [string, RequestInit] => [
  `/api/notes/${id}/${page}`,
  {
    method: body ? "PUT" : "GET",
    headers: { [PAGE_HEADER]: "1" },
    cache: "no-store",
    body,
    signal,
  },
];

/** Whether every page from the first to the last is there. */
export const allThere = (pages: { page: number }[]) =>
  pages.every(({ page }, i) => page === i + 1);

/** Who can help when the owner of a note can't sign in to answer. */
export const whoToAsk = (owner: string) =>
  `Ask the class representative of ${owner.slice(0, 2)} Series or the administrator about your money.`;

export const NOTES = "/dashboard/notes";
export const noteHref = (id: string) => NOTES + "?note=" + id;
