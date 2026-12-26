import { arrow, box, circle, dot, line, path, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";

/** Places on a circle, from the top and with the clock. */
const around = (x: number, y: number, r: number, count: number) =>
  Array.from({ length: count }, (_, i) => {
    const a = (i * 2 * Math.PI) / count;
    return [
      Math.round((x + r * Math.sin(a)) * 10) / 10,
      Math.round((y - r * Math.cos(a)) * 10) / 10,
    ] as const;
  });

const lesson: Lesson = {
  id: "lab-milling-drilling",
  course: "ME 2256",
  title: "Milling and drilling: parts, indexing and holes",
  topics: ["Study of a milling and a drilling machine with their operations"],
  asked:
    "One of the eleven experiments. The report wants the parts, the operations and the way of the power of both machines, and quizzes ask how to index a job.",
  recap: "board",
  stages: {
    mill: {
      label:
        "A knee type milling machine. The spindle turns the cutter. Below it the job lies on the table, the table on the saddle, and the saddle on the knee, which slides on the column.",
      draw: [
        box(40, 40, 120, 330, "column", { part: "column" }),
        box(160, 40, 200, 64, [], { part: "column" }),
        box(270, 104, 56, 46, [], { part: "spindle" }),
        path("M282 150V204H314V150M282 164L314 178M282 184L314 198", {
          part: "cutter",
          tone: "action",
        }),
        path("M340 140A44 14 0 0 1 256 140M256 140L262 126M256 140L272 142", {
          part: "cutter",
          tone: "action",
        }),
        box(230, 210, 140, 30, [], { part: "job", tone: "action" }),
        box(180, 240, 400, 28, [], { part: "table" }),
        box(260, 268, 190, 28, [], { part: "saddle" }),
        path("M160 296H480V330L160 366Z", { part: "knee" }),
        path("M20 370H600V396H20Z", { part: "column" }),
        text(430, 122, "spindle", { part: "spindle" }),
        text(420, 180, "cutter", { part: "cutter", tone: "action" }),
        text(530, 216, "table", { part: "table" }),
        text(550, 296, "saddle", { part: "saddle" }),
        text(300, 320, "knee", { part: "knee" }),
        arrow(600, 254, 660, 254, { part: "table", tone: "action" }),
      ],
    },
    feed: {
      label:
        "A cutter with four teeth turns over a job. The table moves the job to the right, against the teeth.",
      draw: [
        circle(340, 150, 90, [], { part: "cutter" }),
        path(
          "M340 60L372 42L366 64M430 150L448 182L426 176M340 240L308 258L314 236M250 150L232 118L254 124",
          { part: "cutter teeth", tone: "action" },
        ),
        path("M300 128A46 46 0 0 1 380 128M380 128L364 122M380 128L384 111", {
          part: "cutter",
        }),
        path("M60 228H265A108 108 0 0 0 340 258H620V350H60Z", {
          part: "job",
        }),
        path("M262 220C236 214 224 196 238 184C250 176 262 188 252 198", {
          part: "teeth",
          tone: "action",
        }),
        arrow(470, 385, 610, 385, { part: "job table", tone: "action" }),
        text(180, 190, "chip", { part: "teeth", tone: "action" }),
        text(200, 312, "job", { part: "job" }),
        text(390, 385, "table", { part: "job table", tone: "action" }),
        text(520, 110, "N rpm", { part: "cutter" }),
        text(110, 110, "z teeth", { part: "teeth", tone: "action" }),
      ],
    },
    head: {
      label:
        "A dividing head. A worm on the crank turns a worm wheel with 40 teeth, and the job sits on the shaft of the wheel. Behind the crank is a plate with circles of holes.",
      draw: [
        circle(180, 200, 100, [], { part: "wheel" }),
        path(
          around(180, 200, 100, 40)
            .map(
              ([x, y]) =>
                `M${x} ${y}L${(180 + (x - 180) * 1.1).toFixed(1)} ${(200 + (y - 200) * 1.1).toFixed(1)}`,
            )
            .join(""),
          { part: "wheel" },
        ),
        circle(180, 200, 56, "job", { part: "job", tone: "action" }),
        path(
          "M110 336L250 336M124 318L138 354M152 318L166 354M180 318L194 354M208 318L222 354M236 318L250 354",
          {
            part: "worm",
          },
        ),
        path("M250 336H470V310", { part: "worm crank" }),
        circle(500, 190, 118, [], { part: "plate" }),
        around(500, 190, 96, 18).map(([x, y]) => dot(x, y, { part: "plate" })),
        dot(500, 190, { part: "crank" }),
        line(500, 190, 500, 94, { part: "crank", tone: "action" }),
        circle(500, 94, 12, [], { part: "crank", tone: "action" }),
        text(180, 60, "40 teeth", { part: "wheel" }),
        text(180, 385, "worm", { part: "worm" }),
        text(500, 40, "crank", { part: "crank", tone: "action" }),
        text(570, 350, "plate", { part: "plate" }),
      ],
    },
    drill: {
      label:
        "A drilling machine. The motor drives the spindle over step pulleys and a belt. The spindle holds the chuck with the drill. The job is clamped on the table.",
      draw: [
        box(330, 90, 32, 270, [], { part: "column" }),
        box(190, 360, 300, 28, [], { part: "column" }),
        box(210, 100, 120, 64, "head", { part: "column" }),
        box(410, 110, 100, 100, "motor", { part: "motor" }),
        path("M362 150H410", { part: "motor" }),
        path("M225 30H315V46H240V62H300V78H255V94H285V78H300V62H240V46H225Z", {
          part: "pulleys",
        }),
        path("M438 30H482V46H493V62H504V78H416V62H427V46H438Z", {
          part: "pulleys",
        }),
        path("M300 54H427M285 70H416", {
          part: "pulleys",
          tone: "action",
        }),
        path("M460 78V110", { part: "motor pulleys" }),
        path("M255 164V196H285V164M250 196H290V210L278 226H262L250 210Z", {
          part: "chuck",
        }),
        path(
          "M264 226V262L270 274L276 262V226M264 236L276 246M264 250L276 260",
          {
            part: "drill",
            tone: "action",
          },
        ),
        box(210, 278, 120, 22, [], { part: "job", tone: "action" }),
        box(180, 300, 150, 18, [], { part: "table" }),
        text(170, 212, "chuck", { part: "chuck" }),
        text(150, 256, "drill", { part: "drill", tone: "action" }),
        text(110, 308, "table", { part: "table" }),
        text(595, 56, "pulleys", { part: "pulleys" }),
      ],
    },
    holes: {
      head: ["Operation", "What it gives"],
      rows: [
        ["Drilling", "A rough hole"],
        ["Reaming", "The exact size, smooth"],
        ["Boring", "A bigger, straight hole"],
        ["Tapping", "A thread inside"],
        ["Countersinking", "A cone for the screw"],
      ],
    },
    board: {
      points: [
        "**Mill:** the cutter turns, the table feeds",
        "**Table feed:** $f_z \\times z \\times N$",
        "**Indexing:** $40/n$ turns of the crank",
        "**Drill:** motor, pulleys, spindle, chuck",
        "**Holes:** drill first, then ream or tap",
        "**Safety:** clamp the job, no gloves",
      ],
    },
  },
  scenes: [
    {
      id: "mill",
      title: "The milling machine",
      lines: [
        {
          say: "In milling the tool turns and has many teeth. The job lies on a table that moves slowly under it.",
          cue: "mill:cutter,job,table",
        },
        {
          say: "Three parts carry the table. The knee moves it up and down, the saddle in and out, and the table itself left and right.",
          cue: "mill:knee,saddle,table",
        },
        {
          say: "Our machine has three motors. One turns the spindle, one moves the table, and one pumps the coolant.",
          cue: "mill:spindle,column,table",
        },
        {
          say: "Each tooth takes a small chip. So the table moves the feed of one tooth, times the teeth, times the speed.",
          cue: "feed:teeth,cutter,table",
          formula: "f_{table} = f_z \\times z \\times N",
        },
        {
          say: "Feed the job against the teeth. If both go the same way, an old machine can pull the job in.",
          cue: "feed:job,table,teeth",
        },
      ],
      stop: {
        question: "Which part do you move for a deeper cut on this machine?",
        choices: ["The saddle", "The knee", "The column", "The spindle speed"],
        answer: 1,
        because:
          "The knee slides up on the column and lifts the job towards the cutter. The saddle only moves it in and out.",
      },
    },
    {
      id: "index",
      title: "Indexing",
      lines: [
        {
          say: "How do we cut a gear with equal teeth? After each cut, the job has to turn by exactly the same angle.",
          cue: "head:job",
        },
        {
          say: "The dividing head does it. A worm drives a wheel with forty teeth. So forty turns of the crank turn the job once.",
          cue: "head:worm,wheel,crank",
        },
        {
          say: "For n equal parts, turn the crank forty over n times.",
          text: "For $n$ equal parts, turn the crank $40/n$ times.",
          cue: "head:crank,job",
          formula: "\\text{turns} = \\dfrac{40}{n}",
        },
        {
          say: "Take thirty six teeth. That is one turn and one ninth. On a circle with eighteen holes, one ninth is two holes.",
          text: "Take 36 teeth. That is one turn and one ninth. On a circle with 18 holes, one ninth is 2 holes.",
          cue: "head:crank,plate",
          formula: "\\dfrac{40}{36} = 1\\dfrac{1}{9} = 1\\dfrac{2}{18}",
        },
      ],
      stop: {
        question:
          "You mill a square head, so 4 faces. How far do you turn the crank between two faces?",
        choices: ["4 turns", "10 turns", "40 turns", "90 turns"],
        answer: 1,
        because: "$40/4 = 10$ turns. The job then turns by 90°.",
      },
    },
    {
      id: "drill",
      title: "The drilling machine",
      lines: [
        {
          say: "Here the tool turns and also goes down. The motor drives the spindle with a belt on step pulleys.",
          cue: "drill:motor,pulleys,drill",
        },
        {
          say: "Move the belt to other steps to change the speed. A thin drill needs a high speed, and a thick one a low speed.",
          cue: "drill:pulleys",
        },
        {
          say: "Clamp the job. When the drill breaks through at the bottom, it grabs, and a loose job starts to spin.",
          cue: "drill:job,table,drill",
        },
        {
          say: "Lift the drill now and then, so that the chips come out. For steel, add cutting oil.",
          cue: "drill:drill,chuck",
        },
        {
          say: "A drilled hole is a bit rough and too big. For an exact hole, drill it smaller and ream it.",
          cue: "holes:5",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Say what turns and what moves. In milling the cutter turns, and the table feeds.",
          cue: "board:2",
        },
        {
          say: "For equal parts, it is forty over the number of parts.",
          cue: "board:3",
        },
        {
          say: "Know the way of the power in the drilling machine, and the order of the work on a hole.",
          cue: "board:5",
        },
        {
          say: "And always clamp the job, and keep gloves away from a turning drill.",
          cue: "board:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const teeth = rand.of([4, 6]);
    const each = rand.of([0.05, 0.1]);
    const rpm = rand.of([200, 300, 400]);
    const table = Math.round(teeth * each * rpm);
    const [n, turns, holes, ring] = rand.of([
      [24, 1, 10, 15],
      [30, 1, 5, 15],
      [32, 1, 4, 16],
      [36, 1, 2, 18],
    ] as const);
    const plate = rand.of([14, 17, 24]);
    const drill = 10;
    const speed = rand.of([500, 600]);
    const time = ((plate + 0.3 * drill) / (0.2 * speed)) * 60;
    return [
      number(
        `A cutter has ${teeth} teeth and turns at ${rpm} rpm. Each tooth should take ${each} mm. How fast does the table move?`,
        table,
        "mm/min",
        `$${each} \\times ${teeth} \\times ${rpm} = ${table}$ mm/min.`,
      ),
      number(
        `You cut a gear with ${n} teeth and use the circle with ${ring} holes. You make ${turns} full turn. How many holes do you go further?`,
        holes,
        "holes",
        `$40/${n} = ${turns}\\frac{${40 - n}}{${n}}$, and that part of ${ring} holes is $${ring} \\times \\frac{${40 - n}}{${n}} = ${holes}$ holes.`,
        1,
      ),
      sort(
        rand,
        "Milling machine or drilling machine?",
        {
          Milling: [
            "Knee and saddle",
            "Slots and gears",
            "The job moves sideways",
          ],
          Drilling: ["Chuck", "Step pulleys", "The tool is fed down"],
        },
        "In milling the table brings the job to the cutter. In drilling the job rests, and the spindle comes down.",
      ),
      number(
        `A drill of ${drill} mm goes through a plate of ${plate} mm at ${speed} rpm and 0.2 mm per turn. Add $0.3D$ for its tip. How many seconds does it take?`,
        Math.round(time * 10) / 10,
        "s",
        `The way is $${plate} + 3 = ${plate + 3}$ mm. The feed is $0.2 \\times ${speed} = ${0.2 * speed}$ mm/min. So it takes ${(time / 60).toFixed(3)} min, or ${time.toFixed(1)} s.`,
        3,
      ),
      order(
        rand,
        "Make an exact, smooth hole. Put the steps in order.",
        [
          "Mark and punch the centre",
          "Clamp the job on the table",
          "Drill a slightly smaller hole",
          "Ream it to size",
          "Measure the hole",
        ],
        "The reamer takes only a few tenths of a millimetre. It follows the hole, so the drill has to be in the right place first.",
      ),
      choice(
        rand,
        "The drill screams and its tip turns blue. What is wrong?",
        [
          "It turns too fast for its size and gets too hot",
          "The hole was punched",
          "The job was clamped too well",
          "There was too much cutting oil",
        ],
        "Blue steel has been too hot, and it is soft now. A lower speed and cutting oil keep the edge hard.",
      ),
    ];
  },
  viva: [
    {
      ask: "How does milling differ from turning on a lathe?",
      say: "In milling the cutter turns and the job is fed. On a lathe the job turns and the tool is fed.",
    },
    {
      ask: "What are the jobs of the knee and the saddle?",
      say: "The knee carries the table and moves it up and down. The saddle sits on the knee and moves the table in and out.",
    },
    {
      ask: "How does the power reach the milling cutter?",
      say: "From the motor over two pulleys to the gear box, and from there to the spindle and the cutter. A second motor feeds the table.",
    },
    {
      ask: "Name some milling operations.",
      say: "Face milling, end milling, slot milling, gear cutting, and also drilling and boring.",
    },
    {
      ask: "What is up milling?",
      say: "The teeth move against the feed of the job. The chip starts thin and gets thicker, and the job can't be pulled in.",
    },
    {
      ask: "What is indexing?",
      say: "Turning the job by an exact angle after each cut, so that the slots, flats or teeth have equal distances.",
    },
    {
      ask: "Why is it forty over n?",
      say: "The worm wheel in the dividing head has forty teeth. So forty turns of the crank make one turn of the job.",
    },
    {
      ask: "How does the power reach the drill?",
      say: "From the motor over the step pulleys and the belt to the spindle, and then over the chuck to the drill.",
    },
    {
      ask: "Why are there step pulleys?",
      say: "To change the speed. When I move the belt to another step, the spindle turns faster or slower.",
    },
    {
      ask: "What is the difference between drilling, boring and reaming?",
      say: "Drilling makes the hole. Boring makes it bigger and straight. Reaming gives it the exact size and a smooth wall.",
    },
    {
      ask: "What is countersinking for?",
      say: "It cuts a cone at the edge of the hole, so that the head of a screw sits level with the surface.",
    },
    {
      ask: "Why does a drill need a lower speed when it is bigger?",
      say: "Its edge is further from the centre and moves faster in each turn. The lower speed keeps the cutting speed the same.",
    },
  ],
};
export default lesson;
