import {
  circle,
  dot,
  graph,
  line,
  path,
  text,
  type Draw,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { arc, around, magnet, pull, salient, tidy } from "./parts";

/**
 * A rotor at rest, with its S pole on top, and the field at one moment. The
 * field pole N or S at the upper left pulls it ahead or pushes it back.
 */
const moment = (x: number, pole: "N" | "S", part: string): Draw => {
  const other = pole === "N" ? "S" : "N";
  const ahead = pole === "N";
  return [
    circle(x, 180, 145, [], { part }),
    magnet(x, 180, 150, 52, 270, { part }),
    text(...around(x, 180, 118, 140), pole, { part, tone: "action" }),
    text(...around(x, 180, 118, 320), other, { part, tone: "action" }),
    ahead
      ? arc(x, 180, 100, 62, 112, { part, tone: "action", tip: true })
      : arc(x, 180, 100, 112, 62, { part, tone: "action", tip: true }),
    text(x, 368, ahead ? "pulls ahead" : "pushes back", { part }),
  ];
};
const moments = [moment(170, "N", "first"), moment(510, "S", "second")];

const lesson: Lesson = {
  id: "synchronous-motor",
  course: "EEE 2287",
  title: "Synchronous motor: operation and starting",
  topics: ["Synchronous motor types and operation"],
  asked:
    "In seven of the eight finals, for 2 to 4 marks a part: why it does not start by itself, the damper winding, the types, and the difference from an induction motor. It was in two class tests too.",
  recap: "write",
  stages: {
    lock: {
      label:
        "The field of the stator has a north pole on top and turns. The south pole of the rotor follows it, a small angle delta behind.",
      draw: [
        circle(340, 210, 190, [], { part: "field" }),
        text(340, 52, "N", { part: "field" }),
        text(340, 368, "S", { part: "field" }),
        arc(340, 210, 156, 104, 152, { part: "field", tip: true }),
        arc(340, 210, 156, 284, 332, { part: "field", tip: true }),
        magnet(340, 210, 230, 70, 248, { part: "rotor", tone: "action" }),
        path("M340 210V76", { part: "angle", dashed: true }),
        arc(340, 210, 128, 68, 90, { part: "angle" }),
        text(420, 74, "δ", { part: "angle" }),
        text(560, 40, "field", { part: "field", at: "start" }),
        text(560, 210, "rotor", { part: "rotor", tone: "action", at: "start" }),
      ],
    },
    speed: {
      label:
        "Torque against speed. An induction motor has a curve that ends at the synchronous speed. A synchronous motor has only a vertical line there, up to its pull-out torque.",
      draw: [
        graph({
          at: [80, 60, 540, 290],
          x: [0, 1.15],
          y: [0, 1.15],
          curves: [
            { f: (x) => 0.8 * pull(1 - x, 0.2), to: 1, part: "induction" },
          ],
        }),
        line(550, 350, 550, 98, { part: "sync", tone: "action" }),
        dot(550, 98, { part: "limit sync", tone: "action" }),
        text(530, 74, "pull-out", {
          part: "limit",
          tone: "action",
          at: "end",
        }),
        text(550, 382, "N_s", { part: "sync", tone: "action" }),
        text(110, 30, "torque", { at: "start" }),
        text(330, 300, "induction", { part: "induction" }),
        text(300, 382, "speed"),
      ],
    },
    still: {
      label:
        "The same resting rotor at two moments. First the north pole of the field pulls it ahead. Half a turn later the south pole pushes it back.",
      draw: moments,
    },
    ways: {
      steps: [
        "Damper winding, like a cage",
        "A small motor turns it first",
        "An inverter raises $f$ from almost zero",
      ],
    },
    damper: {
      label:
        "A rotor with two poles. Copper bars sit in the faces of the poles, and the field coil is around their necks.",
      draw: [
        salient(340, 210, 180, [90, 270], {
          part: "rotor",
          bars: { part: "bars", tone: "action" },
        }),
        ([110, 310] as const).map((y) => [
          path(`M282 ${y - 16}h26v32h-26zM372 ${y - 16}h26v32h-26z`, {
            part: "coil",
          }),
        ]),
        text(500, 60, "bars", { part: "bars", tone: "action", at: "start" }),
        line(488, 60, 440, 76, { part: "bars", tone: "action" }),
        text(500, 210, "DC field", { part: "coil", at: "start" }),
        line(490, 204, 406, 130, { part: "coil" }),
      ],
    },
    rotors: {
      label:
        "Two rotors. The left one has four poles that stick out. The right one is a round cylinder with slots.",
      draw: [
        salient(170, 185, 140, [0, 90, 180, 270], { part: "salient" }),
        text(170, 360, "salient", { part: "salient" }),
        text(170, 394, "slow", { part: "salient", tone: "action" }),
        circle(510, 185, 140, [], { part: "round" }),
        circle(510, 185, 30, [], { part: "round" }),
        [20, 40, 60, 120, 140, 160, 200, 220, 240, 300, 320, 340].map((d) =>
          line(...around(510, 185, 140, d), ...around(510, 185, 100, d), {
            part: "round",
          }),
        ),
        text(510, 360, "cylindrical", { part: "round" }),
        text(510, 394, "fast", { part: "round", tone: "action" }),
      ],
    },
    types: {
      head: ["Rotor", "Good for"],
      rows: [
        ["DC, salient", "Mills, compressors"],
        ["DC, cylindrical", "Fast blowers"],
        ["Permanent magnet", "Cars, robots"],
        ["Reluctance", "Pumps, fans"],
        ["Hysteresis", "Clocks"],
      ],
    },
    against: {
      head: ["", "Synchronous", "Induction"],
      rows: [
        ["Speed", "Always $N_s$", "Below $N_s$"],
        ["Rotor", "DC field", "Shorted bars"],
        ["Start", "Needs help", "By itself"],
        ["PF", "You set it", "Lagging"],
        ["Cost", "High", "Low"],
      ],
    },
    write: {
      steps: [
        "Poles lock, so $N = N_s = 120f/P$",
        "Load turns the rotor back by $\\delta$",
        "At rest: ahead, back, $T_{avg} = 0$",
        "Damper bars: start as induction motor",
        "At 95% of $N_s$: DC on, into step",
        "Then compare: speed, rotor, start, PF",
      ],
    },
  },
  scenes: [
    {
      id: "lock",
      title: "Two locked fields",
      lines: [
        {
          say: "Take an alternator, and give it electric power. Now it is a synchronous motor. Three phase currents in its stator make a field that rotates.",
          cue: "lock:field",
        },
        {
          say: "The rotor is a magnet, fed with direct current. Its south pole catches the north pole of the field. From then on, they turn together.",
          cue: "lock:rotor,field",
          formula: "N = N_s = \\dfrac{120f}{P}",
        },
        {
          say: "So there is no slip. With more load, the rotor only falls back by a small angle, and the pull gets stronger. The speed stays the same.",
          cue: "lock:angle,rotor,field",
        },
        {
          say: "Its curve is a vertical line. But the lock has a limit, the pull-out torque. Above it, the motor falls out of step and stops.",
          cue: "speed:sync,limit",
        },
      ],
      stop: {
        question:
          "A synchronous motor runs at 1500 rpm with half of its load. Now you give it the full load. How fast does it turn?",
        choices: [
          "1500 rpm",
          "About 1440 rpm",
          "750 rpm",
          "A bit above 1500 rpm",
        ],
        answer: 0,
        because:
          "Only the angle of the rotor grows. The speed is fixed by the frequency and the poles.",
      },
    },
    {
      id: "still",
      title: "Why it can't start",
      lines: [
        {
          say: "Now switch it on while it stands still. The field runs at full speed at once, but the rotor is heavy. For a moment, the field pulls it ahead.",
          cue: "still:first",
        },
        {
          say: "Half a wave later, the opposite pole is there. It pushes the rotor back. This happens fifty times a second.",
          cue: "still:second,first",
        },
        {
          say: "So the rotor shakes, and the average torque is zero. A synchronous motor doesn't start by itself.",
          cue: "still:first,second",
          formula: "T_{average} = 0",
        },
        {
          say: "Something has to bring it near to full speed. A small motor can do it, or an inverter that starts at a very low frequency.",
          cue: "ways:3",
          formula: "",
        },
      ],
    },
    {
      id: "damper",
      title: "The damper winding",
      lines: [
        {
          say: "The usual way is the damper winding: copper bars in the faces of the poles, joined at both ends. That is the cage of an induction motor.",
          cue: "damper:bars,rotor",
        },
        {
          say: "So start it like one, without the direct current. But close the field coil over a resistor. If it stays open, a very high voltage builds up in it.",
          cue: "damper:bars,coil,rotor",
        },
        {
          say: "The bars bring it to about ninety five percent of the speed. Then switch on the direct current. The poles catch the field, and pull into step.",
          cue: "damper:coil,bars,rotor",
        },
        {
          say: "After that, the field doesn't cut the bars any more. They only work if the rotor swings after a change of load. They calm it down.",
          cue: "damper:bars,rotor",
        },
      ],
      stop: {
        question:
          "The motor runs in step with a steady load. How much current flows in its damper bars?",
        choices: [
          "None",
          "The rated current",
          "About half of the DC",
          "It depends on the load",
        ],
        answer: 0,
        because:
          "Rotor and field turn at the same speed. No flux cuts the bars, so there is no voltage in them.",
      },
    },
    {
      id: "types",
      title: "Types and use",
      lines: [
        {
          say: "There are two shapes. Salient poles stick out: they suit many poles and a slow machine. A cylindrical rotor is strong enough for high speed.",
          cue: "rotors",
        },
        {
          say: "Some types need no direct current. They have permanent magnets, or they use reluctance or hysteresis.",
          cue: "types",
        },
        {
          say: "Now the comparison that they like to ask. The synchronous motor keeps its speed, and you can set its power factor. The induction motor is simpler and cheaper.",
          cue: "against",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Operation: the poles lock, so there is one speed. More load only means a bigger angle.",
          cue: "write:2",
        },
        {
          say: "No start: draw the rotor at two moments, ahead and back, and say that the average is zero.",
          cue: "write:3",
        },
        {
          say: "Damper winding: say what it is, then start with the direct current off, and switch it on near full speed.",
          cue: "write:5",
        },
        {
          say: "For a comparison, use a table, and give both construction and operation.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const p = rand.of([4, 6, 8, 10, 12]);
    const f = rand.of([25, 40, 60]);
    const kw = rand.of([15, 30, 45, 60]);
    const q = rand.of([4, 6, 8]);
    const speed = rand.of([900, 1200, 1800, 2400]);
    return [
      number(
        `A synchronous motor with ${p} poles runs from an inverter at ${f} Hz. How fast does it turn, in rpm?`,
        (120 * f) / p,
        "rpm",
        `$120 \\times ${f}/${p} = ${tidy((120 * f) / p)}$ rpm. There is no slip to take off.`,
      ),
      choice(
        rand,
        "Why can't a synchronous motor start by itself on 50 Hz?",
        [
          "The field pulls the resting rotor ahead and back, so the average torque is zero",
          "The rotor has no current, so no torque can act on it at all",
          "Its stator field only pulses, and does not rotate",
          "Its load angle is already ninety degrees at rest",
        ],
        "The field does rotate, and the rotor is a magnet. But the rotor is too heavy to follow a field that starts at full speed.",
      ),
      order(
        rand,
        "How do you start it with the damper winding?",
        [
          "Close the field coil over a resistor, with no DC",
          "Give the stator three phase voltage",
          "The bars speed the rotor up, as in an induction motor",
          "Near full speed, switch on the DC",
          "The poles lock, and it runs in step",
        ],
        "With the DC on from the beginning, the rotor would only shake.",
      ),
      number(
        `A 50 Hz synchronous motor with ${q} poles gives ${kw} kW. What is its torque?`,
        (kw * 1000 * 60) / (2 * Math.PI * (6000 / q)),
        "N·m",
        `$N_s = ${tidy(6000 / q)}$ rpm, so $\\omega_s = ${tidy((2 * Math.PI * 100) / q)}$ rad/s. $T = ${kw}000/${tidy((2 * Math.PI * 100) / q)} = ${tidy((kw * 1000 * q) / (200 * Math.PI))}$ N·m.`,
      ),
      sort(
        rand,
        "Which rotor is it?",
        {
          "Salient poles": ["Many poles, low speed", "Water power, big mills"],
          Cylindrical: ["Two or four poles, high speed", "Steam turbines"],
        },
        "Poles that stick out would not hold at a high speed.",
      ),
      number(
        `You need exactly ${speed} rpm from a 4 pole synchronous motor. Which frequency does the inverter have to give?`,
        speed / 30,
        "Hz",
        `$f = PN/120 = 4 \\times ${speed}/120 = ${speed / 30}$ Hz.`,
      ),
      sort(
        rand,
        "Synchronous or induction motor?",
        {
          Synchronous: ["Speed does not fall with the load", "DC on its rotor"],
          Induction: ["Runs with a slip", "Starts by itself"],
        },
        "The rotor current of an induction motor comes from the slip. A synchronous motor needs no slip.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "Why is a synchronous motor not self starting? What is a damper winding, and how does it start the motor?",
      guide: [
        [
          1.5,
          "The field turns at $N_s$ at once. The heavy rotor is pulled ahead, and half a wave later pushed back. Average torque zero. Sketch of the two moments",
        ],
        [
          1,
          "Damper winding: copper bars in the pole faces, shorted by rings at both ends",
        ],
        [
          1,
          "DC off, field coil closed over a resistor, three phases on the stator: it starts as an induction motor",
        ],
        [
          0.5,
          "At about 95% of $N_s$ the DC goes on, and the rotor pulls into step",
        ],
      ],
      figure: {
        label:
          "The resting rotor at two moments. The field pulls it ahead, then pushes it back.",
        draw: moments,
      },
    }),
    (rand) => {
      const p = rand.of([6, 8, 10]);
      const kw = rand.of([25, 40, 55]);
      const n = 6000 / p;
      const w = (2 * Math.PI * n) / 60;
      return {
        ask: `A mill needs ${kw} kW at one exact speed. It gets a 400 V, 50 Hz synchronous motor with ${p} poles, which runs at unity power factor. Neglect the losses. (i) Find its speed and torque. (ii) Find its line current. (iii) Why does its speed stay the same if the load changes? (iv) Give two reasons for this motor instead of an induction motor.`,
        guide: [
          [
            1,
            `$N_s = 6000/${p} = ${tidy(n)}$ rpm, $T = ${kw}000/${tidy(w, 2)} = ${tidy((kw * 1000) / w)}$ N·m`,
          ],
          [
            1,
            `$I = ${kw}000/(\\sqrt 3 \\times 400 \\times 1) = ${tidy((kw * 1000) / (Math.sqrt(3) * 400))}$ A`,
          ],
          [
            1.5,
            "Rotor poles are locked to the field. More load only makes the angle $\\delta$ bigger, up to the pull-out torque",
          ],
          [
            1.5,
            "One exact speed. The field current sets the power factor. Also: no slip loss, so a better efficiency",
          ],
        ],
      };
    },
  ],
  past: {
    test: [
      "231bd251-af51-46f1-bbe7-68028a0d00c8",
      "bb36ec86-37bc-446b-a15f-a8c4a5f983e5",
    ],
    final: [
      "4f5507ce-a1bd-43a1-a970-842fc101011f",
      "c58b702a-8d8b-4b52-bcee-f52f2236b247",
      "d5b68c1e-733b-4688-86f8-7cc61432aeac",
      "d5c98f5b-8360-4346-9635-9e733c3c933f",
      "21688875-9f12-4c1d-adf3-6e1d150d736a",
      "e1da3a3c-2042-4074-9687-213c54eea7d9",
    ],
  },
};
export default lesson;
