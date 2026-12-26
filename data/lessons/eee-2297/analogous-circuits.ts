import {
  arrow,
  box,
  coil,
  dot,
  line,
  path,
  resistor,
  source,
  text,
} from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { condenser, damper, mesh, motion, spring, wall } from "./parts";

/** Two masses with something between them, and a wall on each side. */
const masses = () => [
  wall(24, 120, 190, "left", { part: "one" }),
  damper(24, 210, 156, "B_1", { part: "one" }),
  box(180, 130, 110, 160, "M_1", { part: "one" }),
  spring(290, 170, 130, "K", { part: "between" }),
  box(420, 130, 110, 160, "M_2", { part: "two" }),
  damper(530, 210, 126, "B_2", { part: "two" }),
  wall(656, 120, 190, "right", { part: "two" }),
  arrow(294, 255, 370, 255, { part: "one force", tone: "action" }),
  text(390, 255, "f", { part: "one force", tone: "action" }),
  motion(215, 85, "x_1", { part: "one moves" }),
  motion(455, 85, "x_2", { part: "two moves" }),
];

const lesson: Lesson = {
  id: "analogous-circuits",
  course: "EEE 2297",
  title: "From a machine to its circuit, and back",
  topics: ["Mechanical and Electro-Mechanical systems", "Electrical"],
  asked:
    "In eight of the nine finals, for 4 to 6 marks, and in two class tests for 6 to 10. A machine with two or three masses is drawn, and you draw its circuit, or the other way round.",
  recap: "write",
  stages: {
    masses: {
      label:
        "Two masses in a row. The first is tied to the left wall by a damper B one. A spring K lies between the masses. The second is tied to the right wall by a damper B two. A force f pulls the first mass.",
      draw: masses(),
    },
    voltage: {
      label:
        "Two loops beside each other. In the first, a source e, a coil L one and a resistor R one. In the second, a coil L two and a resistor R two. The branch that both share holds the capacitor C.",
      draw: [
        source(70, 90, 240, "e", { down: true, part: "one force" }),
        coil(70, 90, 140, "L_1", { part: "one" }),
        resistor(210, 90, 130, "R_1", { part: "one" }),
        dot(340, 90),
        condenser(340, 90, 240, "C", { part: "between" }),
        dot(340, 330),
        coil(340, 90, 140, "L_2", { part: "two" }),
        resistor(480, 90, 130, "R_2", { part: "two" }),
        line(610, 90, 610, 330, { part: "two" }),
        line(70, 330, 340, 330, { part: "one" }),
        line(340, 330, 610, 330, { part: "two" }),
        mesh(205, 220, "i_1", { part: "one moves", tone: "action" }),
        mesh(500, 220, "i_2", { part: "two moves", tone: "action" }),
      ],
    },
    current: {
      label:
        "Two nodes on top, and ground below. From the first node, a current source, a capacitor C one and a resistor R one go to ground. From the second, a resistor R two and a capacitor C two. A coil L lies between the nodes.",
      draw: [
        source(50, 100, 230, "i", { down: true, part: "one force" }),
        condenser(145, 100, 230, "C_1", { part: "one" }),
        resistor(255, 100, 230, "R_1", { down: true, part: "one" }),
        line(50, 100, 255, 100, { part: "one" }),
        dot(255, 100, { part: "one moves", tone: "action" }),
        text(255, 66, "v_1", { part: "one moves", tone: "action" }),
        coil(255, 100, 175, "L", { part: "between" }),
        dot(430, 100, { part: "two moves", tone: "action" }),
        text(430, 66, "v_2", { part: "two moves", tone: "action" }),
        resistor(430, 100, 230, "R_2", { down: true, part: "two" }),
        line(430, 100, 560, 100, { part: "two" }),
        condenser(560, 100, 230, "C_2", { part: "two" }),
        line(50, 330, 560, 330),
        path("M305 330v14m-18 0h36m-29 8h22m-15 8h8"),
      ],
    },
    given: {
      label:
        "A circuit with two loops. In the first, a source e and a capacitor C one. In the second, a coil L and a capacitor C two. The branch that both share holds a resistor R.",
      draw: [
        source(80, 90, 240, "e", { down: true, part: "one" }),
        line(80, 90, 130, 90, { part: "one" }),
        path("M130 90H193M193 70v40M207 70v40M207 90H340", { part: "one" }),
        text(200, 45, "C_1", { part: "one" }),
        dot(340, 90),
        resistor(340, 90, 240, "R", { down: true, part: "between" }),
        dot(340, 330),
        coil(340, 90, 220, "L", { part: "two" }),
        condenser(560, 90, 240, "C_2", { part: "two" }),
        line(80, 330, 340, 330, { part: "one" }),
        line(340, 330, 560, 330, { part: "two" }),
        mesh(200, 220, "i_1", { part: "one", tone: "action" }),
        mesh(465, 220, "i_2", { part: "two", tone: "action" }),
      ],
    },
    built: {
      label:
        "A light bar is tied to the left wall by a spring K one, and pulled by the force f. A damper B joins it to a mass M, which is tied to the right wall by a spring K two.",
      draw: [
        wall(24, 120, 190, "left", { part: "one" }),
        spring(24, 210, 170, "K_1", { part: "one" }),
        path("M194 140h14v140h-14z", { part: "one bar", fill: true }),
        arrow(208, 255, 286, 255, { part: "one bar", tone: "action" }),
        text(306, 255, "f", { part: "one bar", tone: "action" }),
        damper(208, 175, 192, "B", { part: "between" }),
        box(400, 130, 110, 160, "M", { part: "two" }),
        spring(510, 210, 146, "K_2", { part: "two" }),
        wall(656, 120, 190, "right", { part: "two" }),
        motion(201, 85, "x_1", { part: "one bar" }),
        motion(435, 85, "x_2", { part: "two" }),
      ],
    },
    rules: {
      head: ["Machine", "$f$-$v$", "$f$-$i$"],
      rows: [
        ["each $x$", "a mesh", "a node"],
        ["mass", "coil", "capacitor"],
        ["to a wall", "in one mesh", "to ground"],
        ["between", "shared branch", "node to node"],
      ],
    },
    write: {
      steps: [
        "Mark $x_1$, $x_2$ on what can move",
        "One equation for each $x$",
        "$f$-$v$: a mesh for each $x$",
        "$f$-$i$: a node for each $x$",
        "Write the circuit's equations beside it",
        "State $M \\to L$, $B \\to R$, $K \\to 1/C$",
      ],
    },
  },
  scenes: [
    {
      id: "count",
      title: "Count what can move",
      lines: [
        {
          say: "Here are two masses. Each can move on its own, so there are two displacements, x one and x two.",
          cue: "masses:one,two,moves",
        },
        {
          say: "That number decides the circuit. With force like voltage, each displacement becomes one mesh.",
          cue: "voltage:moves,one,two,between",
        },
        {
          say: "With force like current, each displacement becomes one node.",
          cue: "current:moves,one,two,between",
        },
      ],
    },
    {
      id: "equations",
      title: "One equation for each mass",
      lines: [
        {
          say: "Use D'Alembert for the first mass. Its own forces come from its inertia and from the damper to the wall.",
          cue: "masses:one",
          formula: "f = M_1\\ddot{x}_1 + B_1\\dot{x}_1 + \\ldots",
        },
        {
          say: "The spring in the middle is different. It only feels how far the two masses are apart.",
          cue: "masses:between,moves",
          formula: "f = M_1\\ddot{x}_1 + B_1\\dot{x}_1 + K(x_1 - x_2)",
        },
        {
          say: "In the second equation it comes back with the signs turned round. No force from outside, so the left side is zero.",
          cue: "masses:two,between",
          formula: "0 = M_2\\ddot{x}_2 + B_2\\dot{x}_2 + K(x_2 - x_1)",
        },
        {
          say: "Friction on the floor counts like a damper to a wall. Wheels without friction give nothing. And without an outside force, the circuit has no source.",
          cue: "masses:one,two",
          formula: "",
        },
      ],
      stop: {
        question:
          "A damper $B$ lies between two masses. Which force does it put on the first one?",
        choices: [
          "$B\\dot{x}_1$",
          "$B(x_1 - x_2)$",
          "$B(\\dot{x}_1 - \\dot{x}_2)$",
          "$B(\\dot{x}_1 + \\dot{x}_2)$",
        ],
        answer: 2,
        because:
          "A damper feels a speed, and between two masses it feels the difference of their speeds. If both move alike, it does nothing.",
      },
    },
    {
      id: "voltage",
      title: "Force like voltage",
      lines: [
        {
          say: "Now draw a mesh for each mass. The force becomes the source in the first one.",
          cue: "voltage:force,moves",
        },
        {
          say: "What belongs to only one mass goes into its own mesh: M one as a coil, and B one as a resistor.",
          cue: "voltage:one",
          formula: "L_1 = M_1 \\qquad R_1 = B_1",
        },
        {
          say: "What lies between the masses goes into the branch that both meshes share. There the current is i one minus i two, just like the difference of the speeds.",
          cue: "voltage:between,moves",
          formula: "C = \\dfrac{1}{K}",
        },
        {
          say: "Then write the voltages around each mesh. They must look just like your two equations.",
          cue: "voltage:one,two,between,force",
          formula:
            "\\begin{gathered}e = L_1\\tfrac{di_1}{dt} + R_1i_1 \\\\ {} + \\tfrac{1}{C}\\textstyle\\int (i_1 - i_2)\\,dt\\end{gathered}",
        },
      ],
      stop: {
        question:
          "In the force-voltage circuit, where does a damper between two masses go?",
        choices: [
          "Into the branch that both meshes share",
          "Into the mesh of the first mass",
          "Once into each mesh",
          "Between a node and ground",
        ],
        answer: 0,
        because:
          "Its force depends on $\\dot{x}_1 - \\dot{x}_2$. Only the shared branch carries $i_1 - i_2$.",
      },
    },
    {
      id: "current",
      title: "Force like current",
      lines: [
        {
          say: "For force like current, draw a node for each mass, and one ground for everything that does not move.",
          cue: "current:moves,one,two",
        },
        {
          say: "A mass is always a capacitor from its node to ground. A damper to the wall is a resistor to ground.",
          cue: "current:one,two",
          formula: "C_1 = M_1 \\qquad R_1 = \\dfrac{1}{B_1}",
        },
        {
          say: "The spring between the masses is a coil between the nodes. So the circuit looks like the machine.",
          cue: "current:between,moves",
          formula: "L = \\dfrac{1}{K}",
        },
      ],
    },
    {
      id: "back",
      title: "And backwards",
      lines: [
        {
          say: "Often the circuit is given. Mark its mesh currents. Each one becomes a displacement.",
          cue: "given:one,two,between",
        },
        {
          say: "The first mesh has no coil, so there is no mass. Draw a light bar, and let the force act on it.",
          cue: "built:bar",
          formula: "f = K_1x_1 + B(\\dot{x}_1 - \\dot{x}_2)",
        },
        {
          say: "The shared resistor is a damper between bar and mass. What lies in only one mesh ends at a wall.",
          cue: "built:between,two,one",
          formula: "0 = M\\ddot{x}_2 + K_2x_2 + B(\\dot{x}_2 - \\dot{x}_1)",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "Mark the displacements in the drawing, and write one equation for each. That is about half of the marks.",
          cue: "write:2",
        },
        {
          say: "Then draw the circuit with these rules. A mesh or a node for each displacement, and shared parts in between.",
          cue: "rules",
        },
        {
          say: "Last, write the equations of your circuit, and list what became what. If the forms agree, your drawing is right.",
          cue: "write:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const k = rand.of([50, 100, 200, 400]);
    const b = rand.of([2, 5, 8, 10]);
    const part = rand.of(["spring", "damper"] as const);
    const is = {
      spring: ["capacitor", "coil"],
      damper: ["resistor", "resistor"],
    }[part];
    const count = rand.of([2, 3, 4]);
    return [
      number(
        `A machine has ${count} masses, and each can move on its own. How many meshes does its force-voltage circuit have?`,
        count,
        "",
        "Each displacement becomes one mesh. In the force-current circuit it would be as many nodes, besides ground.",
      ),
      choice(
        rand,
        `A ${part} lies between $M_1$ and $M_2$. What is it in the force-current circuit?`,
        [
          `A ${is[1]} between the two nodes`,
          `A ${is[1]} from each node to ground`,
          `A ${is[1]} from the first node to ground`,
          "A capacitor between the two nodes",
        ],
        part === "spring"
          ? "It feels $x_1 - x_2$, so it needs the difference of the two voltages. In this analogy a spring is a coil."
          : "It feels $\\dot{x}_1 - \\dot{x}_2$, so it needs the difference of the two voltages. A damper is a resistor of $1/B$.",
      ),
      number(
        `Force-current: a spring of ${k} N/m lies between two masses. How big is the coil between the nodes, in mH?`,
        1000 / k,
        "mH",
        `$L = 1/K = 1/${k}$ H $= ${1000 / k}$ mH.`,
      ),
      number(
        `Backwards, with force-voltage: a capacitor of ${1000 / k} mF lies in only one mesh. How stiff is the spring, in N/m?`,
        k,
        "N/m",
        `$K = 1/C = 1/${1 / k} = ${k}$ N/m. It lies between $x$ and a wall, because no other mesh shares it.`,
      ),
      sort(
        rand,
        "Force-voltage circuit of two masses. Where does each part go?",
        {
          "Into one mesh": [
            "The mass $M_2$",
            "A spring from $M_1$ to the wall",
          ],
          "Into the shared branch": [
            "A damper between $M_1$ and $M_2$",
            "A spring between $M_1$ and $M_2$",
          ],
        },
        "A mass feels only its own motion, and so does a part that ends at a wall. What lies between two masses feels both.",
      ),
      order(
        rand,
        "How do you turn a machine into its circuit?",
        [
          "Mark a displacement for each part that can move",
          "Write D'Alembert's equation for each of them",
          "Replace force, speed, $M$, $B$ and $K$",
          "Draw a mesh or a node for each displacement",
          "Compare the equations of the circuit with yours",
        ],
        "The equations come first. The drawing follows from them, and the last step finds mistakes.",
      ),
      choice(
        rand,
        `Force-voltage, backwards: two meshes share a resistor of ${b} Ω. The first mesh has no coil. What is in the machine?`,
        [
          `A damper of ${b} N s/m from a light bar to the next part`,
          `A damper of ${b} N s/m from the first mass to the wall`,
          `A spring of ${b} N/m between two masses`,
          `A damper of $1/${b}$ N s/m between two masses`,
        ],
        "No coil means no mass, so $x_1$ belongs to a light bar. A shared resistor is a damper between the two that move, and $B = R$.",
      ),
    ];
  },
  written: [
    (rand) => {
      const [m1, m2] = rand.of([
        [2, 1],
        [3, 2],
        [1, 4],
      ]);
      const b1 = rand.of([4, 5]);
      const b2 = rand.of([2, 10]);
      const k = rand.of([50, 100, 200]);
      return {
        ask: `In the drawing, $M_1$ = ${m1} kg, $M_2$ = ${m2} kg, $B_1$ = ${b1} N s/m, $B_2$ = ${b2} N s/m and $K$ = ${k} N/m. Write the equations. Then draw the force-voltage circuit with all values, and write its equations.`,
        guide: [
          [
            1,
            `First mass: $f = ${m1 === 1 ? "" : m1}\\ddot{x}_1 + ${b1}\\dot{x}_1 + ${k}(x_1 - x_2)$`,
          ],
          [
            1,
            `Second mass: $0 = ${m2 === 1 ? "" : m2}\\ddot{x}_2 + ${b2}\\dot{x}_2 + ${k}(x_2 - x_1)$`,
          ],
          [
            2,
            `Drawing: mesh 1 with the source, ${m1} H and ${b1} Ω. Mesh 2 with ${m2} H and ${b2} Ω. The shared branch with $C = 1/${k} = ${1 / k}$ F`,
          ],
          [
            1,
            `$e = ${m1 === 1 ? "" : m1}\\frac{di_1}{dt} + ${b1}i_1 + ${k}\\int(i_1 - i_2)dt$, $\\;0 = ${m2 === 1 ? "" : m2}\\frac{di_2}{dt} + ${b2}i_2 + ${k}\\int(i_2 - i_1)dt$`,
          ],
        ],
        figure: {
          label:
            "Two masses in a row with a spring K between them. The first is tied to the left wall by a damper B one, and pulled by f. The second is tied to the right wall by a damper B two.",
          draw: masses(),
        },
      };
    },
    () => ({
      ask: "Draw the mechanical system that is analogous to this circuit, with force like voltage, and write its equations.",
      guide: [
        [
          1,
          "Replace: $e \\to f$, $i \\to \\dot{x}$, $L \\to M$, $R \\to B$, $1/C \\to K$",
        ],
        [
          1,
          "First mesh: $f = M_1\\ddot{x}_1 + B_1\\dot{x}_1 + K(x_1 - x_2)$ with $B_1 = R_1$ and $K = 1/C$",
        ],
        [
          1,
          "Second mesh: $0 = B_2\\dot{x}_2 + K(x_2 - x_1)$. It has no coil, so $x_2$ is a light bar",
        ],
        [
          2,
          "Drawing: $f$ on the mass $M_1$, $B_1$ from $M_1$ to the wall, $K$ from $M_1$ to the bar, $B_2$ from the bar to the other wall",
        ],
      ],
      figure: {
        label:
          "Two loops. The first holds a source e, a coil L one and a resistor R one. Both share a capacitor C. The second holds only a resistor R two.",
        draw: [
          source(70, 90, 240, "e", { down: true }),
          coil(70, 90, 140, "L_1"),
          resistor(210, 90, 130, "R_1"),
          dot(340, 90),
          condenser(340, 90, 240, "C"),
          dot(340, 330),
          line(340, 90, 560, 90),
          resistor(560, 90, 240, "R_2", { down: true }),
          line(70, 330, 560, 330),
          mesh(205, 220, "i_1", { tone: "action" }),
          mesh(470, 220, "i_2", { tone: "action" }),
        ],
      },
    }),
  ],
  past: {
    test: [
      "cc169cce-68c3-4df5-a961-b7598c201232",
      "551a0297-3566-45db-bb0f-ab024a9ec7ef",
      "15bdd317-75fc-47a1-9519-8dcf394a825f",
    ],
    final: [
      "2cb03957-389a-49fc-97cc-99abb2323aac",
      "0022c8b4-1bc7-4fee-9e48-a4aef69eaa01",
      "d865ff1a-ae97-4da2-be0b-580a9c1f9226",
      "c41de1fe-c7c2-447f-b267-cb6f1c6f245e",
      "ab015c24-efe4-48a0-98ae-a3f051e2b170",
      "c479411d-286a-4bfe-9dcf-59e1b94c3d23",
    ],
  },
};
export default lesson;
