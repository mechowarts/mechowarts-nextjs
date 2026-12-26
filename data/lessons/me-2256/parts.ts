import { path, text, type Draw, type Look } from "@/lib/lessons/draw";

type Area = [x: number, y: number, w: number, h: number];

/** The small marks that show sand. Nothing is drawn inside the `holes`. */
export function sand(
  [x, y, w, h]: Area,
  holes: Area[] = [],
  look: Look = {},
): Draw {
  let d = "";
  for (let row = 0; row * 20 + 14 < h; row++)
    for (let i = 0; i * 26 + 14 < w; i++) {
      const a = x + 14 + i * 26 + (row % 2) * 12;
      const b = y + 14 + row * 20;
      const inside = holes.some(
        ([left, top, wide, high]) =>
          a > left - 8 &&
          a < left + wide + 6 &&
          b > top - 6 &&
          b < top + high + 6,
      );
      if (!inside && a < x + w - 6) d += `M${a} ${b}h2`;
    }
  return path(d || "M0 0", { tone: "soft", ...look });
}

/** Slanted lines, for what is cut through or for a fixed wall. */
export function hatch([x, y, w, h]: Area, look: Look = {}, gap = 18): Draw {
  let d = "";
  for (let a = x + gap / 2; a < x + w + h; a += gap) {
    const top = Math.max(y, y + (a - x - w));
    const low = Math.min(y + h, y + (a - x));
    if (low > top) d += `M${a - (top - y)} ${top}L${a - (low - y)} ${low}`;
  }
  return path(d || "M0 0", { tone: "soft", ...look });
}

/**
 * A slide caliper around the place where it is read. Ten marks of the lower
 * scale are as long as nine millimetres. The marks that meet are teal.
 */
export function vernier(size: number): Draw {
  const wide = 36;
  const whole = Math.floor(size + 1e-6);
  const tenth = Math.round((size - whole) * 10);
  const first = whole - 3;
  const at = (mm: number) => Math.round((40 + (mm - first) * wide) * 10) / 10;
  const main = Array.from({ length: 17 }, (_, i) => first + i).filter(
    (mm) => mm >= 0,
  );
  return [
    path("M20 90H660V200H20Z", { part: "main" }),
    main.map((mm) => {
      const long = mm % 10 === 0 ? 62 : mm % 5 === 0 ? 48 : 34;
      return [
        path(`M${at(mm)} 200v${-long}`, { part: "main" }),
        mm % 5 === 0
          ? text(at(mm), 116, String(mm), { part: "main", small: true })
          : [],
      ];
    }),
    path(`M${at(size) - 26} 200v110h${9 * wide + 52}v-110`, {
      part: "vernier",
    }),
    Array.from({ length: 11 }, (_, i) => {
      const x = Math.round((at(size) + i * 0.9 * wide) * 10) / 10;
      return [
        path(`M${x} 200v${i % 5 ? 34 : 48}`, { part: "vernier" }),
        i % 5 ? [] : text(x, 272, String(i), { part: "vernier", small: true }),
        i === tenth
          ? path(`M${x - 1.5} 166h3v68h-3z`, {
              part: "meet",
              tone: "action",
              fill: true,
            })
          : [],
      ];
    }),
    text(340, 56, "main scale", { part: "main" }),
    text(340, 345, "vernier", { part: "vernier" }),
  ];
}
