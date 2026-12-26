import { arrow, box, circle, path, text, type Draw } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";

/** A disc with slots, seen from the side in front of its lamp. */
const disc: Draw = [
  circle(210, 210, 150, [], { part: "disc" }),
  circle(210, 210, 14, [], { part: "disc" }),
  Array.from({ length: 16 }, (_, i) => {
    const at = (r: number, turn: number) => {
      const angle = ((i + turn) * Math.PI) / 8;
      return `${(210 + r * Math.cos(angle)).toFixed(1)} ${(210 + r * Math.sin(angle)).toFixed(1)}`;
    };
    return path(
      `M${at(138, -0.25)}L${at(138, 0.25)}L${at(100, 0.25)}L${at(100, -0.25)}Z`,
      { part: "disc", fill: true },
    );
  }),
  box(410, 150, 80, 56, "LED", { part: "light", tone: "action" }),
  box(560, 150, 100, 56, "photo", { part: "light" }),
  path("M524 90V330", { part: "side" }),
  path("M524 164V192", { part: "side", tone: "action" }),
  arrow(494, 178, 556, 178, { part: "light", tone: "action" }),
  text(524, 365, "disc from the side", { part: "side" }),
];

/** Square pulses, high for the first half of each period. */
const pulses = (y: number, from: number, part: string) =>
  path(
    `M${from} ${y}` + Array.from({ length: 5 }, () => "v-60h50v60h50").join(""),
    { part, tone: part === "B" ? "action" : "ink" },
  );

const code: Draw = [
  [0, 1, 2].map((track) =>
    Array.from({ length: 8 }, (_, i) => {
      const on = (i >> (2 - track)) & 1;
      return path(`M${100 + i * 68} ${70 + track * 62}h68v50h-68z`, {
        part: `t${track}`,
        fill: Boolean(on),
        tone: "ink",
      });
    }),
  ),
  ["000", "001", "010", "011", "100", "101", "110", "111"].map((name, i) =>
    text(134 + i * 68, 285, name, { part: "names", small: true }),
  ),
  ["4", "2", "1"].map((name, track) =>
    text(70, 95 + track * 62, name, { part: `t${track}` }),
  ),
  path("M436 52h76v212h-76z", { part: "now", tone: "action" }),
  text(474, 335, "101 is position 5", { part: "now", tone: "action" }),
];

/** Light in glass below a finger: it stays inside under a valley only. */
const finger: Draw = [
  path("M60 210H620L560 370H120Z", { part: "glass" }),
  path(
    "M150 60C150 140 170 208 200 208C230 208 230 160 265 160C300 160 300 208 330 208C360 208 360 160 395 160C430 160 430 208 460 208C490 208 520 140 520 60",
    { part: "finger" },
  ),
  text(335, 95, "finger", { part: "finger" }),
  arrow(130, 326, 261, 214, { part: "valley", tone: "action" }),
  arrow(265, 214, 396, 326, { part: "valley", tone: "action" }),
  text(244, 395, "valley: bright", { part: "valley", tone: "action" }),
  arrow(570, 306, 464, 214, { part: "ridge" }),
  path("M460 206L440 190M460 206L462 180M460 206L482 192", { part: "ridge" }),
  text(500, 395, "ridge: dark", { part: "ridge" }),
  text(86, 185, "glass", { part: "glass" }),
];

