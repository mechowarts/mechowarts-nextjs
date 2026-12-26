import { box, dot, line, path, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { fraction, gain, integrator, scope, sum, wire } from "./parts";

const lesson: Lesson = {
  id: "lab-simulink",
  course: "MTE 2210",
  title: "Simulink that decides: a belt and a pump",
  topics: [
    "Modeling and simulation of mechatronic systems using MATLAB and Simulink",
  ],
  asked:
    "The first experiment of the newest series. You build a conveyor belt with a switch and a watering system with feedback, and explain each block.",
  recap: "board",
  stages: {
    belt: {
      label:
        "The Simulink diagram of the belt. A switch has three inputs: zero above, the sensor in the middle, and 0.3 below. Its output goes through a first order block and an integrator to a scope.",
      draw: [
        box(4, 40, 104, 56, "0", { part: "values" }),
        text(56, 116, "stop", { part: "values", small: true }),
        box(4, 172, 104, 56, [], { part: "sensor", tone: "action" }),
        path("M18 214h16v-28h18v28h18v-28h18v28h8", {
          part: "sensor",
          tone: "action",
        }),
        text(56, 248, "sensor", {
          part: "sensor",
          tone: "action",
          small: true,
        }),
        box(4, 304, 104, 56, "0.3", { part: "values" }),
        text(56, 380, "run", { part: "values", small: true }),
        wire(
          [
            [108, 68],
            [134, 68],
            [134, 160],
            [160, 160],
          ],
          { part: "values" },
        ),
        wire(
          [
            [108, 200],
            [160, 200],
          ],
          { part: "sensor", tone: "action" },
        ),
        wire(
          [
            [108, 332],
            [134, 332],
            [134, 240],
            [160, 240],
          ],
          { part: "values" },
        ),
        box(160, 134, 84, 132, [], { part: "switch" }),
        path("M172 160H190M172 240H190L226 204M226 200H244", {
          part: "switch",
        }),
        text(202, 292, "switch", { part: "switch" }),
        wire(
          [
            [244, 200],
            [282, 200],
          ],
          { part: "switch" },
        ),
        fraction(282, 200, 130, "1", "0.5s + 1", { part: "slow" }),
        wire(
          [
            [412, 200],
            [470, 200],
          ],
          { part: "slow" },
        ),
        text(440, 170, "v", { part: "slow" }),
        integrator(470, 200, { part: "sum" }),
        wire(
          [
            [534, 200],
            [600, 200],
          ],
          { part: "sum" },
        ),
        text(566, 170, "x", { part: "sum" }),
        scope(600, 200, { part: "sum" }),
      ],
    },
    trace: {
      label:
        "Three traces above each other. The sensor is 1 for a while. In this time the speed falls to zero and the place stays. Then the speed rises again and the place goes on.",
      draw: [
        path("M130 100H270V50H390V100H520V50H640", {
          part: "sensor",
          tone: "action",
        }),
        path(
          "M130 230Q140 182 170 180H270Q280 228 312 230H390Q400 182 432 180H520Q530 228 562 230H640",
          {
            part: "speed",
          },
        ),
        path(
          "M130 370Q142 366 160 356L270 306Q284 300 312 300H390Q402 298 420 290L520 244Q534 238 562 238H640",
          {
            part: "place",
          },
        ),
        text(110, 80, "sensor", { part: "sensor", tone: "action", at: "end" }),
        text(110, 205, "speed", { part: "speed", at: "end" }),
        text(110, 336, "place", { part: "place", at: "end" }),
        line(270, 36, 270, 390, { part: "stop", dashed: true, tone: "soft" }),
        line(390, 36, 390, 390, { part: "stop", dashed: true, tone: "soft" }),
        text(330, 398, "belt stops", { part: "stop", small: true }),
      ],
    },
    pump: {
      label:
        "The Simulink diagram of the watering system. The wish of 40 minus the measured water goes into a relay, then a gain for the pump. The sun is taken away in a second sum. An integrator collects the water. Its output goes back to the first sum.",
      draw: [
        box(4, 104, 66, 56, "40", { part: "wish" }),
        text(38, 80, "wish", { part: "wish", small: true }),
        wire(
          [
            [70, 132],
            [106, 132],
          ],
          { part: "wish" },
        ),
        sum(106, 132, "+-", { part: "compare", tone: "action" }),
        wire(
          [
            [150, 155],
            [184, 155],
          ],
          { part: "compare", tone: "action" },
        ),
        box(184, 115, 84, 80, [], { part: "relay" }),
        path("M196 180H232V130H256M220 180V130H232", { part: "relay" }),
        text(226, 92, "relay", { part: "relay" }),
        wire(
          [
            [268, 155],
            [300, 155],
          ],
          { part: "relay" },
        ),
        gain(300, 155, "P", { part: "gain" }),
        text(334, 92, "pump", { part: "gain" }),
        wire(
          [
            [390, 155],
            [424, 155],
          ],
          { part: "gain" },
        ),
        sum(424, 155, "+-", { part: "soil sun" }),
        box(290, 232, 84, 50, "sun", { part: "sun" }),
        wire(
          [
            [374, 257],
            [402, 257],
            [402, 201],
            [424, 201],
          ],
          { part: "sun" },
        ),
        wire(
          [
            [468, 178],
            [506, 178],
          ],
          { part: "soil" },
        ),
        integrator(506, 178, { part: "soil" }),
        text(538, 112, "soil", { part: "soil" }),
        wire(
          [
            [570, 178],
            [672, 178],
          ],
          { part: "soil" },
        ),
        text(640, 148, "water", { part: "soil", small: true }),
        dot(620, 178, { part: "back", tone: "action" }),
        wire(
          [
            [620, 178],
            [620, 340],
            [86, 340],
            [86, 178],
            [106, 178],
          ],
          { part: "back", tone: "action" },
        ),
      ],
    },
    settings: {
      head: ["Set this", "Why"],
      rows: [
        ["Stop time", "To see some full turns"],
        ["Pulse width", "In % of the period"],
        ["Start value", "The soil isn't at zero"],
        ["Max step size", "Small: a smooth curve"],
      ],
    },
    board: {
      points: [
        "**Switch:** the middle input decides",
        "**First order block:** nothing jumps",
        "**Integrator:** speed in, place out",
        "**Relay:** on and off at two limits",
        "**Feedback:** measure, compare, act",
        "**Settings:** stop time, start value",
      ],
    },
  },
  scenes: [
    {
      id: "belt",
      title: "A belt that stops for a box",
      lines: [
        {
          say: "Real machines decide. This belt runs until a sensor sees a box, and then it has to stop.",
          cue: "trace:sensor,stop,speed",
        },
        {
          say: "The switch block decides. If its middle input is big enough, the upper input goes through. If not, the lower one does.",
          cue: "belt:switch,sensor",
        },
        {
          say: "A pulse generator plays the sensor. It gives one or zero, so we put the threshold in the middle, at one half.",
          text: "A pulse generator plays the sensor. It gives 1 or 0, so we put the threshold in the middle, at 0.5.",
          cue: "belt:sensor",
        },
        {
          say: "Above we give the speed zero, and below the speed of the belt.",
          cue: "belt:values,switch",
        },
        {
          say: "A heavy belt can't jump to its speed. A first order block makes it start and stop smoothly.",
          cue: "belt:slow",
        },
        {
          say: "The integrator adds up the speed. So the scope shows how far the belt has moved.",
          cue: "trace:speed,place,stop",
        },
      ],
      stop: {
        question:
          "The threshold is 0.5, and the sensor gives 0.2. What goes through the switch?",
        choices: [
          "The upper input",
          "The lower input",
          "The sensor signal, 0.2",
          "Nothing at all",
        ],
        answer: 1,
        because:
          "0.2 is below the threshold, so the lower input goes through. The middle input only decides. It never goes to the output.",
      },
    },
    {
      id: "pump",
      title: "A pump that waters a field",
      lines: [
        {
          say: "Now we need feedback. The pump should run only when the soil is too dry.",
          cue: "pump:wish,back,compare",
        },
        {
          say: "The sum takes the wish minus the measured water. The result is the error. A big error means dry soil.",
          cue: "pump:compare,wish,back",
          formula: "e = \\text{wish} - \\text{water}",
        },
        {
          say: "The relay turns the error into on or off, and the gain is the strength of the pump.",
          cue: "pump:relay,gain",
        },
        {
          say: "The soil collects the water, so it is an integrator. The sun takes some away again.",
          cue: "pump:soil,sun",
        },
        {
          say: "The relay has two limits. It goes on when five percent are missing, and off when there are five too many.",
          text: "The relay has two limits. It goes on when 5% are missing, and off when there are 5% too many.",
          cue: "pump:relay",
        },
      ],
      stop: {
        question:
          "You set both limits of the relay to zero. What does the pump do?",
        choices: [
          "It never starts",
          "It runs all day",
          "It starts and stops all the time",
          "It waters twice as much",
        ],
        answer: 2,
        because:
          "One drop too little starts it, and one drop too much stops it. The gap between the limits gives it rest. This gap is called hysteresis.",
      },
    },
    {
      id: "settings",
      title: "Set it up right",
      lines: [
        {
          say: "If the scope looks strange, the blocks are often right, and the settings are wrong. Look at these first.",
          cue: "settings:2",
        },
        {
          say: "Give the integrator its start value. And if the curve has corners, make the max step size smaller.",
          cue: "settings:4",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "They point at a block, and you say why it is there. The switch decides with its middle input.",
          cue: "board:1",
        },
        {
          say: "The first order block stops a jump, and the integrator turns speed into place.",
          cue: "board:3",
        },
        {
          say: "The relay works at two limits, so the pump doesn't start every second.",
          cue: "board:4",
        },
        {
          say: "Feedback always goes in the same circle: measure, compare, act.",
          cue: "board:5",
        },
        {
          say: "And know your settings, above all the stop time and the start value.",
          cue: "board:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const speed = rand.of([0.2, 0.3, 0.5]);
    const period = rand.of([8, 10, 20]);
    const width = rand.of([25, 50]);
    const run = period * (1 - width / 100);
    const wish = rand.of([40, 50]);
    const low = rand.of([3, 5]);
    const flow = rand.of([4, 6]);
    return [
      number(
        `A pulse generator has a period of ${period} s and a width of ${width}%. For how many seconds of each period is it 1?`,
        (period * width) / 100,
        "s",
        `The width is a part of the period: $${width / 100} \\times ${period} = ${(period * width) / 100}$ s.`,
      ),
      number(
        `The belt runs at ${speed} m/s for ${run} s, and then it stands. How far does it move, without the slow start?`,
        Math.round(speed * run * 100) / 100,
        "m",
        `The integrator gives the area under the speed: $${speed} \\times ${run} = ${Math.round(speed * run * 100) / 100}$ m.`,
      ),
      number(
        `The wish is ${wish}%. The relay goes on when the error reaches ${low}%. At which water does the pump start?`,
        wish - low,
        "%",
        `The error is wish minus water. It is ${low} when the water is $${wish} - ${low} = ${wish - low}$%.`,
        1,
      ),
      sort(
        rand,
        "What does each block do?",
        {
          "Makes a signal": ["Constant", "Step", "Pulse generator"],
          Decides: ["Switch", "Relay"],
          "Changes a signal": ["Gain", "Integrator", "Transfer Fcn"],
        },
        "Sources stand at the left side of the diagram. Switch and relay choose. The others calculate.",
      ),
      order(
        rand,
        "Go around the feedback circle of the pump, from the measured water.",
        [
          "Measure the water in the soil",
          "Take it away from the wish",
          "Relay: on or off",
          "Pump gives water",
          "The soil collects it",
        ],
        "After the last step the water is measured again. So the circle never ends.",
      ),
      choice(
        rand,
        `The soil starts at 30%, but the scope starts at 0%. The pump gives ${flow}% an hour. What did you forget?`,
        [
          "The start value of the integrator",
          "The threshold of the switch",
          "The gain of the pump",
          "The name of the scope",
        ],
        "An integrator only adds. Without a start value, it adds from zero.",
      ),
    ];
  },
  viva: [
    {
      ask: "What is Simulink?",
      say: "A part of MATLAB where I build a system from blocks. It solves the equations over time and shows the signals.",
    },
    {
      ask: "How does the switch block work?",
      say: "It has three inputs. If the middle one reaches the threshold, the first input goes through, and if not, the third one does.",
    },
    {
      ask: "Why is there a transfer function behind the switch?",
      say: "A real belt has mass and can't jump to a new speed. The first order block gives it a time constant.",
    },
    {
      ask: "Why do you integrate the speed?",
      say: "To get the place. The integral of the speed over time is the distance.",
    },
    {
      ask: "What is the difference between a switch and a relay?",
      say: "A switch chooses between two inputs with one threshold. A relay gives on or off, and it has two limits, so it remembers its state.",
    },
    {
      ask: "What is hysteresis, and why do we want it here?",
      say: "On and off happen at different values. So the pump doesn't start and stop all the time.",
    },
    {
      ask: "What is the difference between open loop and closed loop?",
      say: "In open loop nobody looks at the output. In closed loop the output is measured and compared with the wish.",
    },
    {
      ask: "Why is the soil an integrator?",
      say: "It collects water. What comes in minus what goes out is added to what is already there.",
    },
    {
      ask: "What does the scope do?",
      say: "It draws a signal against time. With more inputs I can compare signals on one time axis.",
    },
    {
      ask: "What is the step size?",
      say: "The time between two calculated points. If it is too big, the curve gets rough and wrong. If it is very small, the run takes long.",
    },
    {
      ask: "What is Simscape?",
      say: "An addition to Simulink with real parts, like resistors, springs and motors. I join the parts, and it writes the equations itself.",
    },
  ],
};
export default lesson;
