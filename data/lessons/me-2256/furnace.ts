import { arrow, box, circle, line, path, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { hatch } from "./parts";

/** Turns points around (x, y) and joins them to a path. */
function turned(
  points: [number, number][],
  [x, y]: [number, number],
  degrees: number,
) {
  const a = (degrees * Math.PI) / 180;
  return points
    .map(([px, py], i) => {
      const tx = x + (px - x) * Math.cos(a) - (py - y) * Math.sin(a);
      const ty = y + (px - x) * Math.sin(a) + (py - y) * Math.cos(a);
      return `${i ? "L" : "M"}${tx.toFixed(1)} ${ty.toFixed(1)}`;
    })
    .join("");
}
const pivot: [number, number] = [430, 190];

const lesson: Lesson = {
  id: "lab-furnace",
  course: "ME 2256",
  title: "Tilting crucible furnace: melting and pouring",
  topics: ["Study of a tilting type crucible furnace"],
  asked:
    "One of the eleven experiments is a study of this furnace. The report wants its drawing, its parts and the steps, and quizzes ask about the crucible, the fuel and the tilting.",
  recap: "board",
  stages: {
    furnace: {
      label:
        "A cut through the furnace. Oil from a tank and air from a blower meet in a burner. The flame turns around the crucible inside a wall of fire brick. A wheel with a gear box tilts it.",
      draw: [
        box(20, 40, 120, 90, "oil", { part: "oil" }),
        path("M80 130V210H230V296", { part: "oil" }),
        circle(80, 310, 46, "air", { part: "air" }),
        path("M126 296H270M126 324H270", { part: "air" }),
        path("M270 286V334L300 322V298Z", { part: "burner" }),
        path("M300 110V350H530V110", { part: "shell" }),
        path("M334 110V318H496V110", { part: "brick" }),
        hatch([300, 110, 34, 240], { part: "brick" }),
        hatch([496, 110, 34, 240], { part: "brick" }),
        hatch([334, 318, 162, 32], { part: "brick" }),
        path("M365 90V230Q365 272 415 272Q465 272 465 230V90", {
          part: "crucible",
          tone: "action",
        }),
        path("M369 150H461", { part: "metal crucible", tone: "action" }),
        path("M385 276H445V318H385Z", { part: "crucible" }),
        path("M300 310H345Q350 295 349 240V130M345 310H380M450 310H481V130", {
          part: "fire",
          only: true,
          moves: true,
        }),
        path("M350 50L385 20V-10M480 50L445 20V-10", { part: "chimney" }),
        line(530, 230, 565, 230, { part: "wheel" }),
        box(565, 195, 50, 70, [], { part: "wheel" }),
        path("M615 230H640M640 165V295M630 165H650M630 295H650", {
          part: "wheel",
        }),
        text(560, 20, "chimney", { part: "chimney" }),
        text(600, 135, "wheel", { part: "wheel" }),
        text(560, 80, "crucible", {
          part: "crucible",
          tone: "action",
          at: "middle",
        }),
        text(415, 385, "fire brick", { part: "brick shell" }),
        text(245, 375, "burner", { part: "burner" }),
      ],
    },
    tilt: {
      label:
        "The furnace is tilted forward around its shaft. Metal runs over the lip of the crucible into a ladle.",
      draw: [
        path(
          turned(
            [
              [330, 90],
              [330, 290],
              [530, 290],
              [530, 90],
            ],
            pivot,
            -62,
          ),
          { part: "shell" },
        ),
        path(
          turned(
            [
              [385, 70],
              [385, 250],
              [475, 250],
              [475, 70],
            ],
            pivot,
            -62,
          ),
          { part: "crucible", tone: "action" },
        ),
        circle(430, 190, 12, [], { part: "shaft shell" }),
        path("M286 176V290", { part: "stream", moves: true }),
        path("M225 270L245 350H325L345 270", { part: "ladle" }),
        line(303, 174, 495, 174, { part: "crucible", tone: "action" }),
        line(229, 285, 130, 285, { part: "ladle" }),
        path("M238 320H332", { part: "ladle stream", tone: "action" }),
        path("M570 90A170 170 0 0 0 470 30", { part: "shaft" }),
        arrow(490, 38, 462, 28, { part: "shaft" }),
        text(600, 130, "tilt", { part: "shaft" }),
        text(150, 325, "ladle", { part: "ladle" }),
      ],
    },
    steps: {
      steps: [
        "Check: crucible dry, no cracks",
        "Warm it up with a small flame",
        "Put in dry, clean metal, loosely",
        "Flux, then skim off the slag",
        "Measure the temperature",
        "Tilt slowly into a hot ladle",
        "Close the oil, then the air",
      ],
    },
    heats: {
      head: ["Metal", "Melts (°C)", "Pour (°C)"],
      rows: [
        ["Aluminium", "660", "720"],
        ["Brass", "930", "1030"],
        ["Copper", "1085", "1170"],
      ],
    },
    board: {
      points: [
        "**Crucible:** graphite or silicon carbide",
        "**Fuel:** oil, blown in with air",
        "**Lining:** fire brick keeps the heat in",
        "**Tilting:** no lifting of hot metal",
        "**Good for:** aluminium, brass, copper",
        "**Never:** water, wet scrap, wet tools",
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "A cup in a fire",
      lines: [
        {
          say: "A crucible is a cup that can stand great heat. It is made of graphite or silicon carbide, and the metal melts inside it.",
          cue: "furnace:crucible",
        },
        {
          say: "Oil runs down from its tank. A blower brings the air. Both meet in the burner, and burn as a strong flame.",
          cue: "furnace:oil,air,burner",
        },
        {
          say: "The flame turns around the cup and leaves through the chimney. So it heats the cup from all sides, and hardly touches the metal.",
          cue: "furnace:fire,crucible,chimney",
        },
        {
          say: "The wall is fire brick inside a steel shell. It keeps the heat in, and it doesn't melt.",
          cue: "furnace:brick,shell",
        },
      ],
    },
    {
      id: "tilt",
      title: "Why it tilts",
      lines: [
        {
          say: "A full crucible is heavy and glows. Lifting it out by hand with tongs is dangerous.",
          cue: "furnace:crucible,metal",
        },
        {
          say: "So the whole furnace turns on a shaft. You turn the wheel, and a gear box moves it slowly.",
          cue: "furnace:wheel",
        },
        {
          say: "The metal runs over the lip into the ladle. You control the stream, and you stand away from it.",
          cue: "tilt:stream,ladle,shaft",
        },
      ],
      stop: {
        question: "What is the main reason for the gear box on the wheel?",
        choices: [
          "It turns the flame",
          "It makes the tilting slow and easy to control",
          "It drives the blower",
          "It lifts the crucible out",
        ],
        answer: 1,
        because:
          "Many turns of the wheel give a small tilt. So little force is needed, and the stream of metal stays thin.",
      },
    },
    {
      id: "steps",
      title: "The steps",
      lines: [
        {
          say: "Look at the crucible first. A crack or a wet spot can break it in the fire.",
          cue: "steps:1",
        },
        {
          say: "Warm it up with a small flame. Then put in clean and dry metal. Pack it loosely, because metal grows when it gets hot.",
          cue: "steps:3",
        },
        {
          say: "When it is liquid, add flux. The dirt floats up as slag, and you skim it off.",
          cue: "steps:4",
        },
        {
          say: "Measure the temperature. We pour a bit above the melting point, so that the metal reaches every corner of the mould.",
          cue: "heats:3",
        },
        {
          say: "Too hot is bad as well. Hot metal takes in gas, and it burns the sand.",
          cue: "heats:3",
        },
        {
          say: "At the end, close the oil first. Let the air run for a while, so that no oil collects in the hot furnace.",
          cue: "steps:7",
        },
      ],
      stop: {
        question: "Some of the scrap is wet from rain. What do you do?",
        choices: [
          "Put it in first, so that it dries",
          "Drop it into the liquid metal quickly",
          "Dry it on the warm furnace before it goes in",
          "Use more flux",
        ],
        answer: 2,
        because:
          "Water under liquid metal turns to steam at once, and throws the metal out. Everything has to be dry before it goes in.",
      },
    },
    {
      id: "numbers",
      title: "How much metal, how much oil",
      lines: [
        {
          say: "How much metal do you melt? Take the volume of the part, the runner and the riser, times the density.",
          cue: "tilt:ladle",
          formula: "m = \\rho\\,(V_{part} + V_{runner} + V_{riser})",
        },
        {
          say: "Then compare the heat in the metal with the heat of the oil. Most of the heat leaves through the chimney.",
          cue: "furnace:chimney,oil",
          formula:
            "\\eta = \\dfrac{\\text{heat in the metal}}{\\text{heat of the oil}}",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Name the crucible and its material, and the fuel with its blower.",
          cue: "board:2",
        },
        {
          say: "Say why it has fire brick, and why it tilts.",
          cue: "board:4",
        },
        {
          say: "It melts aluminium, brass and copper. Cast iron needs a cupola.",
          cue: "board:5",
        },
        {
          say: "And say what must never come near it: water.",
          cue: "board:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const part = rand.of([600, 800, 1000]);
    const extra = rand.of([200, 300, 400]);
    const mass = ((part + extra) * 2.7) / 1000;
    const melt = rand.of([15, 20, 30]);
    const oil = rand.of([2.5, 3, 4]);
    const share = (melt * 1030) / (oil * 43000);
    return [
      order(
        rand,
        "Put the work at the furnace in order.",
        [
          "Look for cracks and dry the crucible",
          "Warm it up with a small flame",
          "Put in the dry metal and melt it",
          "Add flux and skim off the slag",
          "Measure the temperature",
          "Tilt and fill the hot ladle",
        ],
        "The slag has to go before you pour, or it ends up in the casting. The temperature is the last check.",
      ),
      number(
        `An aluminium part has ${part} cm³. The runner and the riser take ${extra} cm³ more. The density is 2.7 g/cm³. How much metal do you need?`,
        mass,
        "kg",
        `$(${part} + ${extra}) \\times 2.7 = ${Math.round((part + extra) * 2.7)}$ g, which is ${Number(mass.toFixed(2))} kg. The runner and the riser are melted again later.`,
      ),
      sort(
        rand,
        "What is the job of each part?",
        {
          "Makes the fire": ["Oil tank", "Blower", "Burner"],
          "Holds the heat or the metal": ["Fire brick", "Crucible"],
          "Moves the furnace": ["Hand wheel", "Gear box", "Shaft"],
        },
        "The fire needs fuel, air and a place where they meet. The rest keeps the heat, or turns the furnace.",
      ),
      number(
        `Melting 1 kg of aluminium takes 1.03 MJ. You melt ${melt} kg and burn ${oil} kg of oil with 43 MJ/kg. How many percent of the heat goes into the metal?`,
        share * 100,
        "%",
        `The metal takes $${melt} \\times 1.03 = ${Number((melt * 1.03).toFixed(2))}$ MJ. The oil gives $${oil} \\times 43 = ${Number((oil * 43).toFixed(1))}$ MJ. That is ${(share * 100).toFixed(1)}%. The rest leaves with the hot gas.`,
        3,
      ),
      choice(
        rand,
        "The casting did not fill its thin corners. What is a likely reason?",
        [
          "The metal was poured too cold",
          "The metal was much too hot",
          "The crucible was made of graphite",
          "The slag was skimmed off",
        ],
        "Cold metal gets solid before it reaches the end of a thin place. This fault is called a misrun.",
      ),
      choice(
        rand,
        "In which order do you shut the furnace down?",
        [
          "First the oil, a while later the air",
          "First the air, a while later the oil",
          "Both at the same moment",
          "Only the oil, the air is never shut",
        ],
        "Oil without air would collect in the hot furnace, and it could explode at the next start.",
      ),
    ];
  },
  viva: [
    {
      ask: "What is a crucible, and what is it made of?",
      say: "It is a cup that stands very high heat and holds the metal while it melts. It is made of graphite, clay graphite or silicon carbide.",
    },
    {
      ask: "Why is this furnace called a tilting type?",
      say: "The whole furnace turns on a shaft, so the metal is poured by tilting. Nobody has to lift the crucible out.",
    },
    {
      ask: "Which fuel does it use, and why does it need a blower?",
      say: "Ours burns oil. The blower gives the air for a hot and complete flame, and it breaks the oil into fine drops.",
    },
    {
      ask: "Which metals do you melt in it?",
      say: "Mostly metals without iron, such as aluminium, brass, bronze and copper.",
    },
    {
      ask: "Which furnace is used for cast iron?",
      say: "A cupola, which burns coke together with the iron. Today induction furnaces are common as well.",
    },
    {
      ask: "Why do we heat the metal above its melting point?",
      say: "It cools on its way through the runner and the gates. The extra heat keeps it liquid until the mould is full.",
    },
    {
      ask: "Why don't we heat it as much as we can?",
      say: "Very hot metal takes in more gas and burns at its surface. It also shrinks more, and it burns the sand.",
    },
    {
      ask: "What does the flux do?",
      say: "It binds the oxides and the dirt. They float on top as slag, and we skim them off before pouring.",
    },
    {
      ask: "What is the job of the fire brick?",
      say: "It keeps the heat inside and protects the steel shell, because it stands high heat without melting.",
    },
    {
      ask: "Why is water so dangerous here?",
      say: "It turns to steam in a moment and grows more than a thousand times in volume. That throws liquid metal out.",
    },
  ],
};
export default lesson;
