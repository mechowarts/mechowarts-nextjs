import { arrow, box, circle, dot, line, path, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";

const lesson: Lesson = {
  id: "lab-cnc",
  course: "ME 2256",
  title: "CNC lathe and milling machine",
  topics: ["Study of a CNC lathe and a CNC milling machine"],
  asked:
    "One of the eleven experiments, on a Haas mill and a Haas lathe. You learn to start the machine, set its zero and read a short program.",
  recap: "board",
  stages: {
    axes: {
      label:
        "A CNC mill. X goes to the right along the table, Y goes away from you, and Z goes up with the spindle.",
      draw: [
        box(258, 30, 134, 90, "spindle", { part: "spindle" }),
        path("M308 120V176H342V120M308 134L342 148M308 154L342 168", {
          part: "tool",
          tone: "action",
        }),
        path(
          "M270 220H380V276H270ZM270 220L304 194H414L380 220M414 194V250L380 276",
          {
            part: "job",
          },
        ),
        path(
          "M90 310H450L540 246H414M270 246H180L90 310V336H450V310M450 336L540 272V246",
          {
            part: "table",
          },
        ),
        text(325, 249, "job", { part: "job" }),
        text(200, 283, "table", { part: "table" }),
        arrow(200, 160, 200, 60, { part: "z", tone: "action" }),
        text(170, 70, "Z", { part: "z", tone: "action" }),
        arrow(300, 372, 420, 372, { part: "x", tone: "action" }),
        text(450, 372, "X", { part: "x", tone: "action" }),
        arrow(530, 330, 610, 273, { part: "y", tone: "action" }),
        text(632, 250, "Y", { part: "y", tone: "action" }),
      ],
    },
    start: {
      steps: [
        "Air and main switch on",
        "Emergency stop **in**, then power on",
        "Stop **out**, press `RESET` twice",
        "Open and close the door",
        "`POWER UP`: the axes go home",
        "Clamp the job, load the tools",
      ],
    },
    offset: {
      label:
        "The job from above. The tool touches its left edge at minus 420 and its right edge at minus 340. The arrow G54 leads from the home of the machine to the centre of the job.",
      draw: [
        box(190, 130, 260, 180, [], { part: "job" }),
        circle(170, 220, 20, [], { part: "left", tone: "action" }),
        circle(470, 220, 20, [], { part: "right", tone: "action" }),
        text(100, 220, "−420", { part: "left", tone: "action" }),
        text(545, 220, "−340", { part: "right", tone: "action" }),
        dot(320, 220, { part: "zero", tone: "action" }),
        text(320, 262, "X0", { part: "zero", tone: "action" }),
        dot(620, 40, { part: "zero home" }),
        text(560, 34, "home", { part: "zero home" }),
        arrow(606, 48, 336, 210, { part: "zero" }),
        text(440, 90, "G54", { part: "zero" }),
        text(320, 345, "job", { part: "job" }),
      ],
    },
    program: {
      head: ["Block", "What happens"],
      rows: [
        ["`T1 M06`", "Tool 1 comes in"],
        ["`S1200 M03`", "Spindle on, 1200 rpm"],
        ["`G00 X10 Y10`", "Fast to the start"],
        ["`G01 Z-2 F100`", "Slowly into the job"],
        ["`G01 X70`", "Cuts to X 70"],
        ["`M30`", "End of the program"],
      ],
    },
    path: {
      label:
        "A plate with its zero at the lower left corner. The tool goes fast to the start with G00, cuts straight with G01 and makes a round corner against the clock with G03.",
      draw: [
        box(130, 60, 460, 276, [], { part: "plate" }),
        dot(130, 336, { part: "plate" }),
        text(130, 370, "X0 Y0", { part: "plate" }),
        line(40, 180, 166, 282, { part: "fast", dashed: true }),
        text(66, 150, "G00", { part: "fast" }),
        circle(176, 290, 12, [], { part: "fast straight" }),
        arrow(190, 290, 452, 290, { part: "straight", tone: "action" }),
        text(314, 262, "G01", { part: "straight", tone: "action" }),
        path("M452 290A92 92 0 0 0 544 198M544 198L532 212M544 198L556 212", {
          part: "arc",
          tone: "action",
        }),
        text(478, 216, "G03", { part: "arc", tone: "action" }),
        arrow(544, 190, 544, 100, { part: "straight", tone: "action" }),
      ],
    },
    board: {
      points: [
        "**Axes:** X right, Y back, Z up",
        "**Home:** the fixed point of the machine",
        "**`G54`:** the zero of your job",
        "**`G00`** fast, **`G01`** cuts, **`G02 G03`** arcs",
        "**`G90`** the place, **`G91`** the way",
        "**`M03`** spindle, **`M06`** tool, **`M30`** end",
      ],
    },
  },
  scenes: [
    {
      id: "axes",
      title: "Three axes",
      lines: [
        {
          say: "On an old machine your hands turn the wheels. On a CNC machine motors turn them, and a program tells them how far.",
          cue: "axes:table,spindle",
        },
        {
          say: "X goes left and right, and Y goes front and back. Z goes up and down with the spindle. Plus Z means away from the job.",
          cue: "axes:x,y,z",
        },
        {
          say: "The CNC lathe has only two. Z runs along the bar, and X across it. There X is written as a diameter.",
          cue: "axes:x,z",
        },
      ],
      stop: {
        question:
          "The program says Z minus 5. The zero is on top of the job. Where is the tool?",
        choices: [
          "5 mm above the job",
          "5 mm deep in the job",
          "5 mm to the left",
          "At its home",
        ],
        answer: 1,
        because:
          "Plus Z goes up and away. So a negative Z lies under the top face, inside the metal.",
      },
    },
    {
      id: "start",
      title: "Start the machine",
      lines: [
        {
          say: "Turn on the air and the main switch. The machine changes its tools with air. It has to be dry, because water makes rust.",
          cue: "start:1",
        },
        {
          say: "Keep the red emergency stop pressed while you switch the power on. So nothing can move by surprise.",
          cue: "start:2",
        },
        {
          say: "Release it, press reset, and close the door. Then power up sends the axes home.",
          cue: "start:5",
        },
        {
          say: "Home is a fixed corner of the machine. From there it counts every step, so it needs it first.",
          cue: "start:5",
        },
        {
          say: "Now clamp the job well and load the tools.",
          cue: "start:6",
        },
      ],
    },
    {
      id: "zero",
      title: "Tell it where the job is",
      lines: [
        {
          say: "The machine doesn't know where you clamped the job. You have to show it.",
          cue: "offset:job,home",
        },
        {
          say: "Touch the left edge and read X. Then touch the right edge. The middle of both is the centre.",
          cue: "offset:left,right",
          formula: "\\dfrac{-420 - 340}{2} = -380",
        },
        {
          say: "Store it as G fifty four. From now on, X zero in the program is the centre of your job.",
          text: "Store it as G54. From now on, X0 in the program is the centre of your job.",
          cue: "offset:zero,home",
          formula: "\\dfrac{-420 - 340}{2} = -380",
        },
        {
          say: "Every tool also has its own length. Bring its tip to the top of the job, and store it. G forty three calls it.",
          text: "Every tool also has its own length. Bring its tip to the top of the job, and store it. G43 calls it.",
          cue: "axes:tool,job,z",
          formula: "\\texttt{G43 H01}",
        },
      ],
      stop: {
        question:
          "You use a tool that is 10 mm longer, but you keep the old tool offset. What happens?",
        choices: [
          "It cuts 10 mm too deep",
          "It cuts 10 mm too high",
          "It cuts 10 mm to the side",
          "Nothing, the machine sees it",
        ],
        answer: 0,
        because:
          "The machine still thinks that the tip is 10 mm higher than it is. So the tool hits the job. This is a common crash.",
      },
    },
    {
      id: "program",
      title: "Read the program",
      lines: [
        {
          say: "A program is a list, and each line is a block. The machine does one block after the other.",
          cue: "program:4",
        },
        {
          say: "G zero zero is a fast move through the air. G zero one is a straight cut, at the feed that you write behind F.",
          text: "G00 is a fast move through the air. G01 is a straight cut, at the feed that you write behind F.",
          cue: "path:fast,straight",
        },
        {
          say: "G zero two makes an arc with the clock, and G zero three makes one against it.",
          text: "G02 makes an arc with the clock, and G03 makes one against it.",
          cue: "path:arc",
        },
        {
          say: "M codes are switches: spindle on, tool change, coolant, end.",
          cue: "program:6",
        },
        {
          say: "Look at the graphics first. Then run it block by block, with the door closed and your hand on feed hold.",
          cue: "path:plate,fast,straight,arc",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Show the three axes with your hand. Then say what home is, and what the zero of the job is.",
          cue: "board:3",
        },
        {
          say: "Know the move codes. Zero zero is fast, zero one cuts, and two and three make arcs.",
          text: "Know the move codes. 00 is fast, 01 cuts, and 02 and 03 make arcs.",
          cue: "board:4",
        },
        {
          say: "With G ninety you write the place. With G ninety one you write the way from here.",
          text: "With G90 you write the place. With G91 you write the way from here.",
          cue: "board:5",
        },
        {
          say: "And M zero three starts the spindle, zero six changes the tool, and thirty ends the program.",
          text: "And M03 starts the spindle, M06 changes the tool, and M30 ends the program.",
          cue: "board:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const left = rand.of([310, 360, 410]);
    const wide = rand.of([60, 80, 100]);
    const feed = rand.of([120, 150, 200]);
    const length = rand.of([300, 450, 600]);
    const now = rand.of([30, 45, 60]);
    const way = rand.of([10, 15, 20]);
    return [
      number(
        `The tool touches the left edge at X −${left} and the right edge at X −${left - wide}. Which X do you store for the centre?`,
        -(left - wide / 2),
        "mm",
        `Add both and halve: $\\frac{-${left} - ${left - wide}}{2} = -${left - wide / 2}$ mm. The radius of the tool cancels out, because it touches from both sides.`,
        1,
      ),
      choice(
        rand,
        "The tool stands above the job. The next block is `G00 Z-5`. What is wrong with it?",
        [
          "The tool runs into the metal at full speed",
          "The spindle turns the wrong way",
          "The tool stops above the job",
          "The block has no X",
        ],
        "`G00` is only for moves through the air. To go into the metal, use `G01` with a feed.",
      ),
      order(
        rand,
        "Start the machine. Put the steps in order.",
        [
          "Air and main switch on",
          "Power on with the emergency stop pressed",
          "Release the stop and press reset",
          "Send the axes home",
          "Set the zero of the job",
          "Check the graphics",
          "Cycle start",
        ],
        "The offsets are measured from home, so the machine has to go home first.",
      ),
      sort(
        rand,
        "G code or M code?",
        {
          "G code": ["Fast move", "Arc", "Work in millimetres"],
          "M code": ["Spindle on", "Coolant on", "Change the tool"],
        },
        "G codes say how the tool moves and in which units. M codes switch something on the machine.",
      ),
      number(
        `A cut is ${length} mm long, and the block says \`F${feed}\`. How long does it take?`,
        length / feed,
        "min",
        `F is in mm per minute. So it takes $${length}/${feed} = ${length / feed}$ min.`,
      ),
      number(
        `The tool is at X ${now}. The next block is \`G91 G01 X-${way}\`. At which X does it stop?`,
        now - way,
        "mm",
        `With \`G91\` the number is the way from here: $${now} - ${way} = ${now - way}$. With \`G90\` it would go to X −${way}.`,
        1,
      ),
    ];
  },
  viva: [
    {
      ask: "What does CNC mean, and what is it good for?",
      say: "Computer numerical control. A program moves the axes, so the parts are exact and all the same, and hard shapes are possible.",
    },
    {
      ask: "Name the axes of the mill and of the lathe.",
      say: "The mill has X, Y and Z, and Z is the spindle. The lathe has Z along the bar and X across it.",
    },
    {
      ask: "Why does the machine go home first?",
      say: "Home is its fixed point. The control counts all places from there, so it has to find it after the power was off.",
    },
    {
      ask: "What is a work offset?",
      say: "It is the way from the home of the machine to the zero of my job. We store it as G fifty four.",
    },
    {
      ask: "Why does each tool need an offset of its own?",
      say: "The tools have different lengths. With the offset, the tip of each one reaches the same height.",
    },
    {
      ask: "What is the difference between G codes and M codes?",
      say: "G codes tell the tool how to move. M codes switch things of the machine, like the spindle or the coolant.",
    },
    {
      ask: "What is the difference between G zero zero and G zero one?",
      say: "G zero zero moves at full speed and must not cut. G zero one moves in a straight line at the feed I give.",
    },
    {
      ask: "What is the difference between G ninety and G ninety one?",
      say: "With G ninety the numbers are places, measured from zero. With G ninety one they are steps from where the tool stands.",
    },
    {
      ask: "How do you stop the machine if something looks wrong?",
      say: "With feed hold, the axes stop. If there is danger, I hit the emergency stop, and everything stops.",
    },
    {
      ask: "Why do you run the graphics first?",
      say: "It shows the way of the tool without cutting. So I find a wrong sign or number before it breaks a tool.",
    },
    {
      ask: "Where does the G code come from?",
      say: "I can write it by hand, fill in a template on the machine, or let a CAM program make it from the drawing.",
    },
  ],
};
export default lesson;
