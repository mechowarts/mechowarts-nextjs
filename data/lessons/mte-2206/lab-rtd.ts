import {
  arrow,
  box,
  circle,
  dot,
  graph,
  line,
  path,
  placeIn,
  resistor,
  text,
  type Look,
} from "@/lib/lessons/draw";
import { choice, number, order } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { tidy } from "./parts";

const axes = {
  at: [120, 40, 480, 290] as [number, number, number, number],
  x: [0, 80] as [number, number],
  y: [95, 135] as [number, number],
};
const place = placeIn(axes);
const model = (t: number) => 100 + 0.385 * t;
/** A row of readings, as they come from the bench. */
const readings = (f: (t: number) => number, look?: Look) =>
  [36, 44, 52, 60, 68].map((t) => dot(...place(t, f(t)), look));

const lesson: Lesson = {
  id: "lab-rtd",
  course: "MTE 2206",
  title: "Platinum RTD: resistance against temperature",
  topics: ["Characteristics of a platinum RTD transducer"],
  asked:
    "Every series did this in one lab class, among the first two. The lab quiz and the viva ask what Pt100 means, the equation, and why the current is 1 mA.",
  recap: "board",
  stages: {
    sensor: {
      label:
        "A platinum RTD. A rod of ceramic carries a thin film of platinum, cut into a spiral, with a gold contact at each end.",
      draw: [
        path("M130 150h420v120h-420z", { part: "rod" }),
        path("M130 150h50v120h-50zM500 150h50v120h-50z", {
          part: "gold",
          fill: true,
        }),
        path(
          "M200 268L240 152M240 268L280 152M280 268L320 152M320 268L360 152M360 268L400 152M400 268L440 152M440 268L480 152",
          { part: "film", tone: "action" },
        ),
        line(40, 210, 130, 210, { part: "gold" }),
        line(550, 210, 640, 210, { part: "gold" }),
        text(340, 105, "platinum film", { part: "film", tone: "action" }),
        text(340, 315, "ceramic", { part: "rod" }),
        text(155, 315, "gold", { part: "gold" }),
      ],
    },
    ideal: {
      label:
        "Resistance against temperature is a straight line. It starts at 100 ohms at zero degrees.",
      draw: [
        graph({
          ...axes,
          xName: "°C",
          yName: "Ω",
          xMarks: [20, 40, 60],
          yMarks: [100, 120],
          curves: [{ f: model, part: "line", tone: "action" }],
        }),
        dot(...place(0, 100), { part: "start" }),
        text(200, 312, "Pt100", { part: "start" }),
      ],
    },
    rig: {
      label:
        "Plus 5 volts feeds a slider of 10 kilohms, then the RTD, down to 0 volts. A voltmeter sits across the RTD. In the same small box are a heater on 12 volts and a second sensor called INT.",
      draw: [
        text(200, 14, "+5 V", { part: "feed" }),
        line(200, 34, 200, 50, { part: "feed" }),
        resistor(200, 50, 130, "10 kΩ", { down: true, part: "feed" }),
        line(200, 180, 200, 235, { part: "feed rtd" }),
        resistor(200, 235, 120, "", { down: true, part: "rtd" }),
        text(228, 295, "RTD", { at: "start", part: "rtd" }),
        line(200, 355, 200, 400, { part: "rtd feed" }),
        text(222, 398, "0 V", { at: "start", part: "feed" }),
        arrow(170, 65, 170, 165, { part: "current", tone: "action" }),
        text(152, 115, "1 mA", {
          at: "end",
          part: "current",
          tone: "action",
        }),
        path("M200 215H75V265M75 325V375H200", { part: "meter" }),
        circle(75, 295, 30, "V", { part: "meter" }),
        path("M150 228h510v134h-510z", { dashed: true, part: "box" }),
        resistor(370, 235, 120, "heater", { down: true, part: "heater" }),
        line(370, 160, 370, 235, { part: "heater" }),
        text(370, 140, "+12 V", { part: "heater" }),
        box(540, 255, 100, 80, "INT", { part: "int" }),
      ],
    },
    steps: {
      steps: [
        "Slider to the middle, then supply on",
        "Read INT, and find the temperature $t$",
        "Set the RTD to $100 + 0.385t$ mV",
        "Connect +12 V to the heater",
        "Each minute, write down both readings",
      ],
    },
    slope: {
      label:
        "The line of the readings. Two points far apart on it give the slope.",
      draw: [
        graph({
          ...axes,
          xName: "°C",
          yName: "Ω",
          curves: [{ f: model, from: 30, to: 75, part: "line" }],
        }),
        readings(model, { part: "line" }),
        path(
          `M${place(36, model(36)).join(" ")}H${place(68, 100)[0]}V${place(68, model(68))[1]}`,
          { part: "two", dashed: true, tone: "action" },
        ),
        text(430, 250, "Δt", { part: "two", tone: "action" }),
        text(545, 200, "ΔR", { part: "two", tone: "action", at: "start" }),
      ],
    },
    offset: {
      label:
        "Two lines with nearly the same slope. The measured one lies a few ohms below the calculated one.",
      draw: [
        graph({
          ...axes,
          xName: "°C",
          yName: "Ω",
          curves: [
            { f: model, from: 25, to: 75, part: "model", dashed: true },
            {
              f: (t) => 0.93 * model(t),
              from: 30,
              to: 75,
              part: "bench",
              tone: "action",
            },
          ],
        }),
        readings((t) => 0.93 * model(t), { part: "bench", tone: "action" }),
        text(330, 110, "calculated", { part: "model" }),
        text(500, 260, "measured", { part: "bench", tone: "action" }),
      ],
    },
    board: {
      points: [
        "Pt100: 100 Ω at 0 °C, then 0.385 Ω more for each °C",
        "With 1 mA, the mV on the meter are the Ω",
        "INT × 100 gives kelvin. Take away 273",
        "Set the first reading for the true temperature",
        "A straight line. Its slope is the sensitivity",
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "What we do and why",
      lines: [
        {
          say: "The resistance of platinum grows when it gets hot. So we can find a temperature by measuring a resistance.",
          cue: "sensor:film",
        },
        {
          say: "On our trainer it is a thin film on a ceramic rod. A laser cut it into a spiral, until it had the right resistance.",
          cue: "sensor:rod,gold,film",
        },
        {
          say: "That is one hundred ohms at zero degrees. Pt is platinum, so the sensor is called Pt one hundred.",
          text: "That is 100 ohms at 0 °C. Pt is platinum, so the sensor is called Pt100.",
          cue: "ideal:start",
        },
        {
          say: "Each degree adds a little more than a third of an ohm. In this lab we heat the sensor, and check that line.",
          cue: "ideal:line",
          formula: "R_t = R_0 + 0.385\\,t",
        },
      ],
    },
    {
      id: "circuit",
      title: "The circuit",
      lines: [
        {
          say: "A voltage is easy to read. So we send a small current through the RTD, and put a voltmeter across it.",
          cue: "rig:rtd,meter",
        },
        {
          say: "The slider in front of it has thousands of ohms. When the RTD changes by a few ohms, the current hardly changes.",
          cue: "rig:feed,current",
        },
        {
          say: "At one milliamp, the meter shows as many millivolts as the RTD has ohms. So we read the resistance straight off.",
          cue: "rig:current,rtd,meter",
          formula: "V = 1\\,\\text{mA} \\times R_t",
        },
        {
          say: "In the same box sits a second sensor, marked I N T. It gives ten millivolts for each kelvin, and tells us the true temperature.",
          text: "In the same box sits a second sensor, marked INT. It gives 10 mV for each kelvin, and tells us the true temperature.",
          cue: "rig:int,box",
          formula: "t = 100\\,V_{INT} - 273",
        },
      ],
      stop: {
        question: "INT shows 3.03 V. How warm is it?",
        choices: ["303 °C", "3.03 °C", "30 °C", "57 °C"],
        answer: 2,
        because:
          "3.03 V times 100 is 303 K. Take away 273, and it is 30 °C. Many students forget the last step.",
      },
    },
    {
      id: "bench",
      title: "On the bench",
      lines: [
        {
          say: "Put the slider in the middle, wire the circuit, and switch the supply on.",
          cue: "steps:1",
        },
        {
          say: "Read I N T first, and work out the temperature.",
          text: "Read INT first, and work out the temperature.",
          cue: "steps:2",
        },
        {
          say: "Calculate what the RTD should have at that temperature. Then move the slider until the meter shows that many millivolts.",
          cue: "steps:3",
        },
        {
          say: "The manual says one hundred and eight millivolts. That is only right for a sensor at twenty degrees.",
          cue: "steps:3",
          formula: "100 + 0.385 \\times 20 \\approx 108",
        },
        {
          say: "Now don't touch the slider again. Connect the heater, and write down both readings every minute, for ten minutes.",
          cue: "steps:5",
        },
      ],
    },
    {
      id: "read",
      title: "Read and calculate",
      lines: [
        {
          say: "Plot the resistance against the temperature, and draw one straight line through the points.",
          cue: "slope:line",
        },
        {
          say: "Its slope is the sensitivity. Take two points on the line that are far apart.",
          cue: "slope:two",
          formula:
            "S = \\dfrac{\\Delta R}{\\Delta t} \\approx 0.385\\ \\Omega/^\\circ\\text{C}",
        },
        {
          say: "Divide it by the resistance at zero degrees, and you have the temperature coefficient, alpha.",
          cue: "slope:two,line",
          formula:
            "\\alpha = \\dfrac{S}{R_0} = 0.00385\\ \\text{per}\\ ^\\circ\\text{C}",
        },
      ],
      stop: {
        question:
          "The line goes from 112 Ω at 30 °C to 127.2 Ω at 70 °C. What is the sensitivity?",
        choices: ["1.82 Ω/°C", "0.38 Ω/°C", "2.63 Ω/°C", "0.0038 Ω/°C"],
        answer: 1,
        because:
          "15.2 Ω over 40 °C is 0.38 Ω for each degree. Use the change of both. 127.2 over 70 is no slope.",
      },
    },
    {
      id: "wrong",
      title: "What goes wrong",
      lines: [
        {
          say: "Often the measured line runs next to the calculated one, but a few ohms too low.",
          cue: "offset:bench,model",
        },
        {
          say: "Then the first setting was wrong. The trainer was already warm, but it was set for a cold room.",
          cue: "offset:bench",
        },
        {
          say: "Never raise the current to get a bigger reading. It would heat the RTD from inside. That is called self heating.",
          cue: "rig:current,rtd",
          formula: "P = I^2R_t",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Know your sensor: a hundred ohms at zero degrees, and zero point three eight five ohms more for each degree.",
          cue: "board:1",
        },
        {
          say: "Know the trick with one milliamp, and how I N T becomes degrees.",
          text: "Know the trick with 1 mA, and how INT becomes degrees.",
          cue: "board:3",
        },
        {
          say: "Say how you set the first reading, and why. Then show the straight line, and its slope.",
          cue: "board:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const t0 = rand.of([25, 30, 35, 40]);
    const t1 = rand.of([50, 60, 70]);
    const rise = rand.of([14.8, 15.2, 15.6, 16]);
    const bench = rand.of([118, 119, 120, 121]);
    const at = 60;
    return [
      number(
        `The meter at INT shows ${((t0 + 273) / 100).toFixed(2)} V. What is the temperature in °C?`,
        t0,
        "°C",
        `$100 \\times ${((t0 + 273) / 100).toFixed(2)} = ${t0 + 273}$ K. Then $${t0 + 273} - 273 = ${t0}$ °C.`,
      ),
      number(
        `What resistance should a Pt100 have at ${t1} °C?`,
        100 + 0.385 * t1,
        "Ω",
        `$100 + 0.385 \\times ${t1} = ${tidy(100 + 0.385 * t1)}$ Ω.`,
        0.5,
      ),
      order(
        rand,
        "Put the steps on the bench in order.",
        [
          "Put the slider in the middle and switch on",
          "Read INT and work out the temperature",
          "Set the RTD voltage for that temperature",
          "Connect the heater to +12 V",
          "Write down both readings each minute",
        ],
        "The RTD is set before the heater is on. Once it heats up, the temperature runs away while you turn the slider.",
      ),
      number(
        `Between 30 °C and 70 °C the RTD goes up by ${rise} Ω. What is its sensitivity in Ω/°C?`,
        rise / 40,
        "Ω/°C",
        `$${rise} / 40 = ${tidy(rise / 40, 3)}$ Ω for each degree. The book says 0.385.`,
      ),
      number(
        `At ${at} °C you read ${bench} Ω. The equation gives ${tidy(model(at))} Ω. How big is the error in percent of the calculated value? Leave out the sign.`,
        ((model(at) - bench) / model(at)) * 100,
        "%",
        `The gap is $${tidy(model(at))} - ${bench} = ${tidy(model(at) - bench)}$ Ω. Divided by ${tidy(model(at))} that is ${tidy(((model(at) - bench) / model(at)) * 100)}%.`,
        3,
      ),
      choice(
        rand,
        "All your readings lie about 8 Ω under the calculated line, but the slope is nearly right. What happened?",
        [
          "The first voltage was set for a colder room than it was",
          "The heater got less than 12 V",
          "The RTD is broken, so take a new one",
          "The readings were taken too often",
        ],
        "The heater only changes how fast it warms up. A wrong first setting changes the current, and with it every reading.",
      ),
    ];
  },
  viva: [
    {
      ask: "What does Pt100 mean?",
      say: "Pt is platinum, and its resistance is 100 ohms at 0 °C.",
    },
    {
      ask: "What does RTD stand for, and how does it work?",
      say: "Resistance temperature detector. The resistance of its metal grows as it gets hotter, so the resistance tells the temperature.",
    },
    {
      ask: "Write the equation of the RTD.",
      say: "$R_t = R_0(1 + \\alpha t)$. For our Pt100 that is $100 + 0.385t$ ohms.",
    },
    {
      ask: "What is the difference between the sensitivity and $\\alpha$?",
      say: "The sensitivity is 0.385 ohms per degree. $\\alpha$ is that divided by $R_0$, so it is 0.00385 per degree.",
    },
    {
      ask: "Why do we use platinum?",
      say: "Its resistance changes almost in a straight line, it stays the same over the years, and it doesn’t rust.",
    },
    {
      ask: "Why is the current only 1 mA?",
      say: "Then the millivolts are equal to the ohms. And the current is too small to heat the sensor itself.",
    },
    {
      ask: "Why is there a large resistance in series with the RTD?",
      say: "It keeps the current nearly constant. A few ohms more in the RTD are nothing next to several thousand.",
    },
    {
      ask: "Why did you set 108 mV at the start?",
      say: "A Pt100 has about 108 ohms at 20 °C. If the sensor is warmer than that, I calculate the value again and set that one.",
    },
    {
      ask: "Is an RTD of the type PTC or NTC? And a thermistor?",
      say: "An RTD is PTC: its resistance rises with the temperature. Most thermistors are NTC, so theirs falls.",
    },
    {
      ask: "When would you take a thermocouple instead of an RTD?",
      say: "For very high temperatures, such as in a furnace. An RTD is more exact, but it is used up to about 600 °C.",
    },
    {
      ask: "How do long wires disturb an RTD, and what helps?",
      say: "Their own resistance adds to the RTD, and it reads too hot. A three wire or four wire connection takes it out.",
    },
  ],
};
export default lesson;
