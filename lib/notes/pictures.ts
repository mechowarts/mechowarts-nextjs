import "server-only";
import sharp from "sharp";

const WIDEST = 1600;
const TALLEST = 2600;

/**
 * Turns whatever was sent into a clean picture of our own. This drops hidden
 * details such as the place a photo was taken, and refuses anything else.
 */
export async function cleanPicture(input: Buffer) {
  try {
    const { data, info } = await sharp(input, {
      limitInputPixels: 30_000_000,
      failOn: "error",
    })
      .rotate()
      .resize({
        width: WIDEST,
        height: TALLEST,
        fit: "inside",
        withoutEnlargement: true,
      })
      .flatten({ background: "#fff" })
      .webp({ quality: 74 })
      .toBuffer({ resolveWithObject: true });
    return { data, width: info.width, height: info.height };
  } catch {
    return null;
  }
}

// The server has no fonts, so the digits are drawn as lines on a 10 by 18 box.
const LINES = {
  a: "M0 0H10",
  b: "M10 0V9",
  c: "M10 9V18",
  d: "M0 18H10",
  e: "M0 9V18",
  f: "M0 0V9",
  g: "M0 9H10",
  // A "1" in the middle of its box, so it doesn’t look like a gap.
  h: "M5 0V18",
};
const DIGITS = [
  "abcdef",
  "h",
  "abged",
  "abgcd",
  "fgbc",
  "afgcd",
  "afgedc",
  "abc",
  "abcdefg",
  "abcdfg",
];

function rollMark(roll: string) {
  return [...roll]
    .map(
      (digit, i) =>
        `<path transform="translate(${i * 16} 0)" d="${[
          ...DIGITS[Number(digit)],
        ]
          .map((line) => LINES[line as keyof typeof LINES])
          .join("")}"/>`,
    )
    .join("");
}

/** The page with the viewer's roll number across all of it. */
export async function markPicture(picture: Buffer, roll: string) {
  const image = sharp(picture);
  const { width, height } = await image.metadata();
  const scale = width / 700;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs><pattern id="p" width="230" height="150" patternUnits="userSpaceOnUse" patternTransform="scale(${scale}) rotate(-28)">
      <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <g transform="translate(20 30)" stroke="#fff" stroke-opacity=".35" stroke-width="4">${rollMark(roll)}</g>
        <g transform="translate(20 30)" stroke="#0b5c56" stroke-opacity=".3" stroke-width="2">${rollMark(roll)}</g>
      </g></pattern></defs>
    <rect width="100%" height="100%" fill="url(#p)"/></svg>`;
  return image
    .composite([{ input: Buffer.from(svg) }])
    .webp({ quality: 76 })
    .toBuffer();
}
