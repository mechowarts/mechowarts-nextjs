import {
  EncryptedPDFError,
  PDFDocument,
  rgb,
  StandardFonts,
  type PDFFont,
} from "pdf-lib";
import {
  A4,
  coverMarks,
  type Cover,
  type Font,
  type Measure,
} from "./report-cover";

export type CoverLogo = { bytes: Uint8Array; ratio: number };
export type CoverTools = {
  measure: Measure;
  /** The characters these fonts don't have. */
  missing: (text: string) => string[];
};

async function addFonts(pdf: PDFDocument): Promise<Record<Font, PDFFont>> {
  const [regular, bold, italic] = await Promise.all([
    pdf.embedFont(StandardFonts.TimesRoman),
    pdf.embedFont(StandardFonts.TimesRomanBold),
    pdf.embedFont(StandardFonts.TimesRomanItalic),
  ]);
  return { regular, bold, italic };
}

function toolsFor(fonts: Record<Font, PDFFont>): CoverTools {
  const known = new Set(fonts.regular.getCharacterSet());
  const clean = (text: string) =>
    [...text].filter((c) => known.has(c.codePointAt(0)!)).join("");
  return {
    measure: (text, size, font) =>
      fonts[font].widthOfTextAtSize(clean(text), size),
    missing: (text) => [
      ...new Set(
        [...text].filter((c) => /\S/.test(c) && !known.has(c.codePointAt(0)!)),
      ),
    ],
  };
}

export async function loadCoverTools() {
  return toolsFor(await addFonts(await PDFDocument.create()));
}

/** One page for each cover, then the report itself if there is one. */
export async function makeCoverPdf(
  covers: Cover[],
  { logo, report }: { logo?: CoverLogo | null; report?: ArrayBuffer } = {},
) {
  const pdf = await PDFDocument.create();
  const fonts = await addFonts(pdf);
  const { measure, missing } = toolsFor(fonts);
  const image = logo && (await pdf.embedPng(logo.bytes));
  const black = rgb(0, 0, 0);
  for (const cover of covers) {
    const page = pdf.addPage([A4.width, A4.height]);
    for (const mark of coverMarks(cover, measure, logo?.ratio ?? 0)) {
      if (mark.type === "line")
        page.drawLine({
          start: { x: mark.x1, y: A4.height - mark.y1 },
          end: { x: mark.x2, y: A4.height - mark.y2 },
          thickness: mark.weight,
          color: black,
        });
      else if (mark.type === "logo" && image)
        page.drawImage(image, {
          x: mark.x,
          y: A4.height - mark.y - mark.height,
          width: mark.width,
          height: mark.height,
        });
      else if (mark.type === "text") {
        const gone = missing(mark.text);
        page.drawText(
          [...mark.text].filter((c) => !gone.includes(c)).join(""),
          {
            x: mark.x,
            y: A4.height - mark.y,
            size: mark.size,
            font: fonts[mark.font],
            color: black,
          },
        );
      }
    }
  }
  if (report) {
    const source = await PDFDocument.load(report);
    const pages = await pdf.copyPages(source, source.getPageIndices());
    for (const page of pages) pdf.addPage(page);
  }
  const [first] = covers;
  pdf.setTitle([first.code, first.kind].filter(Boolean).join(" "));
  pdf.setAuthor(first.name);
  return pdf.save();
}

/** What to tell someone whose report can't be added, or nothing if it can. */
export async function checkReport(report: ArrayBuffer) {
  try {
    if ((await PDFDocument.load(report)).getPageCount()) return "";
  } catch (error) {
    if (error instanceof EncryptedPDFError)
      return "That PDF is locked. Save a copy without a password and choose it.";
  }
  return "That file couldn’t be read as a PDF. Choose another one.";
}
