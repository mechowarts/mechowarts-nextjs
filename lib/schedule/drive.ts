export type DriveFileKind =
  "file" | "document" | "spreadsheet" | "presentation";

export interface DriveLink {
  fileId: string;
  kind: DriveFileKind;
}

// Google's have about 30 letters or more. A short one was cut off.
const FILE_ID = /^[A-Za-z0-9_-]{15,}$/;
const DOC_KINDS: Record<string, DriveFileKind> = {
  document: "document",
  spreadsheets: "spreadsheet",
  presentation: "presentation",
};

function docPath(kind: DriveFileKind) {
  if (kind === "document") return "document";
  if (kind === "spreadsheet") return "spreadsheets";
  if (kind === "presentation") return "presentation";
  return null;
}

/** A link that was copied without its beginning, as some browsers show it. */
export function webLink(text: string): string;
export function webLink(text: string | null): string | null;
export function webLink(text: string | null) {
  const link = text?.trim();
  if (!link) return null;
  return /^[\w-]+(?:\.[\w-]+)+(?:[/?#]|$)/.test(link)
    ? "https://" + link
    : link;
}

/** Why a link can't be used for a slide, or nothing when it can. */
export function driveLinkIssue(input: string) {
  if (parseDriveLink(input)) return null;
  return /\/folders?\//.test(input) || /\/drive\/|\/folderview/.test(input)
    ? "This is a folder, and students can only read a file here. Open the folder and copy the link of the file itself."
    : "This is not the link of a file in Google Drive. Press Share in Drive, then Copy link.";
}

export function parseDriveLink(
  input: string | null | undefined,
): DriveLink | null {
  if (typeof input !== "string") return null;
  const raw = webLink(input);
  if (!raw) return null;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.protocol === "http:")
    url = new URL("https://" + url.href.slice("http://".length));
  const host = url.hostname.toLowerCase();
  if (host !== "drive.google.com" && host !== "docs.google.com") return null;
  // Someone signed in to two accounts gets "/u/1" in the middle.
  const path = url.pathname.replace(/\/u\/\d+(?=\/)/, "");

  let kind: DriveFileKind | null = null;
  let fileId: string | null = null;
  if (host === "docs.google.com") {
    const match = path.match(
      /^\/(document|spreadsheets|presentation)\/d\/([A-Za-z0-9_-]+)/,
    );
    if (!match) return null;
    kind = DOC_KINDS[match[1]];
    fileId = match[2];
  } else {
    const file = path.match(/^\/file\/d\/([A-Za-z0-9_-]+)/);
    const folder = path.match(/\/folders?\//);
    if (folder) return null;
    if (file) {
      kind = "file";
      fileId = file[1];
    } else if (path === "/open" || path === "/uc") {
      const id = url.searchParams.get("id") ?? "";
      if (!FILE_ID.test(id)) return null;
      kind = "file";
      fileId = id;
    }
  }
  if (!kind || !fileId || !FILE_ID.test(fileId)) return null;
  return { kind, fileId };
}

export function canonicalDriveUrl(link: DriveLink): string {
  const path = docPath(link.kind);
  if (path) {
    return `https://docs.google.com/${path}/d/${link.fileId}/edit`;
  }
  return `https://drive.google.com/file/d/${link.fileId}/view`;
}

export function drivePreviewUrl(
  input: string | null | undefined,
): string | null {
  const parsed = parseDriveLink(input);
  if (!parsed) return null;
  const path = docPath(parsed.kind);
  if (path) {
    return `https://docs.google.com/${path}/d/${parsed.fileId}/preview`;
  }
  return `https://drive.google.com/file/d/${parsed.fileId}/preview`;
}

export function driveDownloadUrl(
  input: string | null | undefined,
): string | null {
  const parsed = parseDriveLink(input);
  if (!parsed) return null;
  switch (parsed.kind) {
    case "document":
      return `https://docs.google.com/document/d/${parsed.fileId}/export?format=docx`;
    case "spreadsheet":
      return `https://docs.google.com/spreadsheets/d/${parsed.fileId}/export?format=xlsx`;
    case "presentation":
      return `https://docs.google.com/presentation/d/${parsed.fileId}/export/pptx`;
    default:
      return `https://drive.google.com/uc?export=download&id=${parsed.fileId}`;
  }
}
