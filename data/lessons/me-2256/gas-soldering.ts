import { box, circle, line, path, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";

const lesson: Lesson = {
  id: "lab-gas-soldering",
  course: "ME 2256",
  title: "Gas welding and soldering",
  topics: ["Study of gas welding and soldering"],
  asked:
    "One of the eleven experiments. The board asks for the three flames, the order of the valves, and how soldering differs from welding.",
  recap: "board",
  stages: {
    set: {
      label:
        "The gas welding set. Two cylinders, oxygen and acetylene, each with a regulator. Hoses lead to the torch. Its flame melts the job.",
      draw: [
        path("M50 380V190Q50 160 85 160Q120 160 120 190V380Z", {
          part: "oxygen",
        }),
        path("M160 380V220Q160 190 205 190Q250 190 250 220V380Z", {
          part: "acetylene",
          tone: "action",
        }),
        text(76, 404, "oxygen", { part: "oxygen" }),
        text(208, 404, "acetylene", { part: "acetylene", tone: "action" }),
        circle(85, 128, 22, [], { part: "regulator" }),
        circle(205, 158, 22, [], { part: "regulator" }),
        path("M85 150V160M205 180V190", { part: "regulator" }),
        text(106, 74, "regulators", { part: "regulator" }),
        path("M107 128H280C340 128 340 180 390 180", { part: "hose" }),
        path("M227 158H270C320 158 330 200 390 200", {
          part: "hose",
          tone: "action",
        }),
        text(310, 90, "hoses", { part: "hose" }),
        box(390, 172, 130, 36, [], { part: "torch" }),
        path("M520 184H548L590 258L574 268L538 202H520", { part: "torch" }),
        text(456, 140, "torch", { part: "torch" }),
        path("M574 268Q580 300 608 322Q606 286 590 258Z", {
          part: "flame",
          tone: "action",
        }),
        text(520, 290, "flame", { part: "flame", tone: "action" }),
        box(440, 330, 220, 26, [], { part: "job" }),
        text(550, 390, "job", { part: "job" }),
      ],
    },
    flames: {
      label:
        "Three flames. The neutral one has a round inner cone. With more acetylene, a long feather grows around the cone. With more oxygen, the cone is short and pointed.",
      draw: [
        [
          { y: 70, part: "neutral" },
          { y: 205, part: "carb" },
          { y: 340, part: "oxid" },
        ].map(({ y, part }) =>
          path(`M40 ${y - 20}H100L130 ${y - 11}V${y + 11}L100 ${y + 20}H40Z`, {
            part,
          }),
        ),
        path("M130 59H172Q196 62 200 70Q196 78 172 81H130", {
          part: "neutral",
          tone: "action",
        }),
        path("M130 56Q240 20 370 70Q240 120 130 84", { part: "neutral" }),
        path("M130 194H172Q196 197 200 205Q196 213 172 216H130", {
          part: "carb",
          tone: "action",
        }),
        path("M130 194Q240 180 290 205Q240 230 130 216", {
          part: "carb",
          dashed: true,
          tone: "action",
        }),
        path("M130 191Q250 140 410 205Q250 270 130 219", { part: "carb" }),
        path("M130 329L172 340L130 351", { part: "oxid", tone: "action" }),
        path("M130 326Q220 300 320 340Q220 380 130 354", { part: "oxid" }),
        text(430, 70, "neutral", { part: "neutral", at: "start" }),
        text(430, 205, "more acetylene", { part: "carb", at: "start" }),
        text(430, 340, "more oxygen", { part: "oxid", at: "start" }),
      ],
    },
    light: {
      steps: [
        "Open the cylinders, set the pressures",
        "Open the **acetylene** a little",
        "Light it with the **spark lighter**",
        "Add **oxygen** until the feather is gone",
        "At the end: **acetylene** off first",
        "Then the oxygen, then the cylinders",
      ],
    },
    solder: {
      label:
        "A wire goes through a copper pad on a board. The hot iron touches the pad and the wire on the left. The solder wire comes from the right and melts into a smooth cone.",
      draw: [
        box(90, 250, 500, 34, [], { part: "board" }),
        box(270, 238, 140, 12, [], { part: "joint" }),
        path("M330 40V340M350 40V340", { part: "joint" }),
        path("M286 238Q324 228 330 170M394 238Q356 228 350 170", {
          part: "cone",
          tone: "action",
        }),
        path("M288 232L302 196L180 60L130 104Z", { part: "iron" }),
        text(120, 176, "iron", { part: "iron" }),
        path("M372 206L560 90", { part: "tin", tone: "action" }),
        text(570, 130, "solder", { part: "tin", tone: "action" }),
        text(410, 60, "wire", { part: "joint" }),
        text(500, 214, "pad", { part: "joint" }),
        line(470, 220, 414, 240, { part: "joint" }),
        text(180, 320, "board", { part: "board" }),
      ],
    },
    board: {
      points: [
        "**Black:** oxygen, **maroon:** acetylene",
        "**Neutral:** equal gases, for steel",
        "**Carburising:** feather, more acetylene",
        "**Oxidising:** short cone, for brass",
        "**Light:** acetylene first, then oxygen",
        "**Solder:** below 450 °C, parts stay solid",
      ],
    },
  },
  scenes: [
    {
      id: "set",
      title: "Two gases, one flame",
      lines: [
        {
          say: "Acetylene with pure oxygen burns at about three thousand two hundred degrees. That is enough to melt steel.",
          text: "Acetylene with pure oxygen burns at about 3200 °C. That is enough to melt steel.",
          cue: "set:flame,job",
        },
        {
          say: "The oxygen cylinder is black, and the acetylene cylinder is maroon. Read the label as well.",
          cue: "set:oxygen,acetylene",
        },
        {
          say: "The gas in a cylinder is under high pressure. The regulator lets it out at a low and steady one.",
          cue: "set:regulator,hose",
        },
        {
          say: "In the torch both gases mix. Its two valves set the flame.",
          cue: "set:torch,flame",
        },
      ],
    },
    {
      id: "flames",
      title: "Three flames",
      lines: [
        {
          say: "Same amount of both gases: the inner cone is clear and round. This is the neutral flame, and we use it for steel.",
          cue: "flames:neutral",
        },
        {
          say: "Too much acetylene: a white feather grows around the cone. Its carbon goes into the steel and makes it hard.",
          cue: "flames:carb",
        },
        {
          say: "Too much oxygen: the cone gets short and pointed, and it hisses. It burns steel, but it is good for brass.",
          cue: "flames:oxid",
        },
        {
          say: "The hottest place is just in front of the inner cone. So keep the cone two or three millimetres above the metal.",
          cue: "flames:neutral",
        },
      ],
      stop: {
        question:
          "You weld steel. The cone is short and hisses, and sparks fly. What do you do?",
        choices: [
          "Give more oxygen",
          "Take back some oxygen",
          "Close the acetylene",
          "Go closer to the metal",
        ],
        answer: 1,
        because:
          "A short, hissing cone means too much oxygen, and it burns the steel. Less oxygen brings the round cone back.",
      },
    },
    {
      id: "light",
      title: "Light it, put it out",
      lines: [
        {
          say: "Put on gloves, and goggles with dark glass. The flame is bright, and drops of hot metal jump out of the pool.",
          cue: "set:flame,job,torch",
        },
        {
          say: "Then check the hoses. Look for a leak with soapy water, and never with a flame. Now set the pressures.",
          cue: "light:1",
        },
        {
          say: "Open the acetylene a little, and use the spark lighter. A match brings your hand too close.",
          cue: "light:3",
        },
        {
          say: "The flame is yellow and full of soot. Now add oxygen slowly, until the feather has just gone.",
          cue: "light:4",
        },
        {
          say: "At the end, close the acetylene first. Then the flame goes out at once, without soot.",
          cue: "light:6",
        },
      ],
    },
    {
      id: "solder",
      title: "Solder a joint",
      lines: [
        {
          say: "In soldering the parts don't melt. A soft alloy of tin melts between them, at about two hundred degrees.",
          cue: "solder:joint,cone",
        },
        {
          say: "Clean the parts and use flux. Solder can't stick to oxide, and flux takes the oxide away.",
          cue: "solder:joint,board",
        },
        {
          say: "Heat the pad and the wire with the iron. Then touch them with the solder, not the iron.",
          cue: "solder:iron,joint,tin",
        },
        {
          say: "If they are hot enough, the solder flows by itself and makes a smooth, shiny cone. Hold still until it is hard.",
          cue: "solder:cone,joint",
        },
      ],
      stop: {
        question: "The solder sits on the pad as a dull ball. What went wrong?",
        choices: [
          "The pad was not hot enough",
          "There was too much flux",
          "The solder was too thin",
          "The iron was too hot",
        ],
        answer: 0,
        because:
          "On a cold pad the solder doesn't spread. It is a cold joint, and it often has no contact. Heat the pad again.",
      },
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Draw the three flames, and say which gas is more. Then name one use of each.",
          cue: "board:4",
        },
        {
          say: "Know the order: acetylene, spark, oxygen. And acetylene goes off first.",
          cue: "board:5",
        },
        {
          say: "Welding melts the parts. Soldering melts only the filler, so the joint is weaker, but it conducts well.",
          cue: "board:6",
        },
        {
          say: "Keep oil and grease away from oxygen. They can catch fire without any spark.",
          cue: "board:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const thick = rand.of([2, 3, 4]);
    const minutes = rand.of([10, 20, 30]);
    return [
      order(
        rand,
        "Light the torch and set it for steel. Put the steps in order.",
        [
          "Open the cylinders and set the pressures",
          "Open the acetylene a little",
          "Light it with the spark lighter",
          "Add oxygen slowly",
          "Stop when the feather is gone",
        ],
        "Acetylene alone burns with a calm flame, so it is safe to light. The oxygen makes it hot afterwards.",
      ),
      sort(
        rand,
        "Which flame is it?",
        {
          Carburising: ["White feather", "More acetylene"],
          Neutral: ["Round clear cone", "For mild steel"],
          Oxidising: ["Short cone that hisses", "For brass"],
        },
        "Look at the cone. A feather means too much acetylene, and a short point means too much oxygen.",
      ),
      number(
        `A torch needs about 100 litres of acetylene an hour for each mm of steel. The plate has ${thick} mm, and you weld for ${minutes} minutes. How many litres do you use?`,
        (100 * thick * minutes) / 60,
        "litres",
        `$100 \\times ${thick} = ${100 * thick}$ litres an hour, and ${minutes} minutes are $${minutes}/60$ of an hour. A neutral flame needs about as much oxygen.`,
      ),
      choice(
        rand,
        "A friend puts oil on a stiff oxygen valve. What do you say?",
        [
          "Stop, oil and pure oxygen can catch fire",
          "Good, it protects the thread",
          "Use it only on the oxygen side",
          "Use grease, it stays longer",
        ],
        "In pure oxygen, oil can burn without a spark. The fittings stay clean and dry.",
      ),
      sort(
        rand,
        "Welding or soldering?",
        {
          Welding: ["The parts melt", "Strong frame of steel", "Over 1500 °C"],
          Soldering: [
            "Only the filler melts",
            "Wires on a board",
            "About 200 °C",
          ],
        },
        "Steel melts near 1500 °C. A solder of tin melts near 200 °C, so the parts stay solid.",
      ),
      choice(
        rand,
        "You melt the solder on the iron and carry it to the joint. Why is that a mistake?",
        [
          "The flux burns away, and the cold joint doesn't take the solder",
          "The solder gets too soft and stays liquid",
          "The iron loses its heat for ever",
          "The joint becomes too strong",
        ],
        "The flux has to work at the joint. So heat the joint, and bring the solder there.",
      ),
    ];
  },
  viva: [
    {
      ask: "What is gas welding?",
      say: "A flame of acetylene and oxygen melts the edges of the metal. A filler rod adds more metal if the joint needs it.",
    },
    {
      ask: "Name the three flames and their uses.",
      say: "Neutral for steel, carburising for hard facing, and oxidising for brass.",
    },
    {
      ask: "How do you see that the flame is neutral?",
      say: "The feather has just gone, and the inner cone is round and clear.",
    },
    {
      ask: "Why is an oxidising flame bad for steel?",
      say: "Its extra oxygen burns the iron. We get oxide in the weld, and the joint is brittle.",
    },
    {
      ask: "Which part of the flame is the hottest?",
      say: "The place just in front of the inner cone, about two or three millimetres away from its tip.",
    },
    {
      ask: "What does the regulator do?",
      say: "It brings the high pressure of the cylinder down to a low working pressure, and it keeps that steady.",
    },
    {
      ask: "Why do acetylene fittings have a left hand thread?",
      say: "So that nobody can mix up the hoses. The oxygen fittings have a right hand thread.",
    },
    {
      ask: "Which gas do you light first, and why?",
      say: "Acetylene alone, because it burns calmly in the air. Then I add oxygen until the flame is right.",
    },
    {
      ask: "What is a backfire, and what do you do?",
      say: "The flame jumps back into the nozzle with a pop. I close the valves, let the nozzle cool and clean it.",
    },
    {
      ask: "What is the difference between soldering, brazing and welding?",
      say: "Welding melts the parts. In brazing and soldering only the filler melts, above four hundred fifty degrees for brazing, and below it for soldering.",
    },
    {
      ask: "What does flux do in soldering?",
      say: "It takes the oxide off the metal and keeps new oxide away, so that the solder can flow and stick.",
    },
    {
      ask: "What is a cold joint?",
      say: "Solder that never joined the metal, because the parts were too cold or moved. It looks dull and has a bad contact.",
    },
  ],
};
export default lesson;
