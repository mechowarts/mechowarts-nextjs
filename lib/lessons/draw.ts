/**
 * Drawings for lessons. A drawing is a list of shapes on a sheet of 680 by
 * 420, so a lesson is only data and every drawing looks the same.
 */
export type Look = {
  /** Names a lesson can point at, with spaces between them. */
  part?: string;
  /** Teal is for what moves or what a sentence is about. */
  tone?: "ink" | "action" | "soft";
  dashed?: boolean;
  /** Only there while one of its parts is pointed at. */
  only?: boolean;
};
export type Shape = Look &
  (
    | { d: string; fill?: boolean; moves?: boolean }
    /** R_f and x^2 are drawn as they are written on paper. */
    | {
        text: string;
        x: number;
        y: number;
        at?: "middle" | "end";
        small?: boolean;
      }
  );
export type Draw = (Shape | Draw)[];

const round = (value: number) => Math.round(value * 10) / 10;

/**
 * All shapes of a drawing in one list. Long numbers are cut: the server and
 * the browser work out a sine or a root a little differently, and the page
 * they draw has to be the same.
 */
export const shapesOf = (draw: Draw): Shape[] =>
  draw.flatMap((one) =>
    Array.isArray(one)
      ? shapesOf(one)
      : "text" in one
        ? [{ ...one, x: round(one.x), y: round(one.y) }]
        : [{ ...one, d: one.d.replace(LONG, (n) => String(round(Number(n)))) }],
  );
const LONG = /-?\d+(?:\.\d+)?e-?\d+|-?\d+\.\d{2,}/g;

export const path = (
  d: string,
  look: Look & { fill?: boolean; moves?: boolean } = {},
): Draw => [{ d, ...look }];

export const line = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  look?: Look,
) => path(`M${x1} ${y1}L${x2} ${y2}`, look);

/** `y` is the middle of the letters. */
export const text = (
  x: number,
  y: number,
  words: string,
  look: Look & { at?: "start" | "middle" | "end"; small?: boolean } = {},
): Draw => {
  const { at = "middle", ...rest } = look;
  return [
    { text: words, x, y, ...rest, ...(at === "start" ? {} : { at }) } as Shape,
  ];
};

/** Lines of words below each other, around the middle `y`. */
const lines = (x: number, y: number, words: string | string[], look?: Look) => {
  const all = [words].flat();
  return all.map((one, i) =>
    text(x, y + (i - (all.length - 1) / 2) * 32, one, look),
  );
};

export function arrow(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  look?: Look,
): Draw {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const wing = (turn: number) =>
    `${round(x2 - 15 * Math.cos(angle + turn))} ${round(y2 - 15 * Math.sin(angle + turn))}`;
  return path(
    `M${x1} ${y1}L${x2} ${y2}M${wing(0.45)}L${x2} ${y2}L${wing(-0.45)}`,
    look,
  );
}

export const box = (
  x: number,
  y: number,
  w: number,
  h: number,
  words: string | string[] = [],
  look?: Look,
): Draw => [
  path(`M${x} ${y}h${w}v${h}h${-w}z`, look),
  lines(x + w / 2, y + h / 2, words, look),
];

export const circle = (
  x: number,
  y: number,
  r: number,
  words: string | string[] = [],
  look?: Look,
): Draw => [
  path(
    `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`,
    look,
  ),
  lines(x, y, words, look),
];

export const dot = (x: number, y: number, look?: Look) =>
  path(`M${x - 5} ${y}a5 5 0 1 0 10 0a5 5 0 1 0 -10 0z`, {
    ...look,
    fill: true,
  });

/**
 * Boxes in a row with arrows between them. Each box is a part, named by its
 * place: "1", "2" and so on.
 */
export function chain(
  names: (string | string[])[],
  { y = 210, h = 100, from = 10, to = 670, gap = 40 } = {},
): Draw {
  const w = (to - from - gap * (names.length - 1)) / names.length;
  return names.map((name, i) => {
    const x = round(from + i * (w + gap));
    const part = String(i + 1);
    return [
      box(x, y - h / 2, round(w), h, name, { part }),
      i ? arrow(x - gap + 3, y, x - 4, y, { part }) : [],
    ];
  });
}

// ---- Parts of a circuit. Each starts at (x, y) and is `length` long. -------

type Along = Look & {
  /** Runs down instead of to the right. */
  down?: boolean;
  /** On the other side of the part: below it, or left of it. */
  other?: boolean;
};

/** A part along a wire, drawn from left to right and turned when it runs down. */
function along(
  x: number,
  y: number,
  length: number,
  name: string,
  { down, other, ...look }: Along,
  body: number,
  steps: [number, number][][],
): Draw {
  const turn = ([a, b]: [number, number]) =>
    down
      ? `${round(x - b)} ${round(y + a)}`
      : `${round(x + a)} ${round(y + b)}`;
  const lead = (length - body) / 2;
  const strokes = [
    [
      [0, 0],
      [lead, 0],
    ] as [number, number][],
    ...steps.map((points) =>
      points.map(([a, b]): [number, number] => [a + lead, b]),
    ),
    [
      [lead + body, 0],
      [length, 0],
    ] as [number, number][],
  ];
  return [
    path(
      strokes.map((points) => "M" + points.map(turn).join("L")).join(""),
      look,
    ),
    name
      ? down
        ? text(x + (other ? -26 : 26), y + length / 2, name, {
            ...look,
            at: other ? "end" : "start",
          })
        : text(x + length / 2, y + (other ? 34 : -34), name, look)
      : [],
  ];
}

