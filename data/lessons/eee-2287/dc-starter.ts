import {
  circle,
  coil,
  dot,
  graph,
  line,
  path,
  resistor,
  source,
  text,
  type Draw,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { around, tidy } from "./parts";

/** A resistance between two studs, drawn as a zigzag. */
function zigzag([x1, y1]: number[], [x2, y2]: number[]) {
  const [dx, dy] = [x2 - x1, y2 - y1];
  const length = Math.hypot(dx, dy);
  let d = `M${x1} ${y1}`;
  for (let i = 1; i <= 7; i++) {
    const along = 0.12 + (0.76 * i) / 8;
    const side = (i % 2 ? 9 : -9) / length;
    d += `L${(x1 + dx * along - dy * side).toFixed(1)} ${(y1 + dy * along + dx * side).toFixed(1)}`;
  }
  return `${d}L${x2} ${y2}`;
}

/** The three point starter, or the four point one, with its motor. */
function starter(four = false): Draw {
  const [px, py] = [170, 250];
  const studs = [100, 75, 50, 25, 0].map((turn) => around(px, py, 130, turn));
  const [first, last] = [studs[0], studs[4]];
  const handle = (turn: number, part: string) => {
    const [x, y] = around(px, py, 146, turn);
    return path(`M${px} ${py}L${x} ${y}`, {
      part,
      only: true,
      tone: "action",
    });
  };
  return [
    dot(30, 250, { part: "over" }),
    text(24, 218, "+", { part: "over" }),
    coil(30, 250, 140, "overload", { other: true, part: "over" }),
    dot(px, py),
    studs.map(([x, y]) => dot(x, y, { part: "res" })),
    studs
      .slice(1)
      .map((stud, i) => path(zigzag(studs[i], stud), { part: "res" })),
    handle(140, "off"),
    handle(100, "start"),
    handle(75, "mid"),
    handle(0, "run"),
    // The coil that holds the handle at the end of its way.
    coil(345, 180, 140, "hold", { down: true, part: "hold", tone: "action" }),
    four
      ? [
          path("M30 250V30H345V180", { part: "hold", tone: "action" }),
          resistor(345, 320, 180, "r", { part: "hold", tone: "action" }),
          line(525, 320, 640, 320, { part: "hold", tone: "action" }),
          path(`M${first[0]} ${first[1]}V72H530V90`, { part: "field" }),
          coil(530, 90, 130, "field", { down: true, part: "field" }),
          path("M530 220V250H640", { part: "field" }),
        ]
      : [
          path(`M${first[0]} ${first[1]}V40H345V180`, { part: "field hold" }),
          coil(345, 320, 240, "field", { part: "field" }),
          line(585, 320, 640, 320, { part: "field" }),
        ],
    path(`M${last[0]} ${last[1]}V385H450`, { part: "arm" }),
    circle(486, 385, 34, "M", { part: "arm" }),
    line(520, 385, 640, 385, { part: "arm" }),
    line(640, 60, 640, 385, { part: "back" }),
    dot(640, 60, { part: "back" }),
    text(612, 58, "−", { part: "back" }),
  ];
}

/** The current of the armature while the steps are cut out one by one. */
const saw = (x: number) => {
  const step = Math.min(4, Math.floor(x / 2));
  return 3.4 + 4 * Math.exp(-(x - step * 2) / 0.9) * (step === 4 ? 0.5 : 1);
};

const lesson: Lesson = {
  id: "dc-starter",
  course: "EEE 2287",
  title: "Starting a DC motor: the starter and its steps",
  topics: ["Drives for DC brushed motors"],
  asked:
    "The finals of five years asked why a starter is needed, how the four point starter works, or how big its steps are, for 3 or 4 marks. One class test gave 10 marks for the three point starter.",
  recap: "write",
  stages: {
    plain: {
      label:
        "The armature on its line: a resistance R that can be taken out, the armature resistance, and the back EMF, which is zero at the start.",
      draw: [
        source(80, 90, 240, "V", { down: true, part: "line" }),
        line(80, 90, 160, 90, { part: "line" }),
        resistor(160, 90, 170, "R", { part: "extra", tone: "action" }),
        line(330, 90, 520, 90, { part: "line" }),
        resistor(520, 90, 120, "R_a", { down: true, part: "arm" }),
        circle(520, 254, 44, "E_b", { part: "back" }),
        line(520, 298, 520, 330, { part: "line" }),
        line(80, 330, 520, 330, { part: "line" }),
        text(586, 254, "= 0", { part: "back", at: "start" }),
        path("M112 90H516", { part: "flow", only: true, moves: true }),
      ],
    },
    direct: {
      label:
        "Current against time. Without a starter it jumps to ten times its normal value. With a starter it stays low.",
      draw: [
        graph({
          at: [90, 50, 520, 300],
          x: [0, 10],
          y: [0, 11],
          xName: "time",
          yName: "current",
          yMarks: [
            [1, "1×"],
            [10, "10×"],
          ],
          curves: [
            { f: (x) => 1 + 9 * Math.exp(-x / 1.3), part: "without" },
            {
              f: (x) => (saw(x) / 3.4) * 1,
              part: "with",
              tone: "action",
            },
          ],
        }),
        text(210, 120, "without a starter", { part: "without", at: "start" }),
        text(420, 262, "with a starter", {
          part: "with",
          tone: "action",
          at: "start",
        }),
      ],
    },
    three: {
      label:
        "A three point starter. The supply goes through the overload coil to a handle. The handle moves over five studs with resistances between them. The hold coil is in series with the field.",
      draw: starter(),
    },
    four: {
      label:
        "A four point starter. The hold coil has its own way across the line, through a resistance r. The field no longer goes through it.",
      draw: starter(true),
    },
    saw: {
      label:
        "The armature current while starting. It jumps to the highest value at every step, and falls to the full load value before the next one.",
      draw: [
        graph({
          at: [100, 50, 510, 300],
          x: [0, 10],
          y: [0, 9],
          xName: "time",
          yMarks: [
            [7.4, "I_{max}"],
            [3.85, "I_{min}"],
          ],
          curves: [{ f: saw, part: "saw", tone: "action" }],
        }),
        path("M100 103H610", { part: "high", dashed: true }),
        path("M100 222H610", { part: "low", dashed: true }),
        [1, 2, 3, 4].map((step) =>
          line(100 + step * 102, 330, 100 + step * 102, 350, { part: "steps" }),
        ),
        [1, 2, 3, 4].map((step) =>
          text(49 + step * 102, 310, `R_${step}`, { part: "steps" }),
        ),
      ],
    },
    table: {
      head: ["Stud", "Whole $R$", "Cut out"],
      rows: [
        ["1", "$240/80 = 3$ Ω", "$1.5$ Ω"],
        ["2", "$1.5$ Ω", "$0.75$ Ω"],
        ["3", "$0.75$ Ω", "$0.25$ Ω"],
        ["4", "$0.5$ Ω $= R_a$", "nothing left"],
      ],
    },
    write: {
      steps: [
        "Why: $E_b = 0$, so $I = V/R_a$ is huge",
        "Sketch: handle, studs, $R$, two coils",
        "Three point: hold coil and field in line",
        "Four point: hold coil across the line",
        "$R_1 = V/I_{max}$, then times $I_{min}/I_{max}$",
        "Stop at $R_a$. Steps: the differences",
      ],
    },
  },
  scenes: [
    {
      id: "why",
      title: "The first moment",
      lines: [
        {
          say: "Switch a big DC motor straight onto the line. It stands still, so there is no back EMF against the supply.",
          cue: "plain:back,line",
          formula: "I_a = \\dfrac{V - E_b}{R_a}",
        },
        {
          say: "Only the small resistance of the armature holds the current. Two hundred and forty volts over half an ohm is almost five hundred amps.",
          text: "Only the small resistance of the armature holds the current. 240 V over 0.5 Ω is almost 500 A.",
          cue: "plain:arm,line,flow",
          formula: "\\dfrac{240}{0.5} = 480\\text{ A}",
        },
        {
          say: "That is about ten times the full load current. It can burn the winding, it makes the brushes spark, and the lights of the workshop go dim.",
          cue: "direct:without",
        },
        {
          say: "So put a resistance in series, and take it out in steps while the back EMF grows. This is all that a starter does.",
          cue: "plain:extra,line",
          formula: "I_a = \\dfrac{V - E_b}{R_a + R}",
        },
      ],
    },
    {
      id: "three",
      title: "The three point starter",
      lines: [
        {
          say: "On the first stud, the armature gets the whole resistance in series. The field gets the full voltage at once, for a strong torque.",
          cue: "three:start,res,arm,field",
        },
        {
          say: "Now the motor speeds up. Move the handle slowly from stud to stud. Each one takes some resistance out.",
          cue: "three:mid,res,arm",
        },
        {
          say: "On the last stud, nothing is left in series. The hold coil, or no volt coil, is a magnet. It keeps the handle there against a spring.",
          cue: "three:run,hold,arm",
        },
        {
          say: "If the supply fails, the coil lets go, and the spring brings the handle back. So the motor can't start again without its resistance.",
          cue: "three:off,hold",
        },
        {
          say: "The overload coil does the same when the current gets too big. It shorts the hold coil, so the handle falls back.",
          cue: "three:over,hold",
        },
      ],
      stop: {
        question:
          "Why must the handle spring back when the supply fails for a moment?",
        choices: [
          "Else the motor would turn the wrong way",
          "Else full voltage would come to a slow motor",
          "Else the field coil would burn",
          "Else the hold coil would lose its magnetism",
        ],
        answer: 1,
        because:
          "Without its resistance the slow motor has little back EMF. When the supply comes back, the current would be as high as in a direct start.",
      },
    },
    {
      id: "four",
      title: "Its weak point",
      lines: [
        {
          say: "Here the hold coil is in series with the field. To run faster, you make the field current smaller. Then the magnet gets weak, and drops the handle.",
          cue: "three:field,hold",
        },
        {
          say: "The four point starter gives the hold coil its own way across the line. Now you can weaken the field, and the handle stays.",
          cue: "four:hold",
        },
        {
          say: "It has a limit too. If the field wire breaks, the coil still holds, and the motor can run away.",
          cue: "four:field,run",
        },
      ],
    },
    {
      id: "steps",
      title: "How big is each step",
      lines: [
        {
          say: "Let the current swing between two limits. It may jump to the highest one, and at the lower one you go to the next stud.",
          cue: "saw:saw,high,low",
        },
        {
          say: "At the start there is no back EMF. So the whole resistance is the voltage over the highest current.",
          cue: "saw:steps,high",
          formula: "R_1 = \\dfrac{V}{I_{max}}",
        },
        {
          say: "When the current has fallen to the lower limit, the motor has some back EMF. The next resistance has to give the highest current again.",
          cue: "saw:steps,low",
          formula:
            "R_2 = \\dfrac{V - E_b}{I_{max}} = R_1 \\times \\dfrac{I_{min}}{I_{max}}",
        },
        {
          say: "Take eighty and forty amps. Then each value is half of the one before. The difference is what you cut out.",
          text: "Take 80 A and 40 A. Then each value is half of the one before. The difference is what you cut out.",
          cue: "table:2",
        },
        {
          say: "Go on until only the armature resistance is left. The steps must add up to the first value, minus this one.",
          cue: "table:4",
          formula: "1.5 + 0.75 + 0.25 = 3 - 0.5",
        },
        {
          say: "Automatic starters do this with contactors. In a definite time starter, a timer cuts out each step after a fixed time.",
          cue: "saw:steps,saw",
          formula: "",
        },
      ],
      stop: {
        question:
          "220 V, $R_a$ = 0.4 Ω, and at most 100 A. How big is the resistance of the starter on the first stud?",
        choices: ["2.2 Ω", "1.8 Ω", "2.6 Ω", "0.4 Ω"],
        answer: 1,
        because:
          "The whole circuit needs $220/100 = 2.2$ Ω. The armature already has 0.4 Ω of it.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "First the reason. No back EMF, small resistance, so about ten times the current.",
          cue: "write:1",
        },
        {
          say: "Then the sketch. Name the handle, the studs, the resistance and the two coils, and tell what each one does.",
          cue: "write:2",
        },
        {
          say: "Say where the hold coil is connected. That is the whole difference between three and four points.",
          cue: "write:4",
        },
        {
          say: "For numbers, make a small table, and multiply by the ratio of the currents until you reach the armature resistance.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const ra = rand.of([0.2, 0.25, 0.4, 0.5]);
    const volts = rand.of([200, 220, 240]);
    const high = rand.of([40, 50, 80]);
    const low = rand.of([0.5, 0.6]);
    const first = volts / high;
    return [
      number(
        `A ${volts} V motor has an armature resistance of ${ra} Ω. How much current flows if it is switched on without a starter?`,
        volts / ra,
        "A",
        `At standstill $E_b = 0$, so $I = ${volts}/${ra} = ${tidy(volts / ra)}$ A.`,
      ),
      number(
        `A ${volts} V motor has an armature resistance of ${ra} Ω, and its current may not go above ${high} A. How much resistance does the starter need on its first stud?`,
        first - ra,
        "Ω",
        `$${volts}/${high} = ${tidy(first, 2)}$ Ω in all. The armature has ${ra} Ω, so ${tidy(first - ra, 2)} Ω are left for the starter.`,
      ),
      number(
        `A ${volts} V motor starts with ${high} A on the first stud. The next stud is taken when the current has fallen to ${high * low} A. How big should the whole resistance be then?`,
        first * low,
        "Ω",
        `$R_1 = ${volts}/${high} = ${tidy(first, 2)}$ Ω. Then $R_2 = R_1 \\times I_{min}/I_{max} = ${tidy(first, 2)} \\times ${high * low}/${high} = ${tidy(first * low, 2)}$ Ω.`,
      ),
      order(
        rand,
        "Start a motor with a three point starter.",
        [
          "Close the main switch",
          "Move the handle to the first stud",
          "Wait while the motor speeds up",
          "Move on from stud to stud",
          "The hold coil keeps the handle",
        ],
        "The resistance may only leave as fast as the back EMF grows.",
      ),
      sort(
        rand,
        "Which coil does it?",
        {
          "Hold coil": [
            "Lets go when the supply fails",
            "Keeps the handle at the end",
          ],
          "Overload coil": [
            "Carries the whole line current",
            "Works when the load is too big",
          ],
        },
        "The hold coil watches the voltage, the overload coil watches the current.",
      ),
      choice(
        rand,
        "You weaken the field of a running motor, and its three point starter switches off. Why?",
        [
          "The hold coil is in series with the field",
          "The overload coil is in series with the field",
          "The motor slows down and loses its back EMF",
          "The spring gets stronger at a higher speed",
        ],
        "Less field current means less pull on the handle. The four point starter does not have this problem.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "Why does a DC motor need a starter? Draw a three point starter with a shunt motor, and explain how it works. What is its weak point, and how does the four point starter remove it?",
      guide: [
        [
          1,
          "At standstill $E_b = 0$, so $I = V/R_a$ is many times the full load current. It burns the winding, and the voltage of the line drops",
        ],
        [2, "The sketch with handle, studs, resistance, both coils and motor"],
        [
          1.5,
          "First stud: all of $R$ in the armature, full voltage on the field. Then from stud to stud. The hold coil keeps the handle at the end",
        ],
        [
          1,
          "No supply: the hold coil lets go. Too much load: the overload coil shorts it",
        ],
        [
          1.5,
          "A weak field also weakens the hold coil, and the motor stops. In the four point starter the hold coil has its own way across the line",
        ],
      ],
      figure: {
        label: "A three point starter. Its handle is on the first stud.",
        draw: [starter(), path("M170 250L145 106", { tone: "action" })],
      },
    }),
    (rand) => {
      const full = rand.of([20, 25, 30]);
      const ra = rand.of([0.6, 0.8, 1]);
      const high = 2 * full;
      const rows: number[] = [240 / high];
      while (rows[rows.length - 1] / 2 > ra) {
        rows.push(rows[rows.length - 1] / 2);
      }
      const cut = rows.map((one, i) => one - (rows[i + 1] ?? ra));
      return {
        ask: `A 240 V shunt motor has a full load current of ${full} A and an armature resistance of ${ra} Ω. Its starting current may reach 200% of full load, and each step is cut out when the current has fallen to full load. Find the steps of the starter. Neglect the field current.`,
        guide: [
          [
            1,
            `$I_{max} = ${high}$ A, so $R_1 = 240/${high} = ${tidy(rows[0], 2)}$ Ω`,
          ],
          [
            1,
            `Each time the current falls to half, so the next value is half: ${rows
              .slice(1)
              .map((one) => tidy(one, 2))
              .join(", ")} Ω`,
          ],
          [1, `Stop before the value gets smaller than $R_a = ${ra}$ Ω`],
          [
            1,
            `Steps: ${cut.map((one) => tidy(one, 2)).join(", ")} Ω. Together ${tidy(rows[0] - ra, 2)} Ω`,
          ],
        ],
      };
    },
  ],
  past: {
    test: ["097844cc-7412-4f7b-8cad-494d97043ad0"],
    final: [
      "fbc05b13-3489-4460-92be-02556af7974a",
      "6cd1d99a-a92b-423f-9c91-a5bea02166d7",
      "105a6164-5c54-4189-8f54-98abdd53c701",
      "c51f9396-b8ca-4bd1-8559-3e333f8f5ba9",
      "e34bca3e-962c-4826-9e84-db619bb55706",
      "4b33941f-f464-43b5-b387-0ee27275a119",
    ],
  },
};
export default lesson;
