import {
  arrow,
  box,
  circle,
  graph,
  line,
  path,
  text,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { machine, pot, tidy } from "./parts";

const lesson: Lesson = {
  id: "lab-servo",
  course: "EEE 2288",
  title: "Servo motor and servo drive",
  topics: [
    "Servo motor with a servo drive and digital input keys",
    "Servo motor with a servo drive and an external speed reference",
  ],
  asked:
    "The last three series controlled the servo with digital inputs. The 21 and 22 series also gave it an external speed. The lab quiz asks for the codes P385, P121 and P232, and for the job of each input.",
  recap: "board",
  stages: {
    loop: {
      label:
        "A closed loop. The drive compares the speed we want with the measured one and corrects the motor.",
      draw: [
        text(48, 170, "want", { part: "want" }),
        arrow(85, 170, 136, 170, { part: "want" }),
        circle(168, 170, 28, [], { part: "sum" }),
        text(168, 170, "−", { part: "sum" }),
        arrow(196, 170, 246, 170, { part: "drive" }),
        box(250, 125, 130, 90, "drive", { part: "drive" }),
        arrow(380, 170, 436, 170, { part: "motor" }),
        box(440, 125, 130, 90, "motor", { part: "motor" }),
        line(570, 170, 650, 170, { part: "motor" }),
        path("M620 170V315H440", { part: "back" }),
        box(300, 270, 140, 90, "sensor", { part: "back", tone: "action" }),
        path("M300 315H168V204m-8 14l8 -14l8 14", { part: "back" }),
        path("M620 180V315H446M294 315H168V205", {
          part: "back",
          only: true,
          moves: true,
        }),
      ],
    },
    nested: {
      label:
        "Three loops, one inside the other. Position is outside, speed is in the middle, current is inside.",
      draw: [
        box(40, 30, 600, 360, [], { part: "position" }),
        text(340, 64, "position: where", { part: "position" }),
        box(110, 100, 460, 250, [], { part: "speed" }),
        text(340, 134, "speed: how fast", { part: "speed" }),
        box(180, 175, 320, 130, ["current:", "how strong"], {
          part: "current",
          tone: "action",
        }),
      ],
    },
    rig: {
      label:
        "The trainer. The supply goes through a breaker into the drive, and from there to the motor. A thin cable brings the shaft position back. Switches and a knob are at the inputs of the drive.",
      draw: [
        [60, 80, 100].map((y) => line(15, y, 50, y, { part: "supply" })),
        box(50, 45, 130, 90, "breaker", { part: "supply" }),
        [70, 90, 110].map((y) => line(180, y, 250, y, { part: "supply" })),
        box(250, 30, 170, 220, [], { part: "drive" }),
        text(335, 60, "drive", { part: "drive" }),
        box(280, 85, 110, 55, "1000", { part: "keypad", tone: "action" }),
        [290, 325, 360].map((x) =>
          path(`M${x} 158h20v20h-20z`, { part: "keypad" }),
        ),
        machine(510, 50, 110, 100, "M", { part: "motor" }),
        [80, 95, 110].map((y) => line(420, y, 510, y, { part: "power" })),
        path("M565 166V215H420", {
          part: "back",
          dashed: true,
          tone: "action",
        }),
        text(560, 245, "resolver", { part: "back", tone: "action" }),
        [270, 310, 350, 390].map((x, i) => [
          path(`M${x} 250V290M${x} 290l14 34M${x} 334v14`, {
            part: "switches",
          }),
          text(x, 372, String(i + 1), { part: "switches", small: true }),
        ]),
        text(485, 330, "inputs", { part: "switches" }),
        pot(90, 210, 140, { part: "knob" }),
        path("M140 280H200V225H250", { part: "knob" }),
        text(90, 385, "speed knob", { part: "knob" }),
      ],
    },
    codes: {
      head: ["Code", "Value", "What it sets"],
      rows: [
        ["P000", "5", "Opens the settings"],
        ["P385", "6", "Which motor it is"],
        ["P121", "1000", "Speed in rpm"],
        ["P100", "500", "Ramp up in ms/krpm"],
        ["P101", "500", "Ramp down, same unit"],
        ["P232", "2", "Speed from outside"],
      ],
    },
    inputs: {
      head: ["Input", "Its job"],
      rows: [
        ["DI1", "Enable: motor under control"],
        ["DI2", "Direction of rotation"],
        ["DI3", "Stop"],
        ["DI4", "Forward or reverse"],
      ],
    },
    ramp: {
      label:
        "Speed against time. With 500 milliseconds per thousand rpm, the motor reaches 1000 rpm after half a second.",
      draw: [
        graph({
          at: [110, 50, 500, 270],
          x: [0, 1100],
          y: [0, 1200],
          xName: "ms",
          yName: "rpm",
          xMarks: [200, 500],
          yMarks: [400, 1000],
          curves: [
            { f: (t) => 2 * t, to: 500, part: "full" },
            { f: () => 1000, from: 500, part: "full" },
            { f: (t) => 2 * t, to: 200, part: "small", tone: "action" },
            { f: () => 400, from: 200, part: "small", tone: "action" },
          ],
        }),
        path("M337 320V95", { part: "full", dashed: true }),
      ],
    },
    steps: {
      steps: [
        "All cables in, then breaker on",
        "P000 = 5, P385 = 6 for our motor",
        "Speed P121, ramps P100 and P101",
        "Enable with input 1, then try the others",
        "P232 = 2, P234 = 20: use the knob",
        "Disable, breaker off, wait 10 min, then unplug",
      ],
    },
    board: {
      points: [
        "Motor, sensor and drive in one loop",
        "Three loops: current, speed, position",
        "P385 motor, P121 speed, P100 ramp",
        "Input 1 enables the motor",
        "$t = P100 \\times n/1000$ in ms",
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "What we do and why",
      lines: [
        {
          say: "A normal motor just turns, and nobody checks how far. The arm of a robot needs more: the right speed, and the right place.",
          cue: "loop:motor",
        },
        {
          say: "A servo measures itself all the time. A sensor on the shaft tells the drive where it is, and how fast it turns.",
          cue: "loop:back,motor",
        },
        {
          say: "The drive compares this with what we want, and corrects the current at once. This is a closed loop.",
          cue: "loop:want,sum,drive",
          formula: "\\text{error} = \\text{wanted} - \\text{measured}",
        },
        {
          say: "Inside there are three loops: current for the torque, then speed, then position. The current loop is the fastest.",
          cue: "nested:current,speed,position",
        },
      ],
    },
    {
      id: "rig",
      title: "The trainer",
      lines: [
        {
          say: "Three phase AC goes through a breaker into the drive. The motor is a synchronous motor with magnets in its rotor.",
          cue: "rig:supply,drive,motor",
        },
        {
          say: "Two cables join motor and drive. One carries the power. The other comes back from the resolver, the sensor on the shaft.",
          cue: "rig:power,back",
        },
        {
          say: "Four digital inputs have switches. Each one gets a job: enable, direction, stop, and forward or reverse.",
          cue: "inputs:4",
        },
      ],
      stop: {
        question:
          "The resolver cable falls off while the motor runs. What does a good drive do?",
        choices: [
          "It runs on at the same speed, because the power is still there",
          "It changes the direction",
          "It stops with a fault, because it can’t see the shaft any more",
          "It only loses the position, and the speed stays right",
        ],
        answer: 2,
        because:
          "Speed and position both come from the resolver. Without it the loop is open, and the drive doesn’t even know which coils to feed.",
      },
    },
    {
      id: "set",
      title: "Set it up and run it",
      lines: [
        {
          say: "Everything is set by codes on the keypad. The password comes first: five in P zero zero zero.",
          text: "Everything is set by codes on the keypad. The password comes first: 5 in P000.",
          cue: "codes:1",
        },
        {
          say: "P three eight five says which motor is connected. Ours is number six. With a wrong number the currents don't fit the motor.",
          text: "P385 says which motor is connected. Ours is number 6. With a wrong number the currents don’t fit the motor.",
          cue: "codes:2",
        },
        {
          say: "P one two one is the speed, for example one thousand r p m.",
          text: "P121 is the speed, for example 1000 rpm.",
          cue: "rig:keypad,drive",
        },
        {
          say: "P one hundred is the ramp. Look at its unit: milliseconds for each thousand r p m. So a small speed is reached sooner.",
          text: "P100 is the ramp. Look at its unit: milliseconds for each 1000 rpm. So a small speed is reached sooner.",
          cue: "ramp:full,small",
          formula: "t = P100 \\times \\dfrac{n}{1000}",
        },
        {
          say: "Now enable it with input one. The motor climbs its ramp. Then try direction and stop, and write down what each one does.",
          cue: "rig:switches,motor",
        },
      ],
      stop: {
        question:
          "P100 is 500 ms per 1000 rpm. How long does the motor need from 0 to 1500 rpm?",
        choices: ["500 ms", "333 ms", "1500 ms", "750 ms"],
        answer: 3,
        because:
          "$500 \\times 1500/1000 = 750$ ms. The ramp has a fixed slope, so a higher speed takes longer.",
      },
    },
    {
      id: "outside",
      title: "Speed from outside",
      lines: [
        {
          say: "In a real machine nobody types the speed. It comes as a voltage from another controller. Here a knob plays this part.",
          cue: "rig:knob,drive",
        },
        {
          say: "Set P two three two to two, and the speed comes from the analog input. P two three four is the gain of this input. Earlier classes set it to twenty.",
          text: "Set P232 to 2, and the speed comes from the analog input. P234 is the gain of this input. Earlier classes set it to 20.",
          cue: "steps:5",
        },
        {
          say: "Turn the knob in equal steps, and read the speed each time. It should grow in equal steps too.",
          cue: "rig:knob,motor,keypad",
        },
      ],
    },
    {
      id: "wrong",
      title: "What goes wrong",
      lines: [
        {
          say: "The motor doesn't move? Look at input one. Without the enable signal nothing happens, whatever the speed is.",
          cue: "inputs:1",
        },
        {
          say: "The knob does nothing? Then the drive still listens to its keypad. Check P two three two.",
          text: "The knob does nothing? Then the drive still listens to its keypad. Check P232.",
          cue: "codes:6",
        },
        {
          say: "And never pull a cable right after you switch off. The drive keeps a high voltage inside for some minutes.",
          cue: "steps:6",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Say what makes a motor a servo: the sensor, and the closed loop.",
          cue: "board:2",
        },
        {
          say: "Then the codes, and the job of each input.",
          cue: "board:4",
        },
        {
          say: "And work out one ramp time in your head.",
          cue: "board:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const p100 = rand.of([400, 500, 800]);
    const n = rand.of([600, 1200, 1500, 1800]);
    const time = rand.of([300, 450, 600]);
    const want = rand.of([1000, 1500]);
    const got = want - rand.of([20, 30, 45]);
    return [
      number(
        `P100 is ${p100} ms per 1000 rpm. How long does the motor need from 0 to ${n} rpm?`,
        (p100 * n) / 1000,
        "ms",
        `$${p100} \\times ${n}/1000 = ${tidy((p100 * n) / 1000)}$ ms.`,
      ),
      number(
        `The motor should reach 1500 rpm in ${time} ms. What do you write in P100, in ms per 1000 rpm?`,
        time / 1.5,
        "",
        `$P100 = ${time}/1.5 = ${tidy(time / 1.5)}$. The time is shared by 1.5 thousand rpm.`,
      ),
      number(
        `You want ${want} rpm, and the resolver measures ${got} rpm. How big is the speed error, in percent of the wanted speed?`,
        (100 * (want - got)) / want,
        "%",
        `$(${want} - ${got})/${want} = ${tidy((100 * (want - got)) / want)}$%. The drive now raises the current to bring it to zero.`,
        3,
      ),
      order(
        rand,
        "Put the first run in order.",
        [
          "Connect power cable and resolver cable",
          "Breaker on, and write 5 in P000",
          "Choose the motor in P385",
          "Set the speed and the ramps",
          "Enable the motor with input 1",
        ],
        "The drive has to know its motor before it may send a current. Enable always comes last.",
      ),
      sort(
        rand,
        "Which code belongs to which question?",
        {
          "Which motor?": ["P385"],
          "How fast?": ["P121", "P232"],
          "How quickly?": ["P100", "P101"],
        },
        "P121 is the speed from the keypad, and P232 says that the speed comes from outside. P100 and P101 are the ramps.",
      ),
      choice(
        rand,
        "All codes are right, the display shows no fault, but the shaft turns freely by hand and the motor doesn’t start. What is missing?",
        [
          "The enable signal at input 1",
          "A longer ramp in P100",
          "The other direction at input 2",
          "A higher speed in P121",
        ],
        "A shaft that turns freely has no current. An enabled servo holds its shaft, even at zero speed.",
      ),
    ];
  },
  viva: [
    {
      ask: "What is a servo motor?",
      say: "A motor with a sensor on its shaft that works in a closed loop. So its position, speed and torque can be controlled exactly.",
    },
    {
      ask: "What does the servo drive do?",
      say: "It compares the wanted value with the measured one, and feeds the motor with the current that brings the error to zero.",
    },
    {
      ask: "Which sensor does our motor have?",
      say: "A resolver. It is like a small turning transformer, and its signals tell the angle of the shaft.",
    },
    {
      ask: "What kind of motor is it inside?",
      say: "A three phase synchronous motor with permanent magnets in the rotor. It has no brushes.",
    },
    {
      ask: "What is the difference between open loop and closed loop?",
      say: "An open loop gives a command and hopes. A closed loop measures the result and corrects it.",
    },
    {
      ask: "Which three loops are in a servo drive?",
      say: "The current loop inside, then the speed loop, then the position loop outside. The inner loop is always the fastest.",
    },
    {
      ask: "What did you set in P385, and why?",
      say: "The number of the motor model, 6 in our case. Then the drive knows its currents and its limits.",
    },
    {
      ask: "What is P121, and what are P100 and P101?",
      say: "P121 is the speed in rpm. P100 and P101 are the times to speed up and to slow down, for each 1000 rpm.",
    },
    {
      ask: "What do the digital inputs do?",
      say: "Input 1 enables the motor, 2 sets the direction, 3 stops it, and 4 is for forward and reverse.",
    },
    {
      ask: "How did you give the speed from outside?",
      say: "With a potentiometer at the analog input, after setting P232 to 2. Then the speed follows the knob.",
    },
    {
      ask: "What happens if the ramps are too short?",
      say: "The drive has to give its highest current, and the motor can overshoot and shake. A heavy load may even cause a fault.",
    },
    {
      ask: "Where are servos used?",
      say: "In robot arms, CNC machines and packing machines. Everywhere where a position has to be right.",
    },
  ],
};
export default lesson;