export const resistor = (
  x: number,
  y: number,
  length: number,
  name = "",
  look: Along = {},
) =>
  along(x, y, length, name, look, 72, [
    [0, 6, 18, 30, 42, 54, 66, 72].map((a, i): [number, number] => [
      a,
      i === 0 || i === 7 ? 0 : i % 2 ? -12 : 12,
    ]),
  ]);

export const capacitor = (
  x: number,
  y: number,
  length: number,
  name = "",
  look: Along = {},
) =>
  along(x, y, length, name, look, 14, [
    [
      [0, -20],
      [0, 20],
    ],
    [
      [14, -20],
      [14, 20],
    ],
  ]);

/** A battery. Its plus side, the long line, comes first. */
export const cell = (
  x: number,
  y: number,
  length: number,
  name = "",
  look: Along = {},
) =>
  along(x, y, length, name, look, 14, [
    [
      [0, -24],
      [0, 24],
    ],
    [
      [14, -12],
      [14, 12],
    ],
  ]);

export const coil = (
  x: number,
  y: number,
  length: number,
  name = "",
  look: Along = {},
) => {
  const turns = 4;
  const points = Array.from({ length: turns * 8 + 1 }, (_, i) => {
    const angle = (i / 8) * Math.PI;
    return [(i / 8) * 20, -Math.abs(Math.sin(angle)) * 16] as [number, number];
  });
  return along(x, y, length, name, look, turns * 20, [points]);
};

/** A round source or machine with a name inside, on a wire. */
export function source(
  x: number,
  y: number,
  length: number,
  name: string,
  { down, ...look }: Omit<Along, "other"> = {},
): Draw {
  const r = 30;
  const [cx, cy] = down ? [x, y + length / 2] : [x + length / 2, y];
  return [
    down
      ? path(`M${x} ${y}V${cy - r}M${x} ${cy + r}V${y + length}`, look)
      : path(`M${x} ${y}H${cx - r}M${cx + r} ${y}H${x + length}`, look),
    circle(cx, cy, r, name, look),
  ];
}

export const ground = (x: number, y: number, look?: Look) =>
  path(`M${x} ${y}v14m-18 0h36m-29 8h22m-15 8h8`, look);

/**
 * An op-amp with its tip at (x, y). Its minus input is at (x - 130, y - 40)
 * and its plus input at (x - 130, y + 40).
 */
export const opAmp = (x: number, y: number, look?: Look) =>
  path(
    `M${x - 130} ${y - 85}v170l130 -85zM${x - 116} ${y - 40}h18M${x - 116} ${y + 40}h18m-9 -9v18`,
    look,
  );

// ---- Graphs ----------------------------------------------------------------

export type Curve = Look & {
  f: (x: number) => number;
  from?: number;
  to?: number;
  moves?: boolean;
};
export type Graph = {
  /** Left, top, width and height of the part inside the axes. */
  at?: [number, number, number, number];
  x: [number, number];
  y: [number, number];
  xName?: string;
  yName?: string;
  curves?: Curve[];
  /** Thin lines with a value beside the axis. */
  xMarks?: (number | [number, string])[];
  yMarks?: (number | [number, string])[];
};

/** The place of a value on the sheet. */
export function placeIn({ at = [70, 40, 560, 320], x, y }: Graph) {
  const [left, top, w, h] = at;
  return (a: number, b: number): [number, number] => [
    round(left + ((a - x[0]) / (x[1] - x[0])) * w),
    round(top + h - ((b - y[0]) / (y[1] - y[0])) * h),
  ];
}

export function graph(all: Graph): Draw {
  const { at = [70, 40, 560, 320], x, y, curves = [] } = all;
  const [left, top, w, h] = at;
  const place = placeIn(all);
  // The axes go through zero when zero is on the sheet.
  const [zeroX, zeroY] = place(
    Math.min(Math.max(0, x[0]), x[1]),
    Math.min(Math.max(0, y[0]), y[1]),
  );
  const mark = (one: number | [number, string]): [number, string] =>
    Array.isArray(one) ? one : [one, String(one)];
  return [
    arrow(left, zeroY, left + w + 20, zeroY),
    arrow(zeroX, top + h, zeroX, top - 20),
    all.xName ? text(left + w + 16, zeroY + 32, all.xName, { at: "end" }) : [],
    all.yName ? text(zeroX + 14, top - 14, all.yName, { at: "start" }) : [],
    (all.xMarks ?? []).map(mark).map(([value, name]) => {
      const [px] = place(value, 0);
      return [
        path(`M${px} ${zeroY - 6}v12`),
        text(px, zeroY + 28, name, { small: true }),
      ];
    }),
    (all.yMarks ?? []).map(mark).map(([value, name]) => {
      const [, py] = place(0, value);
      return [
        path(`M${zeroX - 6} ${py}h12`),
        text(zeroX - 14, py, name, { small: true, at: "end" }),
      ];
    }),
    curves.map(({ f, from = x[0], to = x[1], ...look }) => {
      const count = 160;
      let pen = "M";
      let d = "";
      for (let i = 0; i <= count; i++) {
        const a = from + ((to - from) * i) / count;
        const b = f(a);
        // Leaves a gap where the curve is off the sheet.
        const room = (y[1] - y[0]) * 0.03;
        if (!Number.isFinite(b) || b > y[1] + room || b < y[0] - room) {
          pen = "M";
          continue;
        }
        const [px, py] = place(a, b);
        d += `${pen}${px} ${py}`;
        pen = "L";
      }
      return path(d || "M0 0", look);
    }),
  ];
}
