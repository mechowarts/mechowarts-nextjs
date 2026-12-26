import { arrow, box, line, path, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { sand } from "./parts";

const lesson: Lesson = {
  id: "lab-foundry",
  course: "ME 2256",
  title: "Foundry: making a green sand mould",
  topics: [
    "Hand tools and safety equipment in the foundry shop",
    "Green sand mould with a single piece pattern",
    "Green sand mould with a split pattern",
  ],
  asked:
    "Three of the eleven experiments are about it. Lab quizzes ask what each tool and each part of the mould is for, and the report wants the steps in order.",
  recap: "board",
  stages: {
    mould: {
      label:
        "A cut through the finished mould. The hollow lies at the top of the drag. A tapered runner hole and a riser hole go up through the cope, and gates join them to the hollow.",
      draw: [
        sand(
          [90, 90, 500, 120],
          [
            [142, 90, 56, 120],
            [490, 90, 40, 120],
          ],
          { part: "sand cope" },
        ),
        sand([90, 210, 500, 130], [[150, 205, 380, 90]], {
          part: "sand drag",
        }),
        path("M142 90H90V210H156M198 90H490M530 90H590V210H526", {
          part: "cope",
        }),
        path("M90 210V340H590V210", { part: "drag" }),
        line(184, 210, 496, 210, { part: "cope drag" }),
        box(60, 344, 560, 22, [], { part: "board" }),
        path("M142 90L156 210M198 90L184 210", {
          part: "runner",
          tone: "action",
        }),
        path("M490 90L496 210M530 90L526 210", {
          part: "riser",
          tone: "action",
        }),
        path("M156 210V230H250M430 230H526V210", {
          part: "gate",
          tone: "action",
        }),
        path("M250 210V290H430V210M310 210L340 246L370 210", {
          part: "cavity",
          tone: "action",
        }),
        path("M260 90V180M340 90V180M420 90V180", { part: "vents" }),
        path("M170 70V216H262V275H418V216H510V80", {
          part: "flow",
          only: true,
          moves: true,
        }),
        text(44, 150, "cope", { part: "cope" }),
        text(44, 275, "drag", { part: "drag" }),
        text(170, 40, "runner", { part: "runner", tone: "action" }),
        text(510, 40, "riser", { part: "riser", tone: "action" }),
        text(340, 40, "vents", { part: "vents" }),
        text(340, 392, "bottom board", { part: "board" }),
      ],
    },
    patterns: {
      label:
        "On the left a V block, a single piece pattern. On the right a round pattern that is split along its middle, with two pins between the halves.",
      draw: [
        path(
          "M40 330V190H100L150 260L200 190H260V330ZM40 190L80 150H140L160 178M200 190L240 150H300V290L260 330M260 190L300 150",
          { part: "single" },
        ),
        text(165, 380, "single piece", { part: "single" }),
        path("M390 180A110 90 0 0 1 610 180ZM390 250A110 90 0 0 0 610 250Z", {
          part: "split",
        }),
        path("M440 180V204H456V180M544 180V204H560V180", {
          part: "split pins",
          tone: "action",
        }),
        path("M440 250V228H456V250M544 250V228H560V250", {
          part: "split pins",
          tone: "action",
        }),
        text(500, 380, "split", { part: "split" }),
        text(500, 140, "cope", { part: "split" }),
        text(500, 290, "drag", { part: "split" }),
      ],
    },
    first: {
      label:
        "The drag stands upside down on the board. The pattern lies flat on the board, and a rammer packs the sand around it.",
      draw: [
        sand(
          [140, 170, 400, 150],
          [
            [250, 240, 180, 80],
            [470, 160, 60, 60],
          ],
          {
            part: "ram",
          },
        ),
        path("M140 150V320M540 150V320", { part: "box" }),
        box(100, 320, 480, 26, [], { part: "box" }),
        path("M250 320V240H430V320M310 320L340 284L370 320", {
          part: "pattern",
          tone: "action",
        }),
        path("M140 170H540", { part: "ram" }),
        path("M492 30H508V130H492ZM478 130H522V165L500 190L478 165Z", {
          part: "rammer ram",
          tone: "action",
        }),
        arrow(555, 60, 555, 130, { part: "rammer ram", tone: "action" }),
        text(70, 240, "drag", { part: "box" }),
        text(340, 215, "pattern", { part: "pattern", tone: "action" }),
        text(340, 380, "board", { part: "box" }),
      ],
    },
    lift: {
      label:
        "The cope is lifted away. A draw spike pulls the pattern straight up out of the drag.",
      draw: [
        path("M150 40V90H590V40", { part: "cope" }),
        text(370, 45, "cope is off", { part: "cope" }),
        sand([110, 260, 460, 110], [[240, 250, 200, 90]], { part: "drag" }),
        path("M110 260V370H570V260H430V340H250V260H110", { part: "drag" }),
        path("M250 230V150H430V230ZM310 150L340 186L370 150", {
          part: "pattern",
          tone: "action",
        }),
        path("M400 170V104M388 104H412", { part: "spike pattern" }),
        arrow(210, 220, 210, 150, { part: "spike pattern", tone: "action" }),
        text(70, 315, "drag", { part: "drag" }),
        text(520, 140, "draw spike", { part: "spike pattern" }),
      ],
    },
    faults: {
      head: ["What we see", "Why"],
      rows: [
        ["Gas holes", "Wet sand, no vents"],
        ["Sand in the metal", "Loose sand"],
        ["A step", "Halves not lined up"],
        ["A dip on top", "Riser too small"],
      ],
    },
    board: {
      steps: [
        "**Drag:** pattern on the board, ram, level",
        "**Turn** the drag over, parting sand",
        "**Cope:** two pins, ram, vent",
        "**Open:** pins out, cope off, pattern out",
        "**Finish:** cut gates, clean, close, clamp",
        "**Pour:** dry tools, no stop",
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "A hollow in the sand",
      lines: [
        {
          say: "Casting is like making ice in a tray. First we need a hollow with the shape of the part.",
          cue: "mould:cavity",
        },
        {
          say: "A pattern makes the hollow. It is a wooden copy of the part. In our shop the first one is a V block.",
          cue: "patterns:single",
        },
        {
          say: "Green sand means damp sand. It is silica sand with clay and a little water. The clay holds the grains together.",
          cue: "mould:sand",
        },
        {
          say: "The box is called a flask, and it has two halves. The cope is on top, and the drag is below.",
          cue: "mould:cope,drag",
        },
        {
          say: "Metal goes down the runner hole, through a gate and into the hollow. Then it rises in the riser.",
          cue: "mould:flow,runner,gate,cavity,riser",
        },
        {
          say: "Our shop calls this tall pin the runner. Many books call the hole that it leaves the sprue.",
          cue: "mould:runner",
        },
      ],
    },
    {
      id: "drag",
      title: "First the drag",
      lines: [
        {
          say: "Put the drag upside down on the board. The pattern lies inside, with its V groove down.",
          cue: "first:box,pattern",
        },
        {
          say: "Dust it with parting sand. This dry sand stops the green sand from sticking.",
          cue: "first:pattern",
        },
        {
          say: "Now fill in the sand in layers, and pack each one with the hand rammer. Then level it with the straight edge.",
          cue: "first:rammer,ram",
        },
        {
          say: "Pack it firmly, but don't make it as hard as stone. Hot gas has to find a way out between the grains.",
          cue: "first:ram",
        },
      ],
      stop: {
        question: "Why do we use parting sand?",
        choices: [
          "It makes the sand stronger",
          "It keeps the two halves and the pattern from sticking",
          "It lets the gas out",
          "It cools the metal faster",
        ],
        answer: 1,
        because:
          "Parting sand is dry and has no clay, so nothing sticks to it. We use it on the pattern and on the joint of cope and drag.",
      },
    },
    {
      id: "cope",
      title: "Then the cope",
      lines: [
        {
          say: "Turn the drag over and set the cope on it. Place the runner pin and the riser pin, and ram the cope.",
          cue: "mould:cope,runner,riser",
        },
        {
          say: "Push the vent wire into the sand many times. It should stop just above the pattern.",
          cue: "mould:vents",
        },
        {
          say: "Pull out the pins and lift off the cope. Screw the draw spike in, tap it to loosen the pattern, and lift straight up.",
          cue: "lift:spike,pattern",
        },
        {
          say: "Now cut the gates with the gate cutter. Take out loose sand with the lifter, close the box and clamp it.",
          cue: "mould:gate,cavity",
        },
      ],
      stop: {
        question: "When do we cut the gates?",
        choices: [
          "Before the drag is rammed",
          "After the pattern is out",
          "After the metal is poured",
          "While the cope is rammed",
        ],
        answer: 1,
        because:
          "The gates run in the face of the drag. We can only reach it when the cope is off, and the pattern has to be out first.",
      },
    },
    {
      id: "split",
      title: "A split pattern",
      lines: [
        {
          say: "A round part can't come out of the sand in one piece. Its widest place is in the middle.",
          cue: "patterns:split",
        },
        {
          say: "So the pattern is split there. One half is rammed in the drag and the other half in the cope. Small pins line them up.",
          cue: "patterns:split,pins",
        },
      ],
    },
    {
      id: "faults",
      title: "What goes wrong",
      lines: [
        {
          say: "Gas holes come from wet sand, hard ramming or missing vents. The water turns to steam and can't leave.",
          cue: "faults:1",
        },
        {
          say: "Loose sand ends up in the metal. And if the halves don't line up, the part has a step.",
          cue: "faults:3",
        },
        {
          say: "Metal shrinks when it gets solid. The riser keeps some of it liquid, and fills the gap.",
          cue: "faults:4",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "The board wants the steps in order. First the drag, with its pattern on the board.",
          cue: "board:1",
        },
        {
          say: "Turn it over. Then make the cope, with its two pins and the vents.",
          cue: "board:3",
        },
        {
          say: "Open it, take the pattern out, cut the gates and close it again.",
          cue: "board:5",
        },
        {
          say: "Wear gloves, a face shield and shoes. And keep water away. A wet tool makes liquid metal explode.",
          cue: "board:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const mass = rand.of([20, 25, 40, 50]);
    const water = rand.of([4, 6, 8]);
    return [
      order(
        rand,
        "Put the steps for the mould of a V block in order.",
        [
          "Ram the drag around the pattern",
          "Turn the drag over and dust the joint",
          "Ram the cope around the two pins",
          "Take out the pins and lift off the cope",
          "Draw the pattern and cut the gates",
          "Close the box and clamp it",
        ],
        "The drag comes first, because the pattern lies in it. The gates come late, because the joint must be open.",
      ),
      sort(
        rand,
        "What is each tool for?",
        {
          "Packs or levels": ["Hand rammer", "Straight edge"],
          "Makes a way for gas or metal": ["Vent wire", "Runner pin"],
          "Repairs the mould": ["Lifter", "Trowel", "Heart and square"],
        },
        "Rammer and straight edge work on the whole box. The vent wire and the pins leave holes. The small tools smooth and clean the open mould.",
      ),
      choice(
        rand,
        "The casting has round, smooth holes just under its skin. What should you change?",
        [
          "Use drier sand and more vents",
          "Ram the sand harder",
          "Add more clay and water",
          "Pour colder metal",
        ],
        "Smooth round holes are gas. Less water makes less steam, and vents let it out. Harder sand would close the way out.",
      ),
      number(
        `You mix ${mass} kg of moulding sand, and ${water}% of its mass has to be water. How much water is that?`,
        (mass * water) / 100,
        "kg",
        `$${mass} \\times ${water / 100} = ${Number(((mass * water) / 100).toFixed(2))}$ kg. More than this makes steam, and less lets the sand crumble.`,
      ),
      choice(
        rand,
        "Which part needs a split pattern most?",
        [
          "A round bar that lies in the sand",
          "A flat plate",
          "A V block with its flat side up",
          "A cone that stands on its wide end",
        ],
        "A lying round bar is widest in the middle, so one half has to come out upwards and the other half downwards.",
      ),
      sort(
        rand,
        "Is it in the cope or in the drag of our V block mould?",
        {
          Cope: ["Runner hole", "Riser hole", "Vents"],
          Drag: ["Hollow of the V block", "Gates"],
        },
        "The V block sits in the drag with its top at the joint. The gates are cut in the face of the drag, and all tall holes go through the cope.",
      ),
    ];
  },
  viva: [
    {
      ask: "What is green sand?",
      say: "Damp moulding sand. It is a mix of silica sand, clay and water, and we pour while it is still damp.",
    },
    {
      ask: "Why is it called green?",
      say: "It has nothing to do with the colour. Green means that the mould isn't dried or baked before pouring.",
    },
    {
      ask: "What are the cope and the drag?",
      say: "They are the two halves of the flask. The cope is the upper half, and the drag is the lower half.",
    },
    {
      ask: "What does the runner pin do, and what does the riser do?",
      say: "The runner pin leaves the hole where we pour. The riser shows that the mould is full, lets air out and feeds metal while the part shrinks.",
    },
    {
      ask: "Why is the runner hole wider at the top?",
      say: "Falling metal gets faster and thinner. A tapered hole stays full, so it doesn't pull air in. The pin also comes out easily.",
    },
    {
      ask: "What is the vent wire for?",
      say: "It makes thin holes in the sand, so that steam and gas can leave while we pour.",
    },
    {
      ask: "What is the difference between green sand and parting sand?",
      say: "Green sand has clay and water, so it sticks. Parting sand is dry and has no clay, so it keeps surfaces apart.",
    },
    {
      ask: "When do you use a split pattern?",
      say: "When the part is widest in the middle, such as a round bar. One half goes into the cope and the other into the drag.",
    },
    {
      ask: "Why is a pattern bigger than the casting?",
      say: "The metal shrinks when it cools, and some of it is machined off later. The pattern is bigger by these allowances.",
    },
    {
      ask: "What happens if the sand is rammed too hard?",
      say: "The gas can't pass between the grains. It stays in the metal and leaves blow holes.",
    },
    {
      ask: "What does the draw spike do?",
      say: "It is pushed or screwed into the pattern. We tap it to loosen the pattern, and then lift the pattern out with it.",
    },
    {
      ask: "Which safety gear do you need in the foundry?",
      say: "Heat proof gloves, a face shield, an apron and closed shoes. Everything that touches liquid metal has to be dry.",
    },
  ],
};
export default lesson;
