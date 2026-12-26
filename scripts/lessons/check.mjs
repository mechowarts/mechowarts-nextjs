// Finds mistakes in lessons, and draws every picture of them on one sheet.
//
//     node scripts/lessons/check.mjs                 all lessons
//     node scripts/lessons/check.mjs dc-motor        one lesson
//     node scripts/lessons/check.mjs "EEE 2287"      one course, without
//                                                    reading the others
//     node scripts/lessons/check.mjs dc-motor --sheet=C:/tmp
//
// A sheet is <folder>/<id>.png, made with Microsoft Edge.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { load } from "./project.mjs";

const args = process.argv.slice(2);
const folder = args.find((arg) => arg.startsWith("--sheet="))?.slice(8);
const names = args.filter((arg) => !arg.startsWith("--"));
const course = names.find((name) => /^\w+ \d{4}$/.test(name));
const { written = [], lessons = written } = await load(
  course
    ? `data/lessons/${course.toLowerCase().replace(" ", "-")}/index.ts`
    : "data/lessons/index.ts",
);
const { issuesOf } = await load("lib/lessons/issues.ts");
const { shapesOf } = await load("lib/lessons/draw.ts");
const { drawFormulas } = await load("lib/questions/formulas.ts");
const { plays } = await load("lib/lessons/plays/index.ts");
const { randomFrom } = await load("lib/lessons/tasks.ts");

const ids = names.filter((name) => name !== course);
const chosen = lessons.filter(({ id }) => !ids.length || ids.includes(id));
if (!chosen.length) throw new Error("No lesson is called " + names);

const escape = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const html = (text) =>
  drawFormulas(text)
    .map(function show(piece) {
      if (typeof piece === "string") return escape(piece);
      if ("html" in piece) return piece.html;
      if ("code" in piece) return `<code>${escape(piece.code)}</code>`;
      if ("bold" in piece) return `<b>${piece.bold.map(show).join("")}</b>`;
      return "";
    })
    .join("");

const colors = { ink: "#14262b", action: "#0b6e66", soft: "#7b9094" };
/** The same drawing as components/lessons/stage.tsx. */
function svg(draw, focus) {
  const shapes = shapesOf(draw).map((shape) => {
    const named = shape.part?.split(" ").some((part) => focus?.includes(part));
    if (shape.only && !named) return "";
    const color = colors[shape.tone ?? "ink"];
    const faint = focus && shape.part && !named ? ' opacity=".3"' : "";
    if (shape.text !== undefined) {
      const size = shape.small ? 26 : 30;
      const words = escape(shape.text).replace(
        /([_^])(\{[^}]*\}|[\p{L}\d+−-])/gu,
        (_, sign, part) =>
          `<tspan baseline-shift="${sign === "_" ? "-22%" : "38%"}" font-size="${size * 0.8}">${part.replace(/[{}]/g, "")}</tspan>`,
      );
      return `<text x="${shape.x}" y="${shape.y + size * 0.34}" text-anchor="${shape.at ?? "start"}" font-size="${size}" font-weight="500" fill="${color}"${faint}>${words}</text>`;
    }
    if (shape.moves)
      return `<path d="${shape.d}" stroke="${colors.action}" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 23" fill="none"${faint}/>`;
    return `<path d="${shape.d}" ${shape.fill ? `fill="${color}"` : `fill="none" stroke="${color}" stroke-width="3"`} stroke-linejoin="round"${shape.dashed ? ' stroke-dasharray="12 9"' : ""}${faint}/>`;
  });
  return `<svg viewBox="0 -14 680 434">${shapes.join("")}</svg>`;
}

function stageHtml(stages, cue = "") {
  const [name, rest] = cue.split(":");
  const stage = stages[name];
  if (!stage) return "";
  if ("draw" in stage) return svg(stage.draw, rest?.split(","));
  const upTo = rest === undefined ? Infinity : Number(rest);
  const faint = (i) => (i >= upTo ? ' style="opacity:.25"' : "");
  if ("rows" in stage)
    return `<table><tr>${stage.head.map((cell) => `<th>${html(cell)}</th>`).join("")}</tr>${stage.rows.map((row, i) => `<tr${faint(i)}>${row.map((cell) => `<td>${html(cell)}</td>`).join("")}</tr>`).join("")}</table>`;
  const tag = "steps" in stage ? "ol" : "ul";
  return `<${tag}>${(stage.steps ?? stage.points).map((item, i) => `<li${faint(i)}>${html(item)}</li>`).join("")}</${tag}>`;
}

