import { arrow, box, dot, graph, line, path, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { tidy } from "./parts";

const plot = [80, 50, 540, 300] as [number, number, number, number];

/** The temperature of a motor over time, above the times that it works. */
function heating(works: [number, number][]) {
  const total = 12;
  const slow = 1.5;
  // The temperature at the start of every piece, so that the curve joins up.
  const pieces: { from: number; to: number; on: boolean; start: number }[] = [];
  let heat = 0;
  let time = 0;
  for (const [from, to] of [...works, [total, total] as [number, number]]) {
    for (const [end, on] of [
      [from, false],
      [to, true],
    ] as [number, boolean][]) {
      if (end <= time) continue;
      pieces.push({ from: time, to: end, on, start: heat });
      const left = Math.exp(-(end - time) / slow);
      heat = on ? 7 - (7 - heat) * left : heat * left;
      time = end;
    }
  }
  const at = (x: number) => {
    const piece = pieces.find(({ to }) => x <= to) ?? pieces[pieces.length - 1];
    const left = Math.exp(-(x - piece.from) / slow);
    return piece.on ? 7 - (7 - piece.start) * left : piece.start * left;
  };
  return [
    graph({
      at: [70, 40, 560, 240],
      x: [0, total],
      y: [0, 9],
      yName: "temperature",
      curves: [
        { f: at, part: "heat", tone: "action" as const },
        { f: () => 7.6, part: "limit", dashed: true },
      ],
    }),
    works.map(([from, to]) =>
      path(
        `M${70 + (from / total) * 560} 370v-44H${70 + (to / total) * 560}v44z`,
        { part: "load" },
      ),
    ),
    line(70, 370, 640, 370, { part: "load" }),
    text(590, 50, "limit", { part: "limit" }),
    text(580, 398, "time"),
    text(110, 398, "works", { part: "load" }),
  ];
}

const lesson: Lesson = {
  id: "drive-selection",
  course: "EEE 2287",
  title: "Electric drives: how to choose one",
  topics: [
    "Definition",
    "Analyzing drive systems",
    "Selection of drives",
    "Sizing of motor drives",
  ],
  asked:
    "Each final from 2020 to 2023 asked it once or twice, for 4 marks, and always in words. Class tests have not asked it so far.",
  recap: "write",
  stages: {
    system: {
      label:
        "The parts of a drive. Power goes from the supply through the converter and the motor to the load. A sensor on the shaft tells the controller the speed, and the controller corrects the converter.",
      draw: [
        text(46, 76, "supply", { part: "converter" }),
        arrow(10, 120, 98, 120, { part: "converter" }),
        box(102, 75, 160, 90, "Converter", { part: "converter" }),
        arrow(265, 120, 318, 120, { part: "converter" }),
        box(322, 75, 130, 90, "Motor", { part: "motor" }),
        line(452, 120, 546, 120, { part: "motor load" }),
        box(546, 75, 120, 90, "Load", { part: "load" }),
        dot(499, 120, { part: "sensor" }),
        arrow(499, 122, 499, 266, { part: "sensor" }),
        box(424, 270, 150, 90, "Sensor", { part: "sensor" }),
        arrow(420, 315, 270, 315, { part: "sensor controller" }),
        box(98, 270, 168, 90, "Controller", { part: "controller" }),
        arrow(182, 266, 182, 170, { part: "controller" }),
        path("M12 120H98M265 120H316M455 120H545", {
          part: "flow",
          only: true,
          moves: true,
        }),
      ],
    },
    loads: {
      label:
        "Torque of a load against speed. For a crane it is the same at every speed. For a fan it grows with the square of the speed.",
      draw: [
        graph({
          at: plot,
          x: [0, 10],
          y: [0, 10],
          xName: "speed",
          yName: "torque",
          curves: [
            { f: () => 6.4, part: "constant", to: 9.6 },
            {
              f: (x) => 0.09 * x * x,
              part: "fan",
              tone: "action",
              to: 9.6,
            },
          ],
        }),
        text(200, 128, "crane", { part: "constant" }),
        text(380, 306, "fan", { part: "fan", tone: "action" }),
      ],
    },
    start: {
      label:
        "The torque of the motor falls with speed, the torque of the load rises. The space between them speeds the motor up. Where they meet, the speed is steady.",
      draw: [
        graph({
          at: plot,
          x: [0, 10],
          y: [0, 10],
          xName: "speed",
          yName: "torque",
          curves: [
            {
              f: (x) => 9 - 0.06 * x * x,
              part: "motor",
              tone: "action",
              to: 9.6,
            },
            { f: (x) => 1 + 0.045 * x * x, part: "load", to: 9.6 },
          ],
        }),
        text(400, 92, "motor", { part: "motor", tone: "action" }),
        text(420, 310, "load", { part: "load" }),
        arrow(242, 300, 242, 104, { part: "extra", tone: "action" }),
        arrow(242, 110, 242, 304, { part: "extra", tone: "action" }),
        text(262, 205, "left over", {
          part: "extra",
          tone: "action",
          at: "start",
        }),
        dot(551, 217, { part: "meet", tone: "action" }),
        line(551, 217, 551, 350, { part: "meet", dashed: true }),
        text(570, 156, "steady", { part: "meet" }),
      ],
    },
    steady: {
      label:
        "Continuous duty. The motor works all the time, and its temperature rises to one steady value below the limit.",
      draw: heating([[0, 12]]),
    },
    short: {
      label:
        "Short time duty. The motor works once, stops before it is hot, and cools down completely.",
      draw: heating([[0, 2.2]]),
    },
    pulse: {
      label:
        "Intermittent duty. The motor works and rests again and again, so its temperature goes up and down.",
      draw: heating([
        [0, 1.6],
        [2.8, 4.4],
        [5.6, 7.2],
        [8.4, 10],
      ]),
    },
    cycle: {
      label:
        "The torque of one cycle. 60 newton metres for 10 seconds, 30 for 20 seconds, then 30 seconds of rest. The RMS value is 30.",
      draw: [
        graph({
          at: [90, 50, 520, 280],
          x: [0, 60],
          y: [0, 75],
          yName: "torque (N·m)",
          xMarks: [10, 30, [60, "60 s"]],
          yMarks: [30, 60],
        }),
        path("M90 330V106H176.7V218H350V330", { part: "torque" }),
        path("M90 218H610", { part: "rms", tone: "action", dashed: true }),
        text(500, 186, "RMS", { part: "rms", tone: "action" }),
        text(230, 104, "highest", { part: "peak", only: true, at: "start" }),
        arrow(224, 104, 182, 106, { part: "peak", only: true }),
        text(480, 292, "rest", { part: "torque" }),
      ],
    },
    write: {
      head: ["Look at", "What counts"],
      rows: [
        ["Load", "Torque, also at the start"],
        ["Speed", "Range, exact, both ways"],
        ["Duty", "On and off, RMS torque"],
        ["Supply", "AC or DC, how many volts"],
        ["Place", "Dust, water, heat, gas"],
        ["Cost", "Price, energy, upkeep"],
      ],
    },
  },
  scenes: [
    {
      id: "system",
      title: "What a drive is",
      lines: [
        {
          say: "An electromechanical system joins electrical and mechanical parts. A lift, a washing machine and a robot arm all turn electricity into motion.",
          cue: "system",
        },
        {
          say: "The electric drive is the part that makes this motion, and keeps it under control. At its heart is the motor, with its load.",
          cue: "system:motor,load",
        },
        {
          say: "The converter takes power from the supply, and gives the motor the voltage and the frequency that it needs.",
          cue: "system:converter",
        },
        {
          say: "A sensor measures the speed. The controller compares it with the speed we want, and corrects the converter.",
          cue: "system:sensor,controller",
        },
        {
          say: "This is why drives matter in mechatronics. A machine tool, a conveyor or an electric car has to move exactly as it is told.",
          cue: "system:flow,converter,motor,load",
        },
      ],
    },
    {
      id: "load",
      title: "Ask the load first",
      lines: [
        {
          say: "To choose a drive, start at the load. It decides how much torque is needed at each speed.",
          cue: "loads",
        },
        {
          say: "A crane or a full conveyor needs the same torque at every speed, and all of it from the very first moment.",
          cue: "loads:constant",
          formula: "T_L = \\text{constant}",
        },
        {
          say: "A fan or a pump needs little torque when it is slow. The torque grows with the square of the speed.",
          cue: "loads:fan",
          formula: "T_L \\propto N^2",
        },
        {
          say: "The motor has to give more torque than the load takes. What is left over speeds it up.",
          cue: "start:motor,load,extra",
          formula: "T_m - T_L = J\\dfrac{d\\omega}{dt}",
        },
        {
          say: "Where the two curves meet, nothing is left over. The speed stays there.",
          cue: "start:motor,load,meet",
          formula: "T_m = T_L",
        },
      ],
      stop: {
        question: "Which machine needs a high torque from the first moment?",
        choices: [
          "A ceiling fan",
          "A crane with a full hook",
          "A water pump",
          "A small blower",
        ],
        answer: 1,
        because:
          "The crane carries the whole weight before it even moves. In a fan, a pump or a blower the torque starts near zero and grows with the speed.",
      },
    },
    {
      id: "duty",
      title: "How long it works",
      lines: [
        {
          say: "Heat is what limits a motor. So ask how long it works, and how long it rests.",
          cue: "steady:limit",
        },
        {
          say: "A fan runs for hours. Its temperature rises, and then stays at one value. This is continuous duty.",
          cue: "steady:heat,load",
        },
        {
          say: "The motor of a gate runs for a short time, and then cools down completely. This is short time duty.",
          cue: "short:heat,load",
        },
        {
          say: "A crane works and rests again and again, and never cools down completely. This is intermittent duty.",
          cue: "pulse:heat,load",
        },
      ],
    },
    {
      id: "size",
      title: "How big it has to be",
      lines: [
        {
          say: "Power is torque times speed. But which torque do you take, when it changes all the time?",
          cue: "cycle:torque",
          formula: "P = \\dfrac{2\\pi NT}{60}",
        },
        {
          say: "Heat goes with the square of the torque. So square each torque, take the mean over the whole cycle, and then the root.",
          cue: "cycle:torque",
          formula:
            "T_{rms} = \\sqrt{\\dfrac{T_1^2t_1 + T_2^2t_2}{\\text{whole cycle}}}",
        },
        {
          say: "Here that gives thirty newton metres. The plain mean is only twenty, and a motor for twenty would get too hot.",
          text: "Here that gives 30 N·m. The plain mean is only 20 N·m, and a motor for 20 would get too hot.",
          cue: "cycle:rms",
        },
        {
          say: "Take the next bigger standard size. Then check that it can also give the highest torque for a moment.",
          cue: "cycle:peak,torque",
        },
      ],
      stop: {
        question: "A load needs 40 N·m at 1500 rpm. How much power is that?",
        choices: ["1 kW", "6.3 kW", "60 kW", "3.1 kW"],
        answer: 1,
        because:
          "$2\\pi \\times 1500 \\times 40/60 = 6283$ W. Without the $2\\pi$ you would get 1 kW, because revolutions are not radians.",
      },
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "When a question asks how to select a drive, begin with the load: its torque at each speed, and at the start.",
          cue: "write:1",
        },
        {
          say: "Then the speed. How wide is its range, and does the machine have to turn back or brake?",
          cue: "write:2",
        },
        {
          say: "Then the duty, and the size that comes from the R M S torque.",
          text: "Then the duty, and the size that comes from the RMS torque.",
          cue: "write:3",
        },
        {
          say: "Then the supply and the place. Where there is dust, water or gas, the motor has to be closed and must not spark.",
          cue: "write:5",
        },
        {
          say: "Last, the cost: the price, the energy and the upkeep. Give a small example for each point.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const speed = rand.of([960, 1440, 1450, 2900]);
    const torque = rand.of([20, 25, 50, 80]);
    const high = rand.of([40, 50, 60, 80]);
    const low = rand.of([10, 20, 30]);
    const rest = rand.of([10, 20, 30]);
    const cycle = 30 + rest;
    const squares = high * high * 10 + low * low * 20;
    const rms = Math.sqrt(squares / cycle);
    return [
      sort(
        rand,
        "How does the torque of each load change with speed?",
        {
          "The same": ["A hoist", "A full belt conveyor"],
          "Grows with $N^2$": ["A ceiling fan", "A centrifugal pump"],
        },
        "Lifting and dragging need the same force at every speed. Air and water push back harder when they are moved faster.",
      ),
      number(
        `A load needs ${torque} N·m at ${speed} rpm. How much power is that, in watts?`,
        (2 * Math.PI * speed * torque) / 60,
        "W",
        `$P = 2\\pi NT/60 = 2\\pi \\times ${speed} \\times ${torque}/60 = ${tidy((2 * Math.PI * speed * torque) / 60, 0)}$ W.`,
      ),
      choice(
        rand,
        "A motor opens the gate of a canal for five minutes in the morning. Then it rests until the evening. Which duty is that?",
        [
          "Short time duty",
          "Continuous duty",
          "Intermittent duty",
          "Impact duty",
        ],
        "It stops before it reaches a steady temperature, and the rest is long enough to cool down completely.",
      ),
      number(
        `In each cycle a motor gives ${high} N·m for 10 s, then ${low} N·m for 20 s, and then rests for ${rest} s. What is its RMS torque?`,
        rms,
        "N·m",
        `$\\sqrt{(${high}^2 \\times 10 + ${low}^2 \\times 20)/${cycle}} = ${tidy(rms)}$ N·m. The rest counts in the time, but adds nothing on top.`,
      ),
      choice(
        rand,
        "A flour mill is full of dust that can burn. Which motor is the best choice?",
        [
          "A closed induction motor, because it makes no sparks",
          "An open brushed DC motor, because air cools it well",
          "A universal motor, because it runs on AC and DC",
          "A DC series motor, because its torque is high",
        ],
        "Brushes spark on a commutator, and one spark can light the dust. A cage induction motor has neither.",
      ),
      order(
        rand,
        "You have to choose a motor. Put the steps in order.",
        [
          "Find the torque of the load over one cycle",
          "Work out the RMS torque",
          "Turn it into power with the speed",
          "Take the next bigger standard size",
          "Check the start and the highest torque",
        ],
        "Heat sets the size, so the RMS torque of the whole cycle decides. The start and the highest torque are only checked at the end.",
      ),
    ];
  },
  written: [
    () => ({
      ask: "A factory needs a drive for a crane that lifts steel plates. What is an electric drive? Discuss the points that decide which drive is right for this crane.",
      guide: [
        [
          1,
          "A drive is the converter, motor, controller and sensor that move a load and control its speed, torque and direction. A block diagram earns this mark easily",
        ],
        [
          1,
          "Load: the same torque at every speed, and the full torque from standstill",
        ],
        [1, "Speed: slow and exact, in both directions, with braking"],
        [
          0.5,
          "Duty: intermittent, so the size comes from the RMS torque of a cycle",
        ],
        [
          0.5,
          "Supply, place and cost: what the factory has, dust and heat, price and upkeep",
        ],
      ],
    }),
    (rand) => {
      const high = rand.of([60, 70, 80]);
      const low = rand.of([20, 30]);
      const rms = Math.sqrt((high * high * 6 + low * low * 24) / 60);
      const power = (2 * Math.PI * 1440 * rms) / 60;
      const size = [2.2, 3, 4, 5.5, 7.5, 11].find((one) => one * 1000 > power)!;
      return {
        ask: `A motor runs at 1440 rpm. In each cycle of 60 s it gives ${high} N·m for 6 s and ${low} N·m for 24 s, and rests for the other 30 s. Choose its size from 2.2, 3, 4, 5.5, 7.5 and 11 kW, and say what else has to be checked.`,
        guide: [
          [
            2,
            `$T_{rms} = \\sqrt{(${high}^2 \\times 6 + ${low}^2 \\times 24)/60} = ${tidy(rms)}$ N·m`,
          ],
          [
            1,
            `$P = 2\\pi \\times 1440 \\times ${tidy(rms)}/60 = ${tidy(power / 1000, 2)}$ kW, so take ${size} kW`,
          ],
          [
            1,
            `It must also give ${high} N·m for 6 s, and start against the load`,
          ],
        ],
      };
    },
  ],
  past: {
    test: [],
    final: [
      "1aaac545-b4f0-4ec4-a43e-006165674c0e",
      "6140db40-08b8-4f79-891a-fdfdc6490247",
      "6a576c50-3ce7-4d4b-bd12-6700a52009cd",
      "2550f886-8495-483c-84fb-ed8e6ad9b9e7",
    ],
  },
};
export default lesson;
