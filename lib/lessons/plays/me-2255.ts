import { cutting, flame, quickReturn } from "@/data/lessons/me-2255/parts";
import {
  arrow,
  box,
  circle,
  dot,
  graph,
  path,
  placeIn,
  text,
  type Graph,
} from "../draw";
import type { Play } from "../types";

const round = (value: number) => Math.round(value * 10) / 10;

/** How many times gravity the pull is, `r` millimetres from the axis. */
const pull = (rpm: number, r: number) =>
  ((r / 1000) * ((2 * Math.PI * rpm) / 60) ** 2) / 9.81;

/** Heat of a spot weld in joules, with 100 micro ohms at the contact. */
const spotHeat = (amps: number, ms: number) => 0.1 * amps * amps * ms;
const goodSpot = (heat: number) => heat >= 1800 && heat <= 2200;

/** The gap between punch and die for soft steel is 4 to 8 % of the sheet. */
const gapState = (gap: number, sheet: number) =>
  gap < 0.04 * sheet - 1e-6
    ? "too small"
    : gap > 0.08 * sheet + 1e-6
      ? "too large"
      : "good";

/** A cup of 80 mm. The bigger the blank, the less the holder force may vary. */
const draw80 = (blank: number, hold: number) => {
  const ratio = blank / 80;
  return ratio > 2
    ? "tears"
    : hold < 40 + 50 * (ratio - 1)
      ? "wrinkles"
      : hold > 200 - 90 * (ratio - 1)
        ? "tears"
        : "good cup";
};
/** The surface of the sheet stays the same. */
const cupHeight = (blank: number) => (blank * blank - 6400) / 320;

/** The angle of the shear plane after Merchant, and how thick the chip gets. */
function shearing(rake: number, friction: number) {
  const degrees = 180 / Math.PI;
  const angle = 45 + rake / 2 - (Math.atan(friction) * degrees) / 2;
  const thick = Math.cos((angle - rake) / degrees) / Math.sin(angle / degrees);
  return { angle, thick };
}

/** Minutes that a carbide tool lasts. Speed costs far more life than feed. */
const toolLife = (speed: number, feed: number) =>
  (500 / speed) ** 4 * (0.2 / feed) ** 1.2;
/** Cubic centimetres in a minute, with a depth of 2 mm. */
const removed = (speed: number, feed: number) => 2 * speed * feed;

/** Metres a minute on a bar of 100 mm, and minutes for 400 mm of it. */
const surface = (rpm: number) => (Math.PI * 100 * rpm) / 1000;
const passTime = (rpm: number, feed: number) => 400 / (feed * rpm);

/** The pivot lies 300 mm below the gear, and the lever is 480 mm long. */
const quick = (crank: number) => {
  const back = (2 * Math.acos(crank / 300) * 180) / Math.PI;
  return { back, ratio: (360 - back) / back, stroke: 3.2 * crank };
};

/**
 * A rough estimate of spark machining at 25 V. A tenth of the energy melts
 * steel, which needs about 10 J for a cubic millimetre. Half of the time is
 * pulse, half is pause.
 */
const sparks = (amps: number, micros: number) => ({
  crater: Math.cbrt((3 * 0.1 * 25 * amps * micros * 1e-6) / (2 * Math.PI * 10)),
  removed: (0.1 * 25 * amps * 0.5 * 60) / 10,
});

/**
 * Seconds until a plastic wall is hard in its middle. Melt 230 degrees, mould
 * 40, hard at 90, and heat spreads with 0.1 mm² in a second.
 */
const cooling = (wall: number) =>
  ((wall * wall) / (Math.PI * Math.PI * 0.1)) *
  Math.log(((4 / Math.PI) * (230 - 40)) / (90 - 40));

/** The length of a pattern after the metal in its hollow has cooled. */
const cooled = (pattern: number, shrink: number) =>
  pattern / (1 + shrink / 1000);