function sheet(lesson) {
  const cards = [];
  for (const scene of lesson.scenes) {
    let formula = "";
    for (const line of scene.lines) {
      if (line.formula !== undefined)
        formula = line.formula && html(`$${line.formula}$`);
      cards.push(
        `<header>${escape(scene.title)}</header><div class="formula">${formula}</div><div class="stage">${stageHtml(lesson.stages ?? {}, line.cue)}</div><p>${html(line.text ?? line.say)}</p>`,
      );
    }
  }
  const play = plays[lesson.id];
  if (play) {
    const start = Object.fromEntries(play.knobs.map((k) => [k.id, k.start]));
    const { draw, read } = play.show(start);
    cards.push(
      `<header>Play</header><div class="stage">${svg(draw)}</div><p>${html(play.goals[0].ask)} ${escape(read.map((one) => one.join(" ")).join(", "))}</p>`,
    );
  }
  for (const make of lesson.written ?? []) {
    const { figure, ask } = make(randomFrom(7));
    if (figure)
      cards.push(
        `<header>Answer</header><div class="stage">${svg(figure.draw)}</div><p>${html(ask)}</p>`,
      );
  }
  const katex = pathToFileURL(
    resolve("node_modules/katex/dist/katex.min.css"),
  ).href;
  // As wide as the stage of a phone, so that what fits here fits there.
  return {
    height: Math.ceil(cards.length / 6) * 460 + 20,
    html: `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="${katex}"><style>
body{margin:10px;display:grid;grid-template-columns:repeat(6,328px);gap:10px;font:16px system-ui;color:${colors.ink};background:#ccc}
code{background:#eee;padding:0 4px;font-size:15px}
article{background:#fff;height:430px;padding:8px 12px;overflow:hidden;display:flex;flex-direction:column;outline:1px solid #999}
header{font-size:14px;color:#666}.formula{min-height:64px;display:flex;align-items:center;justify-content:center;font-size:18px}
.stage{flex:1;display:flex;flex-direction:column;justify-content:center}svg{width:100%;display:block}p{margin:6px 0;text-align:center;border-top:1px solid #ddd;padding-top:6px}
table{border-collapse:collapse;margin:auto}td,th{border-bottom:1px solid #ccc;padding:5px 8px;text-align:left;vertical-align:top}ol,ul{margin:0;padding-left:24px}li{margin:6px 0}
</style>${cards.map((card) => `<article>${card}</article>`).join("")}`,
  };
}

const edge = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
].find(existsSync);

let failed = false;
for (const lesson of chosen) {
  const issues = issuesOf(lesson);
  failed ||= issues.length > 0;
  const lines = lesson.scenes.flatMap((scene) => scene.lines).length;
  console.log(
    `${lesson.id}: ${lines} lines, ${issues.length ? "\n  " + issues.join("\n  ") : "nothing wrong"}`,
  );
  if (!folder) continue;
  const { html: page, height } = sheet(lesson);
  const work = mkdtempSync(join(tmpdir(), "lesson-sheet-"));
  const file = join(work, "sheet.html");
  writeFileSync(file, page);
  execFileSync(
    edge,
    [
      "--headless",
      "--disable-gpu",
      "--hide-scrollbars",
      "--allow-file-access-from-files",
      // Waits for the fonts of the formulas.
      "--virtual-time-budget=4000",
      `--user-data-dir=${join(work, "profile")}`,
      `--window-size=2050,${height}`,
      `--screenshot=${resolve(folder, lesson.id + ".png")}`,
      pathToFileURL(file).href,
    ],
    { stdio: "ignore", timeout: 60_000 },
  );
  try {
    rmSync(work, { recursive: true, force: true, maxRetries: 5 });
  } catch {
    // Edge can still hold a file for a moment. It is only a temporary folder.
  }
}
process.exitCode = failed ? 1 : 0;
