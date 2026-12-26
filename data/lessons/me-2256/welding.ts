import { arrow, box, line, path, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";

/** A place on the electrode: how far from the tip, and how far to the side. */
const on = (up: number, side: number) =>
  `${(372 + 0.259 * up + 0.966 * side).toFixed(1)} ${(248 - 0.966 * up + 0.259 * side).toFixed(1)}`;

const lesson: Lesson = {
  id: "lab-welding",
  course: "ME 2256",
  title: "Arc welding a butt joint",
  topics: [
    "Study of welding and sheet metal tools",
    "Making a straight bead and a butt joint by arc welding",
  ],
  asked:
    "Two of the eleven experiments. The board asks what the coating of the electrode does, how you choose the current, and why a bead went wrong.",
  recap: "board",
  stages: {
    circuit: {
      label:
        "The welding circuit. A cable goes from the machine to the holder with the electrode. The arc burns between the electrode and the job. The earth clamp leads back to the machine.",
      draw: [
        box(40, 130, 150, 130, ["welding", "machine"], { part: "machine" }),
        path("M190 160C260 60 330 60 400 96", { part: "live" }),
        box(400, 84, 90, 30, [], { part: "live" }),
        text(445, 54, "holder", { part: "live" }),
        path("M462 114V252M474 114V252", { part: "electrode" }),
        text(576, 176, "electrode", { part: "electrode" }),
        path("M468 254L460 262L476 268L466 280", {
          part: "arc",
          tone: "action",
        }),
        text(520, 262, "arc", { part: "arc", tone: "action" }),
        box(330, 284, 300, 26, [], { part: "job" }),
        text(480, 344, "job", { part: "job" }),
        path("M190 230H260V297H310", { part: "earth" }),
        path("M306 280H346V314H306", { part: "earth" }),
        text(250, 344, "earth clamp", { part: "earth" }),
      ],
    },
    arc: {
      label:
        "The arc from close by. The electrode leans to the right, the way it moves. Its core melts into a pool. Behind the pool is the solid weld with slag on top. Gas from the flux covers the pool.",
      draw: [
        path(
          `M${on(0, -8)}L${on(190, -8)}M${on(0, 8)}L${on(190, 8)}M${on(0, -8)}L${on(0, 8)}`,
          {
            part: "core",
          },
        ),
        path(
          `M${on(8, -8)}L${on(8, -20)}L${on(160, -20)}L${on(160, -8)}M${on(8, 8)}L${on(8, 20)}L${on(160, 20)}L${on(160, 8)}`,
          { part: "flux", tone: "action" },
        ),
        path("M340 238Q316 252 310 268M404 254Q428 262 434 268", {
          part: "gas",
          dashed: true,
          tone: "action",
        }),
        path("M371 250L364 258L378 262L370 272", {
          part: "arc",
          tone: "action",
        }),
        path("M40 270H110M434 270H640V350H40V270", { part: "job" }),
        path(
          "M110 270Q116 242 150 242H300Q330 244 338 270M110 270Q150 298 240 298H350",
          {
            part: "weld",
          },
        ),
        path("M338 270Q342 298 372 298Q410 298 420 270Q380 280 338 270", {
          part: "pool",
          tone: "action",
        }),
        path("M104 268Q108 226 150 226H290Q318 228 326 250", { part: "slag" }),
        text(530, 90, "flux", { part: "flux", tone: "action" }),
        line(500, 90, 436, 100, { part: "flux", tone: "action" }),
        text(330, 56, "core", { part: "core" }),
        line(364, 56, 414, 72, { part: "core" }),
        text(210, 200, "slag", { part: "slag" }),
        text(230, 271, "weld", { part: "weld" }),
        text(374, 326, "pool", { part: "pool", tone: "action" }),
        text(480, 240, "gas", { part: "gas", tone: "action" }),
        text(570, 312, "job", { part: "job" }),
        arrow(490, 385, 610, 385, { part: "way", tone: "action" }),
        text(440, 385, "way", { part: "way", tone: "action" }),
      ],
    },
    steps: {
      steps: [
        "Clean the edges",
        "Set the current",
        "Lay the plates with a small gap",
        "Shield down, tack both ends",
        "Run one steady bead",
        "Chip the slag, brush, look",
      ],
    },
    beads: {
      label:
        "Three beads from above. The good one is even. The fast one is thin. The slow one is wide and high.",
      draw: [
        [
          { y: 70, h: 24, name: "good", part: "good" },
          { y: 200, h: 10, name: "too fast", part: "fast" },
          { y: 330, h: 44, name: "too slow", part: "slow" },
        ].map(({ y, h, name, part }) => [
          path(
            `M60 ${y - h}H400Q${420 + h} ${y} 400 ${y + h}H60Q${40 - h / 4} ${y} 60 ${y - h}`,
            { part },
          ),
          path(
            Array.from(
              { length: part === "fast" ? 7 : part === "slow" ? 18 : 12 },
              (_, i) => {
                const step = part === "fast" ? 46 : part === "slow" ? 18 : 27;
                const x = 80 + i * step;
                return `M${x} ${y - h}Q${x + h} ${y} ${x} ${y + h}`;
              },
            ).join(""),
            { part, tone: "soft" },
          ),
          text(480, y, name, { part, at: "start" as const }),
        ]),
      ],
    },
    faults: {
      head: ["What we see", "Why"],
      rows: [
        ["Pores", "Wet flux, dirty steel"],
        ["Groove at the edge", "Too much current"],
        ["Not melted deep", "Too little current"],
        ["Slag in the weld", "Not chipped off"],
        ["Spatter", "Arc too long"],
      ],
    },
    board: {
      points: [
        "**Flux:** gives gas and slag, keeps air out",
        "**Current:** about 40 A per mm of core",
        "**Arc length:** as long as the core is thick",
        "**Angle:** 70° to 80° to the plate",
        "**After:** chip the slag, brush the bead",
        "**Safety:** shield, dry gloves, earth",
      ],
    },
  },
  scenes: [
    {
      id: "circuit",
      title: "A circuit with an arc",
      lines: [
        {
          say: "An arc is a current that jumps through the air. It is hotter than five thousand degrees, so steel melts at once.",
          cue: "circuit:arc",
        },
        {
          say: "The current goes from the machine through the electrode, the arc and the job. The earth clamp brings it back.",
          cue: "circuit:machine,live,electrode,arc,job,earth",
        },
        {
          say: "The core of the electrode melts too. Its drops fill the joint, so the electrode gets shorter.",
          cue: "arc:core,arc,pool",
        },
        {
          say: "Hot steel must not meet air, because air makes it brittle. The flux burns to a gas that covers the pool.",
          cue: "arc:flux,gas,pool",
        },
        {
          say: "The rest of the flux swims on top and gets hard. This is the slag. It also lets the weld cool slowly.",
          cue: "arc:slag,weld",
        },
      ],
      stop: {
        question:
          "You strike again and again, but there is no spark at all. What do you check first?",
        choices: [
          "The colour of the slag",
          "The earth clamp",
          "The angle of the electrode",
          "The gap between the plates",
        ],
        answer: 1,
        because:
          "No spark at all means that the circuit is open. Often the clamp is off, or it sits on paint or rust.",
      },
    },
    {
      id: "steps",
      title: "Make the joint",
      lines: [
        {
          say: "Brush off rust, oil and paint. In the arc they turn to gas, and the gas leaves holes.",
          cue: "steps:1",
        },
        {
          say: "How much current? Take about forty amperes for each millimetre of the core.",
          cue: "steps:2",
          formula: "I \\approx 40 \\times 3.2 \\approx 130\\ \\text{A}",
        },
        {
          say: "For a butt joint, lay the plates edge to edge, with a small gap. So the weld gets down to the bottom.",
          cue: "steps:3",
          formula: "",
        },
        {
          say: "Shield down first. Then scratch the tip like a match, and lift it a little. Tack both ends, because the heat pulls the plates out of line.",
          cue: "steps:4",
        },
        {
          say: "Keep the arc as long as the core is thick. The electrode melts away, so your hand must go down all the time.",
          cue: "arc:core,arc",
        },
        {
          say: "Lean it a bit to the way you move, and look at the pool, not at the bright arc.",
          cue: "arc:way,pool,core,flux",
        },
      ],
      stop: {
        question:
          "Your electrode has a core of 2.5 mm. Which current do you set?",
        choices: ["About 25 A", "About 100 A", "About 200 A", "About 400 A"],
        answer: 1,
        because:
          "$40 \\times 2.5 = 100$ A. With 25 A it sticks to the plate, and with 200 A it burns through.",
      },
    },
    {
      id: "look",
      title: "Look at the bead",
      lines: [
        {
          say: "Now chip off the slag, and read your bead. If you moved well, its ripples are even.",
          cue: "beads:good",
        },
        {
          say: "Each fault has its reason. The groove at the edge is called an undercut.",
          cue: "faults:5",
        },
        {
          say: "Too fast makes it thin and weak. Too slow makes a high pile, and the plate gets too hot.",
          cue: "beads:fast,slow",
        },
        {
          say: "Why? Each millimetre gets the power of the arc, over your speed. So half the speed gives twice the heat.",
          cue: "beads:fast,slow",
          formula: "H = \\dfrac{\\eta\\, V I}{v}",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Say what the flux does. It makes gas and slag, and they keep the air out.",
          cue: "board:1",
        },
        {
          say: "Give the rule for the current, the arc length and the angle.",
          cue: "board:4",
        },
        {
          say: "Never look at the arc without a shield. Its light burns the eyes, and you feel it only hours later.",
          cue: "board:6",
        },
        {
          say: "Wear dry gloves, and goggles when you chip. Hot slag flies far.",
          cue: "board:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const core = rand.of([2.5, 3.2, 4]);
    const amps = rand.of([100, 120, 160]);
    const speed = rand.of([2, 4, 5]);
    const heat = Math.round((0.8 * 25 * amps) / speed);
    return [
      number(
        `The core of your electrode is ${core} mm thick. Which current does the rule of the lesson give?`,
        Math.round(40 * core),
        "A",
        `$40 \\times ${core} = ${Math.round(40 * core)}$ A. Try it on scrap, and then change it a little.`,
        6,
      ),
      number(
        `The arc has 25 V and ${amps} A, and 80% of its heat goes into the job. You move at ${speed} mm/s. How much heat does each millimetre get?`,
        heat,
        "J/mm",
        `$H = \\frac{0.8 \\times 25 \\times ${amps}}{${speed}} = ${heat}$ J/mm.`,
      ),
      order(
        rand,
        "Weld a butt joint. Put the steps in order.",
        [
          "Clean the edges",
          "Lay the plates with a small gap",
          "Put the shield down",
          "Strike the arc and tack both ends",
          "Run the long bead",
          "Chip off the slag",
        ],
        "You tack with the arc, so the shield has to be down before. The tacks hold the plates before the long bead pulls on them.",
      ),
      sort(
        rand,
        "Is the current too high or too low?",
        {
          "Too high": [
            "Groove at the edge",
            "Hole in the plate",
            "Electrode glows red",
          ],
          "Too low": ["Electrode sticks", "Bead lies on top", "Arc goes out"],
        },
        "Too much current melts more than it should. With too little, the plate stays too cold to join.",
      ),
      choice(
        rand,
        "The bead is full of small round holes. What is the most likely reason?",
        [
          "The electrode was damp, or the steel was dirty",
          "The current was a little too low",
          "The plates were tacked at both ends",
          "The slag was chipped off too early",
        ],
        "Water, oil and rust turn to gas in the arc. The metal gets hard before the gas can leave.",
      ),
      choice(
        rand,
        "The electrode sticks to the plate. What do you do?",
        [
          "Twist it off quickly, or open the holder",
          "Take off the glove and pull it",
          "Raise the current and wait",
          "Pour water on it",
        ],
        "While it sticks, the full current flows and the electrode glows. Break the circuit first.",
      ),
    ];
  },
  viva: [
    {
      ask: "What is arc welding?",
      say: "An arc between an electrode and the job melts the edges and the electrode. When the pool gets solid, the parts are one piece.",
    },
    {
      ask: "What does the coating of the electrode do?",
      say: "It makes a gas that keeps air away, and a slag that covers the weld. It also keeps the arc steady.",
    },
    {
      ask: "Why do we need the earth clamp?",
      say: "It closes the circuit, so the current can go back to the machine. Without it there is no arc.",
    },
    {
      ask: "How do you choose the current?",
      say: "By the thickness of the core, about forty amperes for each millimetre. Then I change it a little for the plate and the position.",
    },
    {
      ask: "How long should the arc be?",
      say: "About as long as the core is thick. A long arc spatters and lets air in, and with a very short one the electrode sticks.",
    },
    {
      ask: "Why do you tack the plates first?",
      say: "The weld shrinks when it cools and pulls the plates. Tacks keep the gap and the line.",
    },
    {
      ask: "What is an undercut?",
      say: "A groove melted into the plate along the edge of the bead. It comes from too much current or from moving too fast.",
    },
    {
      ask: "Why must the slag come off before the next bead?",
      say: "Else it is locked inside the weld. There the metal isn't joined, and the weld is weak.",
    },
    {
      ask: "Why do you leave a gap in a butt joint?",
      say: "So that the metal melts down to the bottom of the plate and joins it through the whole thickness.",
    },
    {
      ask: "What does E sixty thirteen on an electrode tell you?",
      say: "E means electrode. Sixty means a strength of sixty thousand pounds per square inch, one means all positions, and three is the kind of coating.",
    },
    {
      ask: "Why can't you look at the arc?",
      say: "It gives strong ultraviolet and infrared light. That burns the eyes and the skin, so I use a shield with a dark glass.",
    },
  ],
};
export default lesson;