/** By the id of the lesson. */
export const plays: Record<string, Play> = {
  patterns: {
    knobs: [
      {
        id: "pattern",
        name: "Length of the pattern",
        unit: "mm",
        from: 790,
        to: 835,
        step: 1,
        start: 800,
      },
      {
        id: "shrink",
        name: "Shrinkage",
        unit: "mm/m",
        from: 10,
        to: 21,
        step: 1,
        start: 10,
      },
    ],
    goals: [
      {
        ask: "This grey iron shrinks 10 mm per metre. The cold casting has to be 800 mm long. Set the pattern.",
        hint: "0.8 m of iron loses $0.8 \\times 10 = 8$ mm. Add it.",
        done: ({ pattern, shrink }) =>
          shrink === 10 && Math.abs(cooled(pattern, shrink) - 800) < 0.6,
      },
      {
        ask: "Still grey iron. Now 3 mm will be machined off at both ends, and 800 mm must be left.",
        hint: "The casting has to be 806 mm long. Then add the shrinkage of 8 mm.",
        done: ({ pattern, shrink }) =>
          shrink === 10 && Math.abs(cooled(pattern, shrink) - 806) < 0.6,
      },
      {
        ask: "The same part in steel, which shrinks 21 mm per metre. Again leave 3 mm at both ends.",
        hint: "$806 \\times 1.021$ is the length that you need.",
        done: ({ pattern, shrink }) =>
          shrink === 21 && Math.abs(cooled(pattern, shrink) - 806) < 0.6,
      },
    ],
    show: ({ pattern, shrink }) => {
      const casting = cooled(pattern, shrink);
      const at = (length: number) => 150 + (length - 770) * 7.2;
      /** The right end of a long bar, broken off on the left. */
      const bar = (length: number, y: number) =>
        `M90 ${y}H${round(at(length))}V${y + 70}H90l10 -23l-20 -24z`;
      return {
        label: `The right ends of a pattern and of its casting, made large. The pattern is ${pattern} mm long, the cold casting ${round(casting)} mm.`,
        draw: [
          path(bar(pattern, 60), { tone: "action" }),
          text(95, 32, "pattern", { at: "start", tone: "action" }),
          path(bar(casting, 180), { fill: true, tone: "soft" }),
          path(bar(casting, 180)),
          text(95, 152, "cold casting", { at: "start" }),
          path(`M${round(at(pattern))} 130V290M${round(at(casting))} 250V290`, {
            dashed: true,
            tone: "soft",
          }),
          path(
            `M150 310H640${[780, 800, 820].map((mark) => `M${at(mark)} 300v20`).join("")}`,
          ),
          [780, 800, 820].map((mark) =>
            text(at(mark), 345, mark === 820 ? "820 mm" : String(mark)),
          ),
        ],
        read: [
          ["Cold casting", `${casting.toFixed(1)} mm`],
          ["Lost by cooling", `${(pattern - casting).toFixed(1)} mm`],
        ],
      };
    },
  },
  "centrifugal-casting": {
    knobs: [
      {
        id: "rpm",
        name: "Speed",
        unit: "rpm",
        from: 100,
        to: 1800,
        step: 10,
        start: 300,
      },
      {
        id: "r",
        name: "Distance from the axis",
        unit: "mm",
        from: 0,
        to: 150,
        step: 1,
        start: 100,
      },
    ],
    goals: [
      {
        ask: "The wall of a pipe is 100 mm from the axis. Give the metal there a pull of 60 to 80 times gravity.",
        hint: "The pull grows with the square of the speed. Leave the distance at 100 mm.",
        done: ({ rpm, r }) =>
          r === 100 && pull(rpm, r) >= 60 && pull(rpm, r) <= 80,
      },
      {
        ask: "Keep that speed, and go to the centre of a solid bar. Where is the pull less than 5 times gravity?",
        hint: "Only move the distance. Slag and gas that gather there can't get out.",
        done: ({ rpm, r }) =>
          pull(rpm, 100) >= 60 && pull(rpm, 100) <= 80 && pull(rpm, r) < 5,
      },
      {
        ask: "A thin tube has its wall 25 mm from the axis. It also needs 60 to 80 times gravity.",
        hint: "A quarter of the distance needs four times as much from the speed, so twice the speed.",
        done: ({ rpm, r }) =>
          r === 25 && pull(rpm, r) >= 60 && pull(rpm, r) <= 80,
      },
    ],
    show: ({ rpm, r }) => {
      const force = pull(rpm, r);
      const x = 250 + r * 1.15;
      return {
        label: `A turning mould. A drop of metal ${r} mm from the axis is pulled outwards ${Math.round(force)} times as strongly as by gravity.`,
        draw: [
          circle(250, 205, 180),
          circle(250, 205, Math.max(r * 1.15, 1), [], { tone: "soft" }),
          dot(250, 205),
          [0, 90, 180, 270].map((angle) => {
            const [u, v] = [
              Math.round(Math.cos((angle * Math.PI) / 180)),
              Math.round(Math.sin((angle * Math.PI) / 180)),
            ];
            const from = r * 1.15;
            const to = from + Math.min(8 + force * 1.3, 240);
            return angle
              ? []
              : arrow(
                  250 + from * u,
                  205 + from * v,
                  250 + to * u,
                  205 + to * v,
                  {
                    tone: "action",
                  },
                );
          }),
          dot(x, 205, { tone: "action" }),
          text(
            560,
            60,
            force > 80 ? "too strong" : force < 60 ? "too weak" : "good",
            {
              tone: "action",
            },
          ),
        ],
        read: [
          [
            "Pull",
            `${force < 10 ? force.toFixed(1) : Math.round(force)} times gravity`,
          ],
        ],
      };
    },
  },
  "gas-welding": {
    knobs: [
      {
        id: "oxygen",
        name: "Oxygen for one part of acetylene",
        from: 0.7,
        to: 1.7,
        step: 0.05,
        start: 0.7,
      },
    ],
    goals: [
      {
        ask: "You weld mild steel. Set the neutral flame.",
        hint: "Give more oxygen until the feather goes back into the inner cone.",
        done: ({ oxygen }) => oxygen >= 1 && oxygen <= 1.1,
      },
      {
        ask: "Now a brass pipe. Which flame keeps the zinc in?",
        hint: "Brass wants an oxide skin, so there has to be oxygen left over.",
        done: ({ oxygen }) => oxygen >= 1.3,
      },
      {
        ask: "Now a tool of high carbon steel. It must not lose carbon.",
        hint: "Leave a little acetylene unburned, so that you see a small feather.",
        done: ({ oxygen }) => oxygen >= 0.8 && oxygen <= 0.95,
      },
    ],
    show: ({ oxygen }) => {
      const name =
        oxygen < 1 ? "carburising" : oxygen <= 1.1 ? "neutral" : "oxidising";
      const cone = oxygen < 1 ? 160 : 160 - (oxygen - 1) * 110;
      const feather = oxygen < 1 ? cone + (1 - oxygen) * 700 : 0;
      return {
        label: `A ${name} flame.`,
        draw: [
          flame(130, 200, "flame", {
            cone,
            feather,
            all: oxygen < 1 ? 480 : 480 - (oxygen - 1) * 200,
          }),
          text(340, 90, name, { tone: "action" }),
          text(
            340,
            320,
            oxygen < 1
              ? "a feather around the cone"
              : oxygen <= 1.1
                ? "one clear cone"
                : "short and sharp, it hisses",
          ),
        ],
        read: [
          ["Oxygen to acetylene", `${oxygen.toFixed(2)} : 1`],
          ["Flame", name],
        ],
      };
    },
  },
  "resistance-thermit-welding": {
    knobs: [
      {
        id: "amps",
        name: "Current",
        unit: "kA",
        from: 4,
        to: 16,
        step: 0.5,
        start: 6,
      },
      {
        id: "time",
        name: "Time",
        unit: "ms",
        from: 50,
        to: 400,
        step: 10,
        start: 100,
      },
    ],
    goals: [
      {
        ask: "These sheets need 1800 to 2200 J for a good spot. Make one.",
        hint: "Heat is $I^2Rt$. Current helps more than time.",
        done: ({ amps, time }) => goodSpot(spotHeat(amps, time)),
      },
      {
        ask: "The machine must be fast: only 100 ms for each spot. Which current do you need?",
        hint: "Half the time does not need twice the current, only 1.4 times.",
        done: ({ amps, time }) =>
          time === 100 && goodSpot(spotHeat(amps, time)),
      },
      {
        ask: "A small machine gives only 8 kA. Can it still make a good spot?",
        hint: "Leave the current at 8 kA, and give it more time.",
        done: ({ amps, time }) => amps === 8 && goodSpot(spotHeat(amps, time)),
      },
    ],
    show: ({ amps, time }) => {
      const heat = spotHeat(amps, time);
      const wide = Math.min(20 + heat / 22, 210);
      const high = Math.min(heat / 45, 78);
      return {
        label: `Two sheets between two electrodes. The spot gets ${Math.round(heat)} joules.`,
        draw: [
          path(
            "M280 0H400V80L370 130H310L280 80zM280 405H400V330L370 280H310L280 330z",
          ),
          box(40, 130, 600, 75),
          box(40, 205, 600, 75),
          heat < 900
            ? []
            : path(
                `M${340 - wide / 2} 205C${340 - wide / 2} ${205 - high} ${340 + wide / 2} ${205 - high} ${340 + wide / 2} 205C${340 + wide / 2} ${205 + high} ${340 - wide / 2} ${205 + high} ${340 - wide / 2} 205z`,
                { tone: "action", fill: true },
              ),
          text(
            545,
            60,
            heat < 900
              ? "not melted"
              : heat < 1800
                ? "too small"
                : heat <= 2200
                  ? "good spot"
                  : "burns through",
            { tone: "action" },
          ),
        ],
        read: [["Heat", `${Math.round(heat)} J`]],
      };
    },
  },
  "press-working": {
    knobs: [
      {
        id: "sheet",
        name: "Thickness of the sheet",
        unit: "mm",
        from: 1,
        to: 4,
        step: 0.5,
        start: 2,
      },
      {
        id: "gap",
        name: "Gap between punch and die",
        unit: "mm",
        from: 0,
        to: 0.4,
        step: 0.01,
        start: 0,
      },
    ],
    goals: [
      {
        ask: "Cut the 2 mm sheet cleanly. The two cracks have to meet.",
        hint: "Soft steel wants a gap of about 6 % of the thickness.",
        done: ({ sheet, gap }) =>
          sheet === 2 && gapState(gap, sheet) === "good",
      },
      {
        ask: "Now a sheet of 4 mm. Which gap does it need?",
        hint: "Twice the thickness, twice the gap.",
        done: ({ sheet, gap }) =>
          sheet === 4 && gapState(gap, sheet) === "good",
      },
      {
        ask: "Leave this die in the press, and cut 1 mm sheet with it. What goes wrong?",
        hint: "Only change the thickness, and look at the cracks.",
        done: ({ sheet, gap }) =>
          sheet === 1 && gapState(gap, sheet) === "too large",
      },
    ],
    show: ({ sheet, gap }) => {
      const state = gapState(gap, sheet);
      const x = 300;
      const top = 180;
      const high = sheet * 40;
      // The gap is drawn four times too wide.
      const die = x + gap * 160;
      const slope = 0.24;
      return {
        label: `A punch presses on a ${sheet} mm sheet. The gap is ${state}, ${state === "good" ? "so the cracks meet" : "so the cracks do not meet"}.`,
        draw: [
          path(`M60 20V${top}H${x}V20`),
          text(180, 100, "punch"),
          path(`M40 ${top}H640M40 ${top + high}H640`, { tone: "soft" }),
          path(`M${die} 410V${top + high}H640`),
          text(530, 385, "die"),
          path(`M${x} ${top}L${x + slope * 0.62 * high} ${top + 0.62 * high}`, {
            tone: "action",
          }),
          path(
            `M${die} ${top + high}L${die - slope * 0.62 * high} ${top + 0.38 * high}`,
            { tone: "action" },
          ),
          text(
            500,
            60,
            state === "good"
              ? "clean edge"
              : state === "too small"
                ? "double cut"
                : "big burr",
            { tone: "action" },
          ),
        ],
        read: [
          [
            "Gap",
            `${((gap / sheet) * 100).toFixed(1)} % of the sheet, ${state}`,
          ],
        ],
      };
    },
  },
  "deep-drawing": {
    knobs: [
      {
        id: "blank",
        name: "Diameter of the blank",
        unit: "mm",
        from: 100,
        to: 180,
        step: 2,
        start: 120,
      },
      {
        id: "hold",
        name: "Holder force, 100 is a third of the punch force",
        unit: "%",
        from: 0,
        to: 200,
        step: 5,
        start: 20,
      },
    ],
    goals: [
      {
        ask: "The punch is 80 mm wide. Draw the blank of 120 mm without wrinkles.",
        hint: "The rim folds, because the holder is too loose.",
        done: ({ blank, hold }) =>
          blank === 120 && draw80(blank, hold) === "good cup",
      },
      {
        ask: "Now make the same cup tear, and see why.",
        hint: "Hold the rim so tightly that it can't slide in.",
        done: ({ blank, hold }) =>
          blank === 120 && draw80(blank, hold) === "tears",
      },
      {
        ask: "Make a good cup that is at least 52 mm high.",
        hint: "Take a larger blank, but stay below a ratio of 2. Then set the force near 100 %.",
        done: ({ blank, hold }) =>
          cupHeight(blank) >= 52 && draw80(blank, hold) === "good cup",
      },
    ],
    show: ({ blank, hold }) => {
      const state = draw80(blank, hold);
      const high = cupHeight(blank) * 3;
      const top = 370 - high;
      const wave = state === "wrinkles" ? 9 : 0;
      const side = (x: number) =>
        `M${x} ${top}C${x - wave} ${top + high * 0.12} ${x + wave} ${top + high * 0.24} ${x} ${top + high * 0.36}S${x + wave} ${top + high * 0.6} ${x} ${top + high * 0.72}V350`;
      return {
        label: `A cup drawn from a blank of ${blank} mm: ${state}.`,
        draw: [
          path(`${side(200)}Q200 370 220 370H420Q440 370 440 350`, {}),
          path(side(440)),
          path(
            Array.from(
              { length: 13 },
              (_, i) =>
                `${i ? "L" : "M"}${200 + i * 20} ${top + (i % 2 ? wave : -wave)}`,
            ).join(""),
          ),
          state === "tears"
            ? path("M190 335L215 345L240 330L270 346L300 331L325 345L350 332", {
                tone: "action",
              })
            : [],
          text(560, 60, state, { tone: "action" }),
          text(320, 60, "cup, 80 mm wide"),
        ],
        read: [
          ["Drawing ratio", (blank / 80).toFixed(2)],
          ["Height of the cup", `${Math.round(cupHeight(blank))} mm`],
        ],
      };
    },
  },
  "chip-formation": {
    knobs: [
      {
        id: "rake",
        name: "Rake angle",
        unit: "°",
        from: -10,
        to: 25,
        step: 1,
        start: -10,
      },
      {
        id: "friction",
        name: "Friction on the face",
        from: 0.2,
        to: 1,
        step: 0.05,
        start: 0.8,
      },
    ],
    goals: [
      {
        ask: "You cut soft aluminium without oil. Change the rake until the chip is less than 1.8 times as thick as the cut.",
        hint: "A thin chip means little work. Let the face lean back.",
        done: ({ rake, friction }) =>
          friction >= 0.75 && shearing(rake, friction).thick < 1.8,
      },
      {
        ask: "A hard steel needs a strong edge, so the rake must not be above 0. Get the thin chip in another way.",
        hint: "Oil makes the friction smaller.",
        done: ({ rake, friction }) =>
          rake <= 0 && shearing(rake, friction).thick < 1.8,
      },
      {
        ask: "Now the worst cut: a chip more than 2.6 times as thick. What do you need for it?",
        hint: "Everything that makes it hard to slide: negative rake and high friction.",
        done: ({ rake, friction }) => shearing(rake, friction).thick > 2.6,
      },
    ],
    show: ({ rake, friction }) => {
      const { angle, thick } = shearing(rake, friction);
      return {
        label: `A tool with a rake of ${rake} degrees. The shear plane stands at ${Math.round(angle)} degrees, and the chip is ${thick.toFixed(1)} times as thick as the cut.`,
        draw: [
          cutting([430, 330], 60, rake, angle, {
            left: 40,
            right: 660,
            long: 190,
            below: 50,
          }),
          text(
            130,
            60,
            thick < 1.8 ? "thin chip" : thick > 2.4 ? "thick chip" : "chip",
            { tone: "action" },
          ),
        ],
        read: [
          ["Shear plane", `${angle.toFixed(0)}°`],
          ["Chip, times the cut", thick.toFixed(2)],
        ],
      };
    },
  },
  "tool-life": {
    knobs: [
      {
        id: "speed",
        name: "Cutting speed",
        unit: "m/min",
        from: 60,
        to: 300,
        step: 5,
        start: 250,
      },
      {
        id: "feed",
        name: "Feed",
        unit: "mm/rev",
        from: 0.1,
        to: 0.5,
        step: 0.05,
        start: 0.2,
      },
    ],
    goals: [
      {
        ask: "The tool wears out after 16 minutes. Let it last about an hour, 55 to 70 minutes, with the same feed.",
        hint: "A small step down in speed is enough. $T = (C/V)^4$ for this tool.",
        done: ({ speed, feed }) => {
          const life = toolLife(speed, feed);
          return Math.abs(feed - 0.2) < 1e-6 && life >= 55 && life <= 70;
        },
      },
      {
        ask: "Now remove at least 120 cm³ a minute, and still keep a life of an hour or more.",
        hint: "Speed costs much life, feed costs little. So take a large feed and go slower.",
        done: ({ speed, feed }) =>
          removed(speed, feed) >= 120 && toolLife(speed, feed) >= 60,
      },
      {
        ask: "The machine must run four hours without a new tool. Keep at least 80 cm³ a minute.",
        hint: "Leave the feed large, and lower the speed.",
        done: ({ speed, feed }) =>
          removed(speed, feed) >= 80 && toolLife(speed, feed) >= 240,
      },
    ],
    show: ({ speed, feed }) => {
      const life = toolLife(speed, feed);
      const all: Graph = {
        at: [90, 50, 530, 300],
        x: [60, 300],
        y: [0, 300],
        xName: "V, m/min",
        yName: "T, min",
        xMarks: [100, 200],
        yMarks: [60, 240],
        // The curve starts where the life drops below the top of the graph.
        curves: [
          {
            f: (v) => toolLife(v, feed),
            from: Math.max(60, 500 / (300 * (feed / 0.2) ** 1.2) ** 0.25),
          },
        ],
      };
      const [x, y] = placeIn(all)(speed, Math.min(life, 300));
      return {
        label: `Tool life against speed. At ${speed} metres a minute the tool lasts ${Math.round(life)} minutes.`,
        draw: [graph(all), dot(x, y, { tone: "action" })],
        read: [
          ["Tool life", `${life < 1000 ? Math.round(life) : "over 1000"} min`],
          ["Removed", `${Math.round(removed(speed, feed))} cm³/min`],
        ],
      };
    },
  },
  turning: {
    knobs: [
      {
        id: "rpm",
        name: "Speed of the work",
        unit: "rpm",
        from: 100,
        to: 800,
        step: 10,
        start: 150,
      },
      {
        id: "feed",
        name: "Feed",
        unit: "mm/rev",
        from: 0.1,
        to: 0.5,
        step: 0.05,
        start: 0.2,
      },
    ],
    goals: [
      {
        ask: "The bar is 100 mm thick. This tool wants a cutting speed of 110 to 130 m/min. Set it.",
        hint: "$N = 1000V/\\pi D$. For 120 m/min that is $120\\,000/314$.",
        done: ({ rpm }) => surface(rpm) >= 110 && surface(rpm) <= 130,
      },
      {
        ask: "Keep this cutting speed, but finish the 400 mm in less than 3 minutes.",
        hint: "Only the feed is left. $T = L/(fN)$.",
        done: ({ rpm, feed }) =>
          surface(rpm) >= 110 && surface(rpm) <= 130 && passTime(rpm, feed) < 3,
      },
      {
        ask: "Last pass: the surface must be smooth, so the feed is 0.15 or less. Still finish in 5 minutes.",
        hint: "A small feed needs more turns.",
        done: ({ rpm, feed }) => feed < 0.151 && passTime(rpm, feed) <= 5,
      },
    ],
    show: ({ rpm, feed }) => {
      const gap = feed * 70;
      const marks = Array.from(
        { length: Math.floor(270 / gap) },
        (_, i) => `M${round(340 + (i + 0.6) * gap)} 124l-5 162`,
      ).join("");
      return {
        label: `A bar turns with ${rpm} rpm. The tool leaves marks that are ${feed.toFixed(2)} millimetres apart.`,
        draw: [
          path("M60 90H340V320H60z"),
          path("M340 124H620V286H340"),
          path(marks, { tone: "soft" }),
          path("M340 290L322 375H388z", { tone: "action", fill: true }),
          arrow(500, 350, 420, 350, { tone: "action" }),
          text(200, 205, "100 mm"),
          text(
            480,
            60,
            feed <= 0.15 ? "smooth" : feed < 0.35 ? "fair" : "rough",
            {
              tone: "action",
            },
          ),
        ],
        read: [
          ["Cutting speed", `${Math.round(surface(rpm))} m/min`],
          ["Time for a pass", `${passTime(rpm, feed).toFixed(1)} min`],
        ],
      };
    },
  },
  shaping: {
    knobs: [
      {
        id: "crank",
        name: "Distance of the pin from the centre",
        unit: "mm",
        from: 30,
        to: 180,
        step: 5,
        start: 40,
      },
      {
        id: "angle",
        name: "Turn the gear",
        unit: "°",
        from: 0,
        to: 355,
        step: 5,
        start: 30,
      },
    ],
    goals: [
      {
        ask: "The work is 220 mm long. Set a stroke of 240 to 260 mm, so that the tool runs free at both ends.",
        hint: "Move the pin outwards.",
        done: ({ crank }) =>
          quick(crank).stroke >= 240 && quick(crank).stroke <= 260,
      },
      {
        ask: "Now let cutting take twice as long as the return.",
        hint: "$\\cos(\\alpha/2) = r/AC$, and $AC$ is 300 mm. For a ratio of 2, $\\alpha$ is 120°.",
        done: ({ crank }) =>
          quick(crank).ratio >= 1.9 && quick(crank).ratio <= 2.1,
      },
      {
        ask: "Keep this ratio, and turn the gear until the tool has just finished its cut, far on the left.",
        hint: "The cut runs from 240° over the top to 120°.",
        done: ({ crank, angle }) =>
          quick(crank).ratio >= 1.9 &&
          quick(crank).ratio <= 2.1 &&
          Math.abs(angle - (180 - quick(crank).back / 2)) <= 6,
      },
    ],
    show: ({ crank, angle }) => {
      const { back, ratio, stroke } = quick(crank);
      const cuts = angle < 180 - back / 2 || angle > 180 + back / 2;
      return {
        label: `The pin is ${crank} mm from the centre. The ram ${cuts ? "cuts to the left" : "returns to the right"}.`,
        draw: [
          quickReturn(crank * (160 / 300), angle),
          text(585, 330, cuts ? "cutting" : "return", { tone: "action" }),
        ],
        read: [
          ["Stroke", `${Math.round(stroke)} mm`],
          ["Cutting to return", `${ratio.toFixed(2)} : 1`],
        ],
      };
    },
  },
  "nontraditional-machining": {
    knobs: [
      {
        id: "amps",
        name: "Current of a spark",
        unit: "A",
        from: 1,
        to: 40,
        step: 1,
        start: 5,
      },
      {
        id: "pulse",
        name: "Length of a pulse",
        unit: "µs",
        from: 10,
        to: 300,
        step: 10,
        start: 200,
      },
    ],
    goals: [
      {
        ask: "First the rough work: remove at least 150 mm³ a minute.",
        hint: "More current melts more metal.",
        done: ({ amps, pulse }) => sparks(amps, pulse).removed >= 150,
      },
      {
        ask: "Now the last touch. The craters must be 0.03 mm or less.",
        hint: "A small spark leaves a small crater. Make the current and the pulse small.",
        done: ({ amps, pulse }) => sparks(amps, pulse).crater <= 0.03,
      },
      {
        ask: "Can you have both? 150 mm³ a minute, and craters of 0.04 mm or less.",
        hint: "Take a large current, but in very short pulses.",
        done: ({ amps, pulse }) =>
          sparks(amps, pulse).removed >= 150 &&
          sparks(amps, pulse).crater <= 0.04,
      },
    ],
    show: ({ amps, pulse }) => {
      const { crater, removed } = sparks(amps, pulse);
      const r = crater * 700;
      const count = Math.max(1, Math.floor(560 / (2 * r)));
      const from = 340 - count * r;
      return {
        label: `Craters of ${crater.toFixed(3)} millimetres on the work. ${Math.round(removed)} cubic millimetres go away in a minute.`,
        draw: [
          path("M40 20V130H640V20"),
          text(340, 75, "tool"),
          path(`M340 132L322 160L356 186L330 214L340 ${round(240 + r * 0.5)}`, {
            tone: "action",
          }),
          path(
            `M40 240H${round(from)}${Array.from({ length: count }, () => `a${round(r)} ${round(r * 0.6)} 0 0 0 ${round(2 * r)} 0`).join("")}H640`,
          ),
          text(340, 375, crater <= 0.04 ? "fine surface" : "rough surface"),
        ],
        read: [
          ["Crater", `${crater.toFixed(3)} mm`],
          ["Removed", `${Math.round(removed)} mm³/min`],
        ],
      };
    },
  },
  plastics: {
    knobs: [
      {
        id: "wall",
        name: "Thickness of the wall",
        unit: "mm",
        from: 1,
        to: 5,
        step: 0.25,
        start: 2,
      },
      {
        id: "time",
        name: "Time in the closed mould",
        unit: "s",
        from: 1,
        to: 60,
        step: 1,
        start: 2,
      },
    ],
    goals: [
      {
        ask: "The wall is 2 mm. Open the mould when it is hard, but do not wait more than 10 seconds.",
        hint: "Wait until the two hard skins meet in the middle.",
        done: ({ wall, time }) =>
          wall === 2 && time >= cooling(wall) && time <= 10,
      },
      {
        ask: "Now the wall is 4 mm. How long do you need? Stay below 35 seconds.",
        hint: "Heat needs four times as long for twice the way.",
        done: ({ wall, time }) =>
          wall === 4 && time >= cooling(wall) && time <= 35,
      },
      {
        ask: "The customer wants a part every 5 seconds or less. What has to change?",
        hint: "Make the wall thin, and then the time short.",
        done: ({ wall, time }) => time <= 5 && time >= cooling(wall),
      },
    ],
    show: ({ wall, time }) => {
      const need = cooling(wall);
      const soft = Math.max(0, 1 - Math.sqrt(time / need));
      const half = wall * 26;
      const core = half * soft;
      return {
        label: `A wall of ${wall} mm between the two halves of the mould. ${soft ? "The middle is still liquid." : "It is hard."}`,
        draw: [
          path(`M60 40H${340 - half}V370H60M620 40H${340 + half}V370H620`),
          soft
            ? path(`M${340 - core} 42H${340 + core}V368H${340 - core}z`, {
                tone: "action",
                fill: true,
              })
            : [],
          text(130, 205, "mould"),
          text(550, 205, "mould"),
          text(340, 400, soft ? "still liquid" : "hard", { tone: "action" }),
        ],
        read: [
          ["Needs", `${need.toFixed(need < 10 ? 1 : 0)} s`],
          ["Now", soft ? "too early" : "open it"],
        ],
      };
    },
  },
};