const lesson: Lesson = {
  id: "optical-sensors",
  course: "MTE 2205",
  title: "Optical sensors, encoders and fingerprints",
  topics: [
    "Optical sensors",
    "Finger print sensor",
    "humidity sensor",
    "gas/chemical sensor",
  ],
  asked:
    "Four finals ask for the optical encoder, in parts of 4 or 5 marks. One class test gave 8 marks for a sensor on a conveyor belt. Fingerprint, touch screen, humidity, gas and UV sensors came once each.",
  recap: "write",
  stages: {
    belt: {
      label:
        "A conveyor belt from above. A box moves through a light beam between a lamp and a receiver at its two sides. The receiver tells a controller, and further on a cylinder pushes the box off to the side.",
      draw: [
        path("M20 130H620V280H20Z", { part: "belt" }),
        box(50, 160, 100, 90, "box", { part: "belt" }),
        arrow(160, 205, 215, 205, { part: "belt" }),
        box(225, 14, 90, 50, "LED", { part: "beam" }),
        path("M270 70V340", { part: "beam", tone: "action", moves: true }),
        box(200, 348, 140, 54, "receiver", { part: "beam" }),
        arrow(343, 375, 426, 375, { part: "control" }),
        box(430, 348, 170, 54, "controller", { part: "control" }),
        path("M600 375H650V39H620", { part: "push" }),
        arrow(640, 39, 594, 39, { part: "push" }),
        box(430, 10, 160, 58, "cylinder", { part: "push", tone: "action" }),
        arrow(510, 72, 510, 156, { part: "push", tone: "action" }),
        box(460, 160, 100, 90, [], { part: "push", dashed: true }),
      ],
    },
    disc: {
      label:
        "An encoder disc with slots around its edge. A lamp shines through the slots onto a photo sensor on the other side.",
      draw: disc,
    },
    waves: {
      label:
        "Two rows of pulses, A and B. B comes a quarter of a period after A.",
      draw: [
        text(40, 100, "A", { part: "A" }),
        pulses(130, 100, "A"),
        text(40, 270, "B", { part: "B", tone: "action" }),
        pulses(300, 125, "B"),
        path("M200 40V330M225 210V330", { part: "shift", dashed: true }),
        text(212, 365, "quarter", { part: "shift" }),
      ],
    },
    code: {
      label:
        "The code of a three bit absolute encoder, unrolled. Three tracks of dark and clear fields give a different number for each of eight positions.",
      draw: code,
    },
    compare: {
      head: ["", "Incremental", "Absolute"],
      rows: [
        ["Gives", "pulses", "a code"],
        ["Position", "must be counted", "known at once"],
        ["Power off", "position is lost", "position is kept"],
        ["Price", "low", "high"],
      ],
    },
    finger: {
      label:
        "A finger on glass. Under a valley there is air, and the light is reflected inside the glass. Under a ridge the skin touches the glass, and the light escapes.",
      draw: finger,
    },
    others: {
      head: ["Sensor", "What changes"],
      rows: [
        ["Humidity", "water in a film: $C$"],
        ["Touch screen", "finger near a grid: $C$"],
        ["Gas", "gas on a hot oxide: $R$"],
        ["UV light", "light lost in a sample"],
      ],
    },
    write: {
      steps: [
        "Light barrier: lamp and receiver",
        "Encoder: lamp, slotted disc, sensor",
        "$N = 60f/\\text{slots}$, A and B: direction",
        "Absolute: a code, steps of $360^\\circ/2^n$",
        "Fingerprint: ridge dark, valley bright",
        "Humidity, touch: $C$. Gas: $R$",
      ],
    },
  },
  scenes: [
    {
      id: "belt",
      title: "A broken beam",
      lines: [
        {
          say: "The simplest optical sensor is a light barrier. A lamp shines on a receiver, across a conveyor belt.",
          cue: "belt:beam",
        },
        {
          say: "A box breaks the beam. The receiver goes dark, and its signal tells the controller that a box is here.",
          cue: "belt:belt,beam,control",
        },
        {
          say: "The controller waits a moment, and then opens a valve. The cylinder pushes the box off the belt.",
          cue: "belt:control,push",
        },
      ],
    },
    {
      id: "encoder",
      title: "Count the slots",
      lines: [
        {
          say: "Now put a disc with slots in the beam, on a turning shaft. This is an optical encoder.",
          cue: "disc:disc,light",
        },
        {
          say: "Each slot lets light through and makes one pulse. The count gives the angle, and the pulses in a second give the speed.",
          cue: "disc:light,side",
          formula: "N = \\dfrac{60\\,f}{\\text{slots}}",
        },
        {
          say: "Which way does it turn? A second sensor, B, sits a quarter of a step further. If its pulses come later, it turns one way. If they come earlier, the other way.",
          cue: "waves:A,B,shift",
        },
        {
          say: "This is an incremental encoder. It only counts. When the power fails, the count is lost, and it has to go to a start point again.",
          cue: "waves:A",
        },
      ],
      stop: {
        question:
          "A disc has 200 slots and gives 5000 pulses in a second. How fast does it turn?",
        choices: ["25 rpm", "1500 rpm", "100 rpm", "60 000 rpm"],
        answer: 1,
        because:
          "$5000/200 = 25$ turns in one second, and that is 1500 in a minute.",
      },
    },
    {
      id: "absolute",
      title: "A code for every place",
      lines: [
        {
          say: "An absolute encoder has several tracks, with one light sensor for each. Dark and clear fields make a binary number.",
          cue: "code:t0,t1,t2",
        },
        {
          say: "Here the sensors read one, zero, one. So it is at position five, even right after the power comes back.",
          cue: "code:now,names",
        },
        {
          say: "Every track doubles the number of places. Ten tracks divide the circle into one thousand and twenty four steps.",
          text: "Every track doubles the number of places. Ten tracks divide the circle into 1024 steps.",
          cue: "code:t0,t1,t2,names",
          formula: "\\text{step} = \\dfrac{360^\\circ}{2^n}",
        },
        {
          say: "So the incremental one is cheap and simple, and the absolute one is safe after a power cut.",
          cue: "compare",
        },
      ],
      stop: {
        question:
          "A robot arm must know its angle at once when the power returns. What does it need?",
        choices: [
          "An incremental encoder with more slots",
          "An absolute encoder",
          "An incremental encoder with A and B",
          "A light barrier",
        ],
        answer: 1,
        because:
          "The code on the disc tells the place without any counting. More slots, or A and B, still need a counter that remembers.",
      },
    },
    {
      id: "finger",
      title: "Finger on the glass",
      lines: [
        {
          say: "A fingerprint reader also uses light. Inside a glass, light that hits the surface at a flat angle is fully reflected.",
          cue: "finger:glass,valley",
        },
        {
          say: "Under a valley of the skin there is air, so all the light comes back. The camera sees it bright.",
          cue: "finger:valley",
        },
        {
          say: "A ridge touches the glass, and there the light escapes into the skin. So ridges are dark. This is called frustrated total internal reflection.",
          cue: "finger:ridge",
        },
        {
          say: "Four small ones. Humidity and a touch change a capacitor, and a gas changes a resistance. Every chemical sensor needs a receptor that binds the substance.",
          cue: "others",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "For a design, draw the lamp, the receiver, the controller and the cylinder, and tell the story of one box.",
          cue: "write:1",
        },
        {
          say: "For an encoder, draw the disc with its lamp and sensor. Then write how pulses become an angle and a speed.",
          cue: "write:3",
        },
        {
          say: "For the difference, use the power cut. One loses its place, the other keeps it.",
          cue: "write:4",
        },
        {
          say: "For a fingerprint, draw one ridge and one valley on the glass.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const slots = rand.of([100, 200, 250, 500]);
    const turns = rand.of([10, 15, 20, 24]);
    const n = rand.of([4, 6, 8, 10]);
    const [bits, place] = rand.of([
      ["110", 6],
      ["011", 3],
      ["101", 5],
      ["111", 7],
    ]);
    return [
      number(
        `An encoder disc with ${slots} slots gives ${slots * turns} pulses in one second. How fast is the shaft, in rpm?`,
        60 * turns,
        "rpm",
        `$${slots * turns}/${slots} = ${turns}$ turns in a second, times 60 is ${60 * turns} rpm.`,
      ),
      number(
        `An absolute encoder has ${n} tracks. How many degrees is one step? Give three digits.`,
        360 / 2 ** n,
        "°",
        `$2^{${n}} = ${2 ** n}$ places, so one step is $360/${2 ** n} = ${Number((360 / 2 ** n).toFixed(3))}$°.`,
      ),
      number(
        `A three-bit absolute encoder reads ${bits}. The outer places count 4, 2 and 1. At which angle is the shaft, in degrees?`,
        45 * place,
        "°",
        `${bits} is position ${place}. Each of the 8 places is 45° wide, so the angle is $${place} \\times 45 = ${45 * place}$°.`,
        0.5,
      ),
      sort(
        rand,
        "Incremental or absolute encoder?",
        {
          Incremental: [
            "It needs a counter",
            "It has to find a start point first",
            "It is the cheaper one",
          ],
          Absolute: [
            "Every place has its own code",
            "It has one light sensor for each track",
          ],
        },
        "One counts pulses from a start point. The other reads its place from the disc.",
      ),
      order(
        rand,
        "A sorting station pushes boxes off a belt. Put what happens in order.",
        [
          "A box breaks the light beam",
          "The receiver changes its signal",
          "The controller waits a short time",
          "The valve lets air into the cylinder",
          "The cylinder pushes the box away",
        ],
        "The waiting time is needed because the beam stands before the cylinder.",
      ),
      choice(
        rand,
        "Why does a ridge of the finger look dark in an optical fingerprint reader?",
        [
          "It touches the glass, so the light escapes into the skin",
          "It is warmer than the glass and takes up the light",
          "It holds air, which reflects all of the light",
          "It is higher, so it throws a shadow on the glass",
        ],
        "Total reflection needs air behind the glass. Where the skin touches, it is broken, and the light does not come back.",
      ),
      choice(
        rand,
        "What are the two parts of every chemical sensor?",
        [
          "A receptor and a transducer",
          "A heater and a lamp",
          "A filter and an amplifier",
          "A pump and a valve",
        ],
        "The receptor binds the substance you look for. The transducer turns that into an electrical signal.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "The arm of a robot has to know its angle. Sketch how a lamp and a disc can tell it. One disc has a single track of slots, the other one a track for each bit: what does each kind know right after a power cut, and why?",
      guide: [
        [
          1,
          "A sensor that turns an angle into digital pulses or a code, with light",
        ],
        [1, "The sketch: LED, disc with slots, photo sensor"],
        [
          1,
          "Working: every slot gives a pulse, the count gives the angle, pulses per second give the speed",
        ],
        [
          1,
          "Incremental: one track of slots, needs a counter, loses its place without power",
        ],
        [
          1,
          "Absolute: one track for each bit, a code for each place, keeps its place",
        ],
      ],
      figure: { label: "The disc of an encoder with its light.", draw: disc },
    }),
    () => ({
      ask: "Bottles run on a belt, and one without a cap has to be pushed off. Place the sensors, draw the whole chain up to the cylinder, and tell what happens to a good bottle and to a bad one.",
      guide: [
        [1, "The sketch: belt, sensors, controller, valve, cylinder"],
        [1, "A light barrier across the belt finds that a bottle is there"],
        [
          1,
          "A second beam at the height of the cap: broken means a cap, not broken means no cap",
        ],
        [
          1,
          "The controller combines both, waits until the bottle is at the cylinder, and opens the valve",
        ],
        [
          1,
          "The cylinder pushes the bottle off, goes back, and the belt runs on",
        ],
      ],
    }),
  ],
  past: {
    test: ["e3f63917-937b-4b58-ab3f-f7dbcc95dc6d"],
    final: [
      "78a7152d-2bf0-440e-a623-05e90ad4c644",
      "d8803922-3928-43a9-8c6c-87cee5d51cb4",
      "4ae10ea8-6229-4b53-9f50-1c246ecce36f",
      "ab07bb91-143e-458f-b69c-04393cc20564",
      "b8170fcb-4e70-4483-b13c-50c0f139da88",
    ],
  },
};
export default lesson;
