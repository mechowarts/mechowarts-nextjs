import { arrow, box, circle, line, path, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { hatch, vernier } from "./parts";

const teeth = (x: number, y: number, count: number) =>
  Array.from({ length: count }, (_, i) => `M${x + i * 20} ${y}l14 12v-12`).join(
    "",
  );
const threads = (x: number, from: number, to: number, side: 1 | -1) => {
  let d = `M${x} ${from}`;
  for (let y = from; y < to; y += 14) d += `l${7 * side} 7l${-7 * side} 7`;
  return d;
};

const lesson: Lesson = {
  id: "lab-hand-tools",
  course: "ME 2256",
  title: "Hand tools: measure, mark, cut and hold",
  topics: [
    "Hand tools and safety equipment in the machine shop",
    "Hand tools and safety equipment in the welding and sheet metal shop",
  ],
  asked:
    "Two of the eleven experiments, and the newest series starts with fifteen hand tools. The report wants a sketch and the use of each, and quizzes ask what each one is for.",
  recap: "board",
  stages: {
    mark: {
      label:
        "A plate with a try square against its edge. A scriber draws a line along the blade. A steel rule lies below.",
      draw: [
        box(200, 120, 360, 200, [], { part: "plate" }),
        box(156, 100, 44, 240, [], { part: "square" }),
        box(200, 190, 330, 26, [], { part: "square" }),
        line(210, 183, 430, 183, { part: "scriber", tone: "action" }),
        path("M430 183L446 158L540 40L552 50L456 166Z", {
          part: "scriber",
          tone: "action",
        }),
        box(290, 335, 300, 34, [], { part: "rule" }),
        path(
          Array.from(
            { length: 14 },
            (_, i) => `M${310 + i * 20} 335v${i % 5 ? 10 : 18}`,
          ).join(""),
          { part: "rule" },
        ),
        text(610, 90, "scriber", { part: "scriber", tone: "action" }),
        text(178, 385, "try square", { part: "square" }),
        text(440, 395, "steel rule", { part: "rule" }),
      ],
    },
    centre: {
      label:
        "On the left a divider scribes a circle around the centre. On the right a hammer hits a centre punch, which leaves a small dent in the plate.",
      draw: [
        box(40, 180, 260, 200, [], { part: "plate" }),
        path("M170 200V360M80 280H260", { part: "plate", dashed: true }),
        circle(170, 280, 50, [], { part: "divider", tone: "action" }),
        path("M170 280L186 60H204L220 280M182 120H208", { part: "divider" }),
        circle(195, 48, 12, [], { part: "divider" }),
        text(90, 100, "divider", { part: "divider" }),
        path("M400 320H488L500 334L512 320H640V370H400Z", { part: "job" }),
        path("M486 180H514V286L500 328L486 286Z", {
          part: "punch",
          tone: "action",
        }),
        box(478, 98, 44, 78, [], { part: "hammer" }),
        circle(500, 80, 18, [], { part: "hammer" }),
        box(522, 122, 140, 18, [], { part: "hammer" }),
        text(600, 70, "hammer", { part: "hammer" }),
        text(590, 245, "punch", { part: "punch", tone: "action" }),
      ],
    },
    cut: {
      label:
        "A hacksaw with its teeth pointing forward, away from the handle. Below it a file with its handle.",
      draw: [
        path("M150 110V50H560V110", { part: "saw" }),
        path("M150 60H110V150H70V40H110", { part: "saw" }),
        line(140, 110, 570, 110, { part: "saw blade" }),
        path(teeth(170, 110, 18), { part: "saw blade", tone: "action" }),
        arrow(260, 165, 430, 165, { part: "saw blade", tone: "action" }),
        text(345, 200, "cuts on the push", {
          part: "saw blade",
          tone: "action",
        }),
        path("M170 280H560L600 290V320L560 330H170Z", { part: "file" }),
        path("M170 295L120 290H60V320H120L170 315", { part: "file" }),
        hatch([176, 282, 380, 46], { part: "file" }, 14),
        text(370, 372, "file", { part: "file" }),
      ],
    },
    thread: {
      label:
        "On the left a tap cuts a thread inside a hole. On the right a die cuts a thread on the outside of a rod.",
      draw: [
        path("M60 220H160V330H60ZM200 220H300V330H200Z", { part: "tap" }),
        hatch([60, 220, 100, 110], { part: "tap" }),
        hatch([200, 220, 100, 110], { part: "tap" }),
        path(`M166 110V170M194 110V170`, { part: "tap" }),
        path(
          threads(166, 170, 300, -1) +
            threads(194, 170, 300, 1) +
            "M166 310L172 322H188L194 310",
          { part: "tap", tone: "action" },
        ),
        path("M80 98H280V110H80Z", { part: "tap" }),
        text(180, 62, "tap", { part: "tap", tone: "action" }),
        text(180, 372, "inside thread", { part: "tap" }),
        path("M478 230V340H522V230", { part: "die" }),
        path(threads(478, 130, 230, -1) + threads(522, 130, 230, 1), {
          part: "die",
          tone: "action",
        }),
        path("M478 130H522", { part: "die" }),
        path("M400 190H470V226H400ZM530 190H600V226H530Z", { part: "die" }),
        path("M400 208H350M600 208H650", { part: "die" }),
        text(500, 90, "die", { part: "die", tone: "action" }),
        text(500, 372, "outside thread", { part: "die" }),
      ],
    },
    caliper: {
      label:
        "The scales of a slide caliper. The zero of the vernier stands after 14 millimetres, and its seventh line meets a line of the main scale.",
      draw: vernier(14.7),
    },
    others: {
      head: ["Tool", "Its job"],
      rows: [
        ["Mallet", "Shapes sheet"],
        ["Snip", "Cuts thin sheet"],
        ["Chipping hammer", "Knocks slag off"],
        ["Vice, C clamp", "Hold the job still"],
        ["Tongs", "Hold hot metal"],
      ],
    },
    board: {
      points: [
        "**Measure:** steel rule, calipers",
        "**Check:** try square, 90°",
        "**Mark:** scriber, divider, punch",
        "**Cut:** hacksaw, file, chisel, snip",
        "**Thread:** tap inside, die outside",
        "**Hold:** vice, clamp, pliers, tongs",
      ],
    },
  },
  scenes: [
    {
      id: "mark",
      title: "Measure and mark",
      lines: [
        {
          say: "Don't learn fifteen names as a list. Follow one job instead: a steel plate with a threaded hole.",
          cue: "mark:plate",
        },
        {
          say: "Measure with the steel rule. Then hold the try square against the edge. It gives you exactly ninety degrees.",
          cue: "mark:square,rule",
        },
        {
          say: "The scriber is a sharp steel needle. It scratches a thin line that doesn't rub off.",
          cue: "mark:scriber,square",
        },
        {
          say: "The divider has two sharp legs. It scratches circles, and it carries a length from one place to another.",
          cue: "centre:divider",
        },
        {
          say: "Now hit the punch once. Its small dent holds the drill, so that the drill can't slide away.",
          cue: "centre:punch,hammer,job",
        },
      ],
      stop: {
        question: "Why do you punch the centre before you drill?",
        choices: [
          "To make the hole deeper",
          "To keep the drill from sliding away",
          "To cool the drill",
          "To make the plate softer",
        ],
        answer: 1,
        because:
          "The tip of a drill doesn't cut well and slides on a smooth face. The dent holds it in the right place.",
      },
    },
    {
      id: "cut",
      title: "Cut and thread",
      lines: [
        {
          say: "The teeth of a hacksaw point forward. So press while you push, and lift a little when you pull back.",
          cue: "cut:saw,blade",
        },
        {
          say: "A file also cuts on the push. A flat file is for flat faces, a round one for holes, and a half round one for both.",
          cue: "cut:file",
        },
        {
          say: "The tap cuts a thread inside a hole. The die cuts a thread on the outside of a rod.",
          cue: "thread:tap,die",
        },
        {
          say: "Drill the hole smaller than the bolt, so that metal is left for the thread. Take the diameter, minus the pitch.",
          cue: "thread:tap",
          formula: "d_{drill} = D - P",
        },
        {
          say: "Go half a turn forward, then a quarter turn back. That breaks the chip, and the tap doesn't snap.",
          cue: "thread:tap",
          formula: "",
        },
      ],
      stop: {
        question:
          "Which hole do you drill for an M8 thread with a pitch of 1.25 mm?",
        choices: ["8 mm", "9.25 mm", "6.75 mm", "5.5 mm"],
        answer: 2,
        because:
          "$8 - 1.25 = 6.75$ mm. In a hole of 8 mm the tap would find nothing to cut.",
      },
    },
    {
      id: "read",
      title: "Read the slide caliper",
      lines: [
        {
          say: "First look at the zero of the lower scale. It stands a bit after fourteen. So we have fourteen millimetres and some more.",
          text: "First look at the zero of the lower scale. It stands a bit after 14. So we have 14 mm and some more.",
          cue: "caliper:main,vernier",
        },
        {
          say: "Now find the one line below that meets a line above. It is number seven. So we add seven tenths.",
          text: "Now find the one line below that meets a line above. It is number 7. So we add 0.7 mm.",
          cue: "caliper:meet",
          formula: "14 + 7 \\times 0.1 = 14.7 \\text{ mm}",
        },
        {
          say: "Close the jaws before you measure. If it doesn't show zero then, take that error away from each reading.",
          cue: "caliper",
          formula: "\\text{size} = \\text{reading} - \\text{zero error}",
        },
      ],
    },
    {
      id: "others",
      title: "Sheet metal and safety",
      lines: [
        {
          say: "The welding shop has tools for sheet metal. The mallet has a soft head, so it leaves no marks. The snip cuts like scissors.",
          cue: "others:2",
        },
        {
          say: "The chipping hammer is only for slag. And hot metal is held with tongs, never by hand.",
          cue: "others:5",
        },
        {
          say: "Wear closed shoes and safety glasses. Never use a file without its handle, or a hammer with a loose head.",
          cue: "others:5",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "They show you a tool, and you say its name and its job. So sort them in your head.",
          cue: "board:1",
        },
        {
          say: "Some measure and check. Some mark the job.",
          cue: "board:3",
        },
        {
          say: "Some cut, and two of them make threads. The tap works inside, and the die outside.",
          cue: "board:5",
        },
        {
          say: "And some only hold. Then you can answer for every tool on the bench.",
          cue: "board:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const [size, pitch] = rand.of([
      [6, 1],
      [10, 1.5],
      [12, 1.75],
      [16, 2],
    ] as const);
    const whole = rand.of([9, 12, 17, 23]);
    const fits = rand.of([3, 4, 6, 8]);
    const error = rand.of([0.1, 0.2]);
    const real = whole + fits / 10 - error;
    return [
      sort(
        rand,
        "What is each tool for?",
        {
          "Measure or check": ["Steel rule", "Outside caliper", "Try square"],
          Mark: ["Scriber", "Divider", "Centre punch"],
          Hold: ["C clamp", "Bench vice"],
        },
        "Marking tools leave a line or a dent. Measuring tools leave nothing. Clamp and vice keep the job still.",
      ),
      order(
        rand,
        "Make a threaded hole in a plate. Put the steps in order.",
        [
          "Scribe two lines that cross",
          "Punch the crossing point",
          "Drill the smaller hole",
          "Countersink the edge a little",
          "Cut the thread with the taps",
        ],
        "The lines give the place, and the punch holds the drill. The thread comes last, because it needs its hole.",
      ),
      number(
        `Which drill do you take for an M${size} thread with a pitch of ${pitch} mm?`,
        size - pitch,
        "mm",
        `$${size} - ${pitch} = ${size - pitch}$ mm. The tap then cuts the thread into the metal that is left.`,
        1,
      ),
      number(
        `The vernier zero stands after ${whole} mm, and its line ${fits} meets a line above. With closed jaws the caliper shows +${error} mm. How big is the job?`,
        real,
        "mm",
        `The reading is $${whole} + 0.${fits} = ${(whole + fits / 10).toFixed(1)}$ mm. Take away the zero error: ${real.toFixed(1)} mm.`,
        0.2,
      ),
      choice(
        rand,
        "You have to flatten a bent sheet and leave no marks on it. What do you take?",
        ["Mallet", "Ball peen hammer", "Chipping hammer", "Chisel"],
        "Its head is wood, rubber or plastic, which is softer than the sheet. A steel hammer leaves dents.",
      ),
      choice(
        rand,
        "A hacksaw slides over the metal and hardly cuts. What is most likely wrong?",
        [
          "The blade was put in with its teeth backwards",
          "The frame is too long",
          "The cut was marked with a scriber",
          "The job is held in a vice",
        ],
        "The teeth have to point away from the handle, because we press on the push. Turned around, they only rub.",
      ),
    ];
  },
  viva: [
    {
      ask: "What do you check with a try square?",
      say: "Whether two faces stand at exactly ninety degrees. I also use it to mark lines at a right angle to an edge.",
    },
    {
      ask: "What is the least count of a slide caliper?",
      say: "It is the smallest step that it can show: one main division minus one vernier division. It is often a tenth, a twentieth or a fiftieth of a millimetre.",
    },
    {
      ask: "What is the difference between a tap and a die?",
      say: "A tap cuts a thread inside a hole, as in a nut. A die cuts a thread on the outside of a rod, as on a bolt.",
    },
    {
      ask: "Why is the drilled hole smaller than the thread?",
      say: "The tap needs metal to cut the thread from. The hole is the thread diameter minus the pitch.",
    },
    {
      ask: "Outside caliper and inside caliper: how do you tell them apart?",
      say: "The legs of the outside caliper bend inwards, to go around a shaft. The legs of the inside caliper turn outwards, to touch the wall of a hole.",
    },
    {
      ask: "Why use a simple caliper when there is a slide caliper?",
      say: "It is cheap and strong, and it reaches places that a slide caliper can't. It has no scale, so we hold it against a rule.",
    },
    {
      ask: "In which direction do the teeth of a hacksaw point?",
      say: "Forward, away from the handle. It cuts on the push stroke.",
    },
    {
      ask: "Which files do you know?",
      say: "Flat, round, half round, square and triangular. The shape follows the face that you work on.",
    },
    {
      ask: "What is a ball peen hammer for?",
      say: "The flat face strikes punches and chisels. The round end shapes metal and spreads the head of a rivet.",
    },
    {
      ask: "What does a wheel dresser do?",
      say: "It cleans a grinding wheel and makes it rough and true again, when the wheel is smooth or filled with metal.",
    },
    {
      ask: "What does a wire gauge measure?",
      say: "The thickness of wire or sheet. You find the slot that just fits, and read its number. A higher number means a thinner wire.",
    },
    {
      ask: "Which safety gear do you wear in the workshop?",
      say: "Safety glasses, closed shoes and an apron, and gloves for hot or sharp parts. Sleeves, hair and scarves must be tied.",
    },
  ],
};
export default lesson;
