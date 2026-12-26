import { arrow, box, circle, dot, line, path, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";

const screw = Array.from(
  { length: 24 },
  (_, i) => `l8 ${i % 2 ? -14 : 14}`,
).join("");

const lesson: Lesson = {
  id: "lab-lathe-shaper",
  course: "ME 2256",
  title: "Lathe and shaper: parts, speed and taper",
  topics: [
    "Study of a lathe machine and a shaper machine with their operations",
  ],
  asked:
    "One experiment covers both machines, and lab quizzes ask more about it than about any other machine: the parts, the way of the power, and the job of the half nut and the clapper box.",
  recap: "board",
  stages: {
    lathe: {
      label:
        "A lathe from the front. The headstock with the chuck is on the left, the carriage with the tool in the middle, and the tailstock on the right. All stand on the bed. The lead screw runs below.",
      draw: [
        box(16, 70, 160, 140, "headstock", { part: "head" }),
        box(176, 96, 34, 88, [], { part: "head chuck" }),
        box(210, 122, 260, 36, [], { part: "job", tone: "action" }),
        path("M500 128L470 140L500 152", { part: "tail" }),
        path("M500 116H660V210H520V164H500Z", { part: "tail" }),
        text(588, 164, "tailstock", { part: "tail" }),
        path("M290 210H16V240H290M440 210H664V240H440", { part: "bed" }),
        text(610, 270, "bed", { part: "bed" }),
        box(290, 190, 150, 100, [], { part: "carriage" }),
        text(365, 250, "carriage", { part: "carriage" }),
        path("M350 190V166L358 160L380 176V190", {
          part: "carriage tool",
          tone: "action",
        }),
        box(16, 250, 150, 80, "gear box", { part: "gear" }),
        path("M166 300H290M440 300H470" + screw, { part: "screw" }),
        path("M166 318H662", { part: "screw" }),
        text(540, 350, "lead screw", { part: "screw" }),
        path("M190 60A26 26 0 0 1 216 84M216 84L222 70M216 84L202 80", {
          part: "job chuck",
          tone: "action",
        }),
        text(270, 60, "turns", { part: "job chuck", tone: "action" }),
      ],
    },
    power: {
      label:
        "The way of the power. From the motor over a PIV drive to the spindle and the job. From the spindle also over the gear box to the lead screw and the carriage.",
      draw: [
        box(10, 60, 130, 80, "motor", { part: "main" }),
        arrow(143, 100, 180, 100, { part: "main" }),
        box(184, 60, 110, 80, ["PIV"], { part: "main piv" }),
        arrow(297, 100, 334, 100, { part: "main" }),
        box(338, 60, 140, 80, "spindle", { part: "main feed" }),
        arrow(481, 100, 518, 100, { part: "main" }),
        box(522, 60, 140, 80, "job", { part: "main", tone: "action" }),
        path("M408 140V200H110V252", { part: "feed" }),
        arrow(110, 240, 110, 256, { part: "feed" }),
        box(30, 260, 160, 80, "gear box", { part: "feed" }),
        arrow(193, 300, 230, 300, { part: "feed" }),
        box(234, 260, 190, 80, ["lead screw", "feed rod"], { part: "feed" }),
        arrow(427, 300, 464, 300, { part: "feed" }),
        box(468, 260, 190, 80, "carriage", { part: "feed", tone: "action" }),
      ],
    },
    work: {
      head: ["Operation", "The tool moves"],
      rows: [
        ["Turning", "along the job"],
        ["Facing", "across the end"],
        ["Taper turning", "at an angle"],
        ["Thread cutting", "one pitch in each turn"],
        ["Drilling", "from the tailstock"],
      ],
    },
    taper: {
      label:
        "A bar that gets thinner from the large diameter D to the small diameter d over the length l. The tool moves along the slanted side at the angle alpha.",
      draw: [
        path("M60 110H200V330H60M200 110L500 165V275L200 330", {
          part: "job",
        }),
        path("M30 220H580", { part: "axis", dashed: true, tone: "soft" }),
        path("M200 330V390M500 275V390", { part: "size", tone: "soft" }),
        arrow(330, 376, 206, 376, { part: "size" }),
        arrow(370, 376, 494, 376, { part: "size" }),
        text(350, 376, "l", { part: "size" }),
        arrow(130, 205, 130, 116, { part: "size" }),
        arrow(130, 235, 130, 324, { part: "size" }),
        text(105, 180, "D", { part: "size" }),
        arrow(540, 205, 540, 170, { part: "size" }),
        arrow(540, 235, 540, 270, { part: "size" }),
        text(570, 245, "d", { part: "size" }),
        path("M200 110H420", { part: "angle", dashed: true }),
        path("M400 110A200 200 0 0 1 397 146", {
          part: "angle",
          tone: "action",
        }),
        text(435, 128, "α", { part: "angle", tone: "action" }),
        arrow(500, 130, 260, 86, { part: "angle tool", tone: "action" }),
        text(380, 66, "tool", { part: "angle tool", tone: "action" }),
      ],
    },
    shaper: {
      label:
        "A shaper from the side. The ram slides on the column and carries the tool. The job is held in a vice on the table, which moves a little after each stroke.",
      draw: [
        box(230, 60, 400, 54, "ram", { part: "ram" }),
        arrow(300, 36, 200, 36, { part: "ram", tone: "action" }),
        path("M170 60H230V130H170Z", { part: "head" }),
        path("M176 130H212V168H176Z", { part: "clapper" }),
        path("M186 168V200L194 212L202 200V168", {
          part: "clapper tool",
          tone: "action",
        }),
        path("M300 114V350H620V114", { part: "column" }),
        text(530, 160, "column", { part: "column" }),
        circle(440, 250, 66, [], { part: "crank" }),
        dot(440, 250, { part: "crank" }),
        dot(404, 226, { part: "crank", tone: "action" }),
        line(400, 332, 410, 114, { part: "crank", tone: "action" }),
        box(110, 212, 120, 36, "job", { part: "job", tone: "action" }),
        path("M96 226H110V248H230V226H244V262H96Z", { part: "job" }),
        box(80, 262, 200, 70, "table", { part: "table" }),
        path("M20 350H650V376H20Z", { part: "column" }),
        text(96, 100, "tool head", { part: "head" }),
        text(100, 165, "clapper", { part: "clapper" }),
      ],
    },
    crank: {
      label:
        "The crank circle with the pivot of the rocker arm below it. The arm touches the circle on both sides. The upper way between the touching points is 220 degrees and drives the cut. The lower way is 140 degrees and drives the return.",
      draw: [
        path("M268.4 150.8A90 90 0 1 1 437.6 150.8", {
          part: "cut",
          tone: "action",
        }),
        path("M268.4 150.8A90 90 0 0 0 437.6 150.8", { part: "back" }),
        dot(353, 120, { part: "cut back" }),
        dot(353, 383, { part: "arm" }),
        line(353, 383, 268.4, 150.8, { part: "arm", dashed: true }),
        line(353, 383, 437.6, 150.8, { part: "arm", dashed: true }),
        text(353, 82, "220°", { part: "cut", tone: "action" }),
        text(353, 172, "140°", { part: "back" }),
        text(200, 60, "cuts", { part: "cut", tone: "action" }),
        text(510, 200, "returns", { part: "back" }),
        line(353, 120, 437.6, 89.2, { part: "block", tone: "action" }),
        dot(437.6, 89.2, { part: "block", tone: "action" }),
        arrow(450, 84.7, 496, 68, { part: "block", tone: "action" }),
        text(550, 62, "block", { part: "block", tone: "action" }),
        text(480, 385, "rocker arm", { part: "arm" }),
      ],
    },
    board: {
      points: [
        "**Lathe:** the job turns, the tool moves",
        "**Speed:** small bar, high speed",
        "**Half nut:** joins carriage and lead screw",
        "**Taper:** turn the compound rest",
        "**Shaper:** the tool moves, cuts one way",
        "**Safety:** key out, sleeves tied",
      ],
    },
  },
  scenes: [
    {
      id: "lathe",
      title: "The lathe",
      lines: [
        {
          say: "On a lathe the job turns, and the tool moves slowly along it. So everything it makes is round.",
          cue: "lathe:job,chuck,tool",
        },
        {
          say: "The headstock turns the chuck. The tailstock holds the free end of a long bar, so that it can't bend or shake.",
          cue: "lathe:head,chuck,tail",
        },
        {
          say: "The carriage carries the tool along the bed. The lead screw and the smooth feed rod can drive it.",
          cue: "lathe:carriage,bed,screw",
        },
        {
          say: "Power goes from the motor over belts to the spindle. The PIV drive between them changes the speed while it runs.",
          cue: "power:main,piv",
        },
        {
          say: "From the spindle it also goes to the gear box, and from there to the carriage. So the tool moves with the job.",
          cue: "power:feed",
        },
      ],
      stop: {
        question:
          "Which part joins the carriage to the lead screw for a thread?",
        choices: [
          "The chuck key",
          "The half nut",
          "The tailstock",
          "The clapper box",
        ],
        answer: 1,
        because:
          "It is a nut cut into two halves. The lever closes them around the turning lead screw, and the carriage moves one pitch in each turn.",
      },
    },
    {
      id: "set",
      title: "Set the lathe",
      lines: [
        {
          say: "Each operation is only another way to move the tool. Learn them like this.",
          cue: "work:5",
        },
        {
          say: "How fast should the job turn? The metal has to pass the tool at the right speed. So a thin bar has to turn faster.",
          cue: "lathe:job,chuck,tool",
          formula: "N = \\dfrac{1000\\,v}{\\pi D}",
        },
        {
          say: "Here v is in metres per minute, and D in millimetres. For mild steel and a tool of high speed steel, v is about thirty.",
          text: "Here $v$ is in m/min, and $D$ in mm. For mild steel and a tool of high speed steel, $v$ is about 30.",
          cue: "lathe:job,tool",
          formula: "N = \\dfrac{1000\\,v}{\\pi D}",
        },
        {
          say: "For a short taper, turn the compound rest to half of the angle of the cone. Then feed the tool by hand.",
          cue: "taper:angle,tool",
          formula: "\\tan\\alpha = \\dfrac{D - d}{2l}",
        },
      ],
      stop: {
        question:
          "A bar of 40 mm runs at the right speed. The next bar has 20 mm. What do you do?",
        choices: [
          "Halve the spindle speed",
          "Double the spindle speed",
          "Keep the spindle speed",
          "Double the depth of cut",
        ],
        answer: 1,
        because:
          "$v = \\pi DN/1000$. With half of $D$, twice $N$ gives the same speed at the tool.",
      },
    },
    {
      id: "shaper",
      title: "The shaper",
      lines: [
        {
          say: "On a shaper the job stands still, and the tool goes back and forth. It makes flat faces, slots and our V block.",
          cue: "shaper:ram,tool,job",
        },
        {
          say: "It cuts only on the way forward. On the way back the clapper box lets the tool swing up, so that it doesn't scratch.",
          cue: "shaper:clapper,tool",
        },
        {
          say: "After each stroke a ratchet moves the table a little to the side. That is the feed.",
          cue: "shaper:table,job",
        },
        {
          say: "A crank swings the rocker arm. The way forward takes two hundred twenty degrees, and the way back only one hundred forty.",
          text: "A crank swings the rocker arm. The way forward takes 220°, and the way back only 140°.",
          cue: "crank:cut,back,arm",
          formula:
            "\\dfrac{t_{cut}}{t_{return}} = \\dfrac{220}{140} \\approx 1.6",
        },
        {
          say: "The return makes no chips, so it should be fast. To get a longer stroke, move the block away from the centre.",
          cue: "crank:back,arm,block",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Start with the motion. On the lathe the job turns, and thin bars turn fast.",
          cue: "board:2",
        },
        {
          say: "The half nut is for threads, and the compound rest for a taper.",
          cue: "board:4",
        },
        {
          say: "On the shaper the tool moves, cuts one way and returns quickly.",
          cue: "board:5",
        },
        {
          say: "Take the key out of the chuck before you start. Tie your sleeves, and never touch chips by hand.",
          cue: "board:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const bar = rand.of([25, 40, 50, 60]);
    const speed = rand.of([24, 30]);
    const [big, small, long] = rand.of([
      [40, 30, 50],
      [50, 38, 60],
      [36, 28, 40],
    ] as const);
    const strokes = rand.of([30, 40, 50]);
    const stroke = rand.of([150, 200, 250]);
    const rev = (1000 * speed) / (Math.PI * bar);
    const angle = (Math.atan((big - small) / (2 * long)) * 180) / Math.PI;
    const cut = ((strokes * stroke) / 1000) * (360 / 220);
    return [
      number(
        `You turn a bar of ${bar} mm at a cutting speed of ${speed} m/min. How fast must the spindle turn?`,
        rev,
        "rpm",
        `$N = \\dfrac{1000 \\times ${speed}}{\\pi \\times ${bar}} = ${rev.toFixed(0)}$ rpm. Take the next lower speed of the machine.`,
        3,
      ),
      number(
        `A taper goes from ${big} mm to ${small} mm over ${long} mm. How many degrees do you turn the compound rest?`,
        angle,
        "°",
        `$\\tan\\alpha = \\dfrac{${big} - ${small}}{2 \\times ${long}} = ${((big - small) / (2 * long)).toFixed(3)}$, so $\\alpha = ${angle.toFixed(2)}°$. Without the 2 you would get the whole angle of the cone.`,
        3,
      ),
      sort(
        rand,
        "Lathe or shaper?",
        {
          Lathe: ["The job turns", "Half nut", "Tailstock", "Knurling"],
          Shaper: ["The tool goes back and forth", "Clapper box", "Ram"],
        },
        "The lathe makes round things, because the job turns. The shaper makes flat faces and slots with straight strokes.",
      ),
      order(
        rand,
        "How does the power reach the tool of a shaper?",
        [
          "Motor and belt",
          "Clutch and gear box",
          "Pinion and bull gear",
          "Sliding block and rocker arm",
          "Ram and tool head",
        ],
        "The bull gear turns. The sliding block on it swings the rocker arm, and the arm pushes the ram.",
      ),
      number(
        `A shaper makes ${strokes} double strokes per minute. Each stroke is ${stroke} mm long, and cutting takes 220° of 360°. How fast does the tool cut on average?`,
        cut,
        "m/min",
        `One double stroke takes $1/${strokes}$ min, and cutting only $220/360$ of it. So $v = ${stroke / 1000} \\times ${strokes} \\times \\dfrac{360}{220} = ${cut.toFixed(1)}$ m/min.`,
        3,
      ),
      choice(
        rand,
        "The finished taper has twice the angle that the drawing shows. What was the mistake?",
        [
          "The rest was set to the whole angle of the cone",
          "The spindle turned too fast",
          "The tailstock was not used",
          "The half nut was open",
        ],
        "The tool cuts one side, and the other side gets the same angle. So the rest is set to half of the whole angle.",
      ),
    ];
  },
  viva: [
    {
      ask: "What is the basic difference between a lathe and a shaper?",
      say: "On a lathe the job turns and the tool moves slowly. On a shaper the job stands still and the tool moves back and forth.",
    },
    {
      ask: "What are the main parts of a lathe?",
      say: "The bed, the headstock with spindle and chuck, the carriage with the tool post, the tailstock and the quick change gear box.",
    },
    {
      ask: "How does the power reach the job?",
      say: "From the motor over a belt to the PIV drive, over another belt to the spindle in the headstock, and then to the chuck and the job.",
    },
    {
      ask: "What is a PIV drive?",
      say: "It is a positive infinitely variable drive. It changes the speed in smooth steps, without changing gears.",
    },
    {
      ask: "What is the difference between the lead screw and the feed rod?",
      say: "The lead screw has a thread and is used to cut threads. The feed rod is smooth and moves the carriage for normal turning.",
    },
    {
      ask: "What is a half nut?",
      say: "A nut in two halves inside the apron. A lever closes it around the lead screw, so that the carriage follows the screw exactly.",
    },
    {
      ask: "When do you use a three jaw chuck, and when a four jaw chuck?",
      say: "The three jaws move together, so they hold round bars in the centre quickly. The four jaws move one by one, for square or uneven jobs.",
    },
    {
      ask: "Name three ways to turn a taper.",
      say: "Turning the compound rest, moving the tailstock to the side, and using a taper attachment.",
    },
    {
      ask: "What does the clapper box do?",
      say: "It lets the tool swing up on the return stroke. So the tool doesn't rub on the finished face.",
    },
    {
      ask: "Why does the ram of a shaper return faster?",
      say: "Because the return doesn't cut. The crank turns through about two hundred twenty degrees for the cut, and only one hundred forty for the return.",
    },
    {
      ask: "How do you change the length of the stroke?",
      say: "I move the sliding block on the bull gear. Further out from the centre gives a longer stroke.",
    },
    {
      ask: "Why should you not wear gloves at a turning lathe?",
      say: "The job can catch a glove and pull the hand in. Gloves are for carrying sharp parts, when the machine stands still.",
    },
  ],
};
export default lesson;
