export type DriveFileKind =
  "file" | "document" | "spreadsheet" | "presentation";

export interface DriveLink {
  fileId: string;
  kind: DriveFileKind;
}

const FILE_ID = /^[A-Za-z0-9_-]+$/;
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

export function parseDriveLink(
  input: string | null | undefined,
): DriveLink | null {
  if (typeof input !== "string") return null;
  let raw = input.trim();
  if (!raw) return null;
  if (/^(?:drive|docs)\.google\.com\//i.test(raw)) raw = "https://" + raw;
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

  let kind: DriveFileKind | null = null;
  let fileId: string | null = null;
  if (host === "docs.google.com") {
    const match = url.pathname.match(
      /^\/(document|spreadsheets|presentation)\/d\/([A-Za-z0-9_-]+)/,
    );
    if (!match) return null;
    kind = DOC_KINDS[match[1]];
    fileId = match[2];
  } else {
    const file = url.pathname.match(/^\/file\/d\/([A-Za-z0-9_-]+)/);
    const folder = url.pathname.match(/\/folders?\//);
    if (folder) return null;
    if (file) {
      kind = "file";
      fileId = file[1];
    } else if (url.pathname === "/open" || url.pathname === "/uc") {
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
