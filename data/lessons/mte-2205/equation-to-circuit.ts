import { number, order } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";

// Its drawings, circuits and written answer are its own components, in
// components/lessons.
const lesson: Lesson = {
  id: "equation-to-circuit",
  course: "MTE 2205",
  title: "From an equation to an op-amp circuit",
  topics: ["Circuits for signal conditioning"],
  asked:
    "Class tests ask it for 8 to 12 of 20 marks. Finals ask it as one short part of 3 or 4 marks.",
  recap: "write",
  scenes: [
    {
      id: "question",
      title: "The question",
      lines: [
        {
          say: "This question keeps coming back in class test one.",
          formula: "V_o = 4V_1 - 2V_2 - 3V_3",
        },
        {
          say: "You get an equation, and you have to design the op amp circuit that solves it.",
          text: "You get an equation, and you have to design the op-amp circuit that solves it.",
          cue: "black-box",
        },
        {
          say: "It is worth a lot of marks, and one method works for every sum and difference. Let's learn it.",
          cue: "black-box",
        },
      ],
    },
    {
      id: "facts",
      title: "Two facts",
      lines: [
        {
          say: "Everything comes from two facts about an ideal op amp with negative feedback.",
          text: "Everything comes from two facts about an ideal op-amp with negative feedback.",
          cue: "op-amp",
        },
        {
          say: "First. No current flows into its two inputs.",
          text: "First: no current flows into its two inputs.",
          cue: "no-current",
          formula: "i_- = i_+ = 0",
        },
        {
          say: "Second. The feedback keeps both inputs at the same voltage.",
          text: "Second: the feedback keeps both inputs at the same voltage.",
          cue: "same-voltage",
          formula: "V_- = V_+",
        },
      ],
    },
    {
      id: "minus",
      title: "Minus terms",
      lines: [
        {
          say: "Start with the minus terms. They always go to the minus input.",
          cue: "minus-one",
          formula: "V_o = 4V_1 \\boldsymbol{\\,-\\,2V_2 - 3V_3}",
        },
        {
          say: "Ground the plus input for now. Then the minus input also sits at zero volts.",
          cue: "minus-zero",
          formula: "V_- = V_+ = 0",
        },
        {
          say: "So the current through R two is V two over R two. It can't go into the op amp, so all of it flows on through R f.",
          text: "So the current through $R_2$ is $V_2/R_2$. It can't go into the op-amp, so all of it flows on through $R_f$.",
          cue: "minus-current",
          formula: "i = \\dfrac{V_2}{R_2}",
        },
        {
          say: "That makes the output minus R f over R two, times V two.",
          text: "That makes the output $-R_f/R_2$ times $V_2$.",
          cue: "minus-current",
          formula: "V_o = -\\dfrac{R_f}{R_2}V_2",
        },
        {
          say: "We want minus two V two. So R f has to be twice as big as R two. Take sixty kilo ohms and thirty kilo ohms.",
          text: "We want $-2V_2$. So $R_f$ has to be twice as big as $R_2$. Take 60 kΩ and 30 kΩ.",
          cue: "minus-values",
          formula: "\\dfrac{R_f}{R_2} = \\dfrac{60}{30} = 2",
        },
        {
          say: "Every other minus term gets its own resistor. For minus three V three, use twenty kilo ohms.",
          text: "Every other minus term gets its own resistor. For $-3V_3$, use 20 kΩ.",
          cue: "minus-two",
          formula: "V_o = -\\dfrac{60}{30}V_2 - \\dfrac{60}{20}V_3",
        },
      ],
      stop: {
        question: "$R_f$ is 60 kΩ. Which input resistor gives $-4V$?",
        choices: ["240 kΩ", "15 kΩ", "56 kΩ", "4 kΩ"],
        answer: 1,
        because:
          "The number in front is $R_f/R$. So $R = 60/4 = 15$ kΩ. A bigger number needs a smaller resistor.",
      },
    },
    {
      id: "plus",
      title: "The plus term",
      lines: [
        {
          say: "The plus term goes to the plus input. But this time, you can't choose the gain.",
          cue: "plus-start",
          formula: "V_o = \\boldsymbol{4V_1} - 2V_2 - 3V_3",
        },
        {
          say: "From the plus input, the circuit is a non inverting amplifier. Its gain is one, plus all the numbers of the minus terms.",
          text: "From the plus input, the circuit is a non-inverting amplifier. Its gain is one, plus all the numbers of the minus terms.",
          cue: "plus-start",
          formula: "N = 1 + \\dfrac{R_f}{R_2} + \\dfrac{R_f}{R_3}",
        },
        {
          say: "Let's call it N. Here it is one, plus two, plus three. That is six.",
          text: "Let's call it $N$. Here it is $1 + 2 + 3 = 6$.",
          cue: "plus-start",
          formula: "N = 1 + 2 + 3 = 6",
        },
        {
          say: "But we only want four V one. So let just four sixths of V one reach the plus input.",
          text: "But we only want $4V_1$. So let just $\\frac{4}{6}$ of $V_1$ reach the plus input.",
          cue: "plus-divider",
          formula: "V_+ = \\dfrac{4}{6}V_1",
        },
        {
          say: "Two resistors do that. Ten kilo ohms from V one, and twenty kilo ohms to ground.",
          text: "Two resistors do that: 10 kΩ from $V_1$, and 20 kΩ to ground.",
          cue: "plus-values",
          formula: "V_+ = \\dfrac{20}{10 + 20}V_1 = \\dfrac{4}{6}V_1",
        },
        {
          say: "Six times four sixths is four. The circuit is finished.",
          text: "$6 \\times \\frac{4}{6} = 4$. The circuit is finished.",
          cue: "plus-done",
          formula: "V_o = 4V_1 - 2V_2 - 3V_3",
        },
      ],
      stop: {
        question: "For $V_o = 2V_1 - 4V_2$, how big is $N$?",
        choices: ["2", "4", "5", "6"],
        answer: 2,
        because:
          "$N$ is one plus the numbers of the minus terms: $1 + 4 = 5$. The plus term is not part of it.",
      },
    },
    {
      id: "too-big",
      title: "When N is too small",
      lines: [
        {
          say: "What if the plus term is bigger than N? Take five V one, minus two V two.",
          text: "What if the plus term is bigger than $N$? Take $5V_1 - 2V_2$.",
          cue: "big-start",
          formula: "V_o = 5V_1 - 2V_2",
        },
        {
          say: "N is only three. And a divider can make a voltage smaller, but never bigger.",
          text: "$N$ is only 3. And a divider can make a voltage smaller, but never bigger.",
          cue: "big-start",
          formula: "N = 1 + 2 = 3 < 5",
        },
        {
          say: "So add a resistor from the minus input to ground. It makes N bigger, and adds nothing else to the equation.",
          text: "So add a resistor from the minus input to ground. It makes $N$ bigger, and adds nothing else to the equation.",
          cue: "big-ground",
          formula: "N = 1 + \\dfrac{R_f}{R_2} + \\dfrac{R_f}{R_g}",
        },
        {
          say: "Thirty kilo ohms adds two, so N becomes five. V one goes straight in, with no divider.",
          text: "30 kΩ adds 2, so $N$ becomes 5. $V_1$ goes straight in, with no divider.",
          cue: "big-done",
          formula: "N = 1 + \\dfrac{60}{30} + \\dfrac{60}{30} = 5",
        },
      ],
    },
    {
      id: "two",
      title: "Two op-amps",
      lines: [
        {
          say: "With several plus terms, two op amps are easier.",
          text: "With several plus terms, two op-amps are easier.",
          cue: "two-start",
          formula: "V_o = 2V_1 + 3V_2 - 4V_3",
        },
        {
          say: "Each one turns the sign around. So the plus terms go through both, and the minus terms only through the second one.",
          cue: "two-path",
          formula: "V_o = -\\big(-(2V_1 + 3V_2)\\big) - 4V_3",
        },
        {
          say: "If a term has a derivative, use a capacitor in place of its input resistor. The number in front is then R f times C.",
          text: "If a term has a derivative, use a capacitor in place of its input resistor. The number in front is then $R_fC$.",
          cue: "two-capacitor",
          formula: "V_o = -R_fC\\,\\dfrac{dV}{dt}",
        },
      ],
    },
    {
      id: "write",
      title: "What to write",
      lines: [
        {
          say: "In the test, write it in this order.",
          cue: "write-0",
        },
        {
          say: "One. Split the equation into minus terms and plus terms.",
          text: "One: split the equation into minus terms and plus terms.",
          cue: "write-1",
        },
        {
          say: "Two. Choose R f, and find a resistor for each minus term.",
          text: "Two: choose $R_f$, and find a resistor for each minus term.",
          cue: "write-2",
        },
        {
          say: "Three. Work out N, and then the divider for the plus term.",
          text: "Three: work out $N$, and then the divider for the plus term.",
          cue: "write-3",
        },
        {
          say: "Four. Draw the circuit, with every value on it.",
          text: "Four: draw the circuit, with every value on it.",
          cue: "write-4",
        },
        {
          say: "Then check it. Put one volt at each input in turn, with the others at zero, and see if the numbers come back.",
          cue: "write-5",
        },
        {
          say: "Now build one yourself.",
          cue: "write-5",
        },
      ],
    },
  ],
  // It has circuits to build instead. These are for going over it again.
  practice: (rand) => {
    const [second, third] = rand.mix([2, 3, 4, 5, 6]);
    const first = rand.of([2, 3, 4, 5]);
    const gain = 1 + second + third;
    const wanted = `$V_o = ${first}V_1 - ${second}V_2 - ${third}V_3$`;
    return [
      number(
        `One op-amp has to solve ${wanted}. $R_f$ is 60 kΩ. Which resistor does $V_2$ need, in kΩ?`,
        60 / second,
        "kΩ",
        `The number in front is $R_f/R_2$, so $R_2 = 60/${second} = ${60 / second}$ kΩ.`,
      ),
      number(
        `One op-amp has to solve ${wanted}. How big is $N$, the gain from the plus input?`,
        gain,
        "",
        `One plus the numbers of the minus terms: $1 + ${second} + ${third} = ${gain}$.`,
      ),
      number(
        `$N$ is ${gain}, but you want $${first}V_1$. From $V_1$ to the plus input you take $R_a$ = ${5 * (gain - first)} kΩ. How big is $R_b$, from there to ground, in kΩ?`,
        5 * first,
        "kΩ",
        `Just $\\frac{${first}}{${gain}}$ of $V_1$ may arrive. So $R_b$ to $R_a$ is like ${first} to ${gain - first}, and one part is 5 kΩ here.`,
      ),
      order(
        rand,
        "You get an equation, and have to design its circuit. Put the steps in order.",
        [
          "Split it into minus terms and plus terms",
          "Choose $R_f$, and a resistor for each minus term",
          "Work out $N$",
          "Find the divider for the plus term",
          "Draw the circuit with every value",
        ],
        "The minus terms come first, because they decide how big $N$ is.",
      ),
    ];
  },
  past: {
    test: [
      "eda6c57e-4965-43af-876d-1288ee31e449",
      "caa976a2-e27f-4724-8820-14dd53369382",
      "0f81e15b-d876-4e60-8964-174453daec23",
      "93088c4b-0a33-4b5c-bc72-d5d2cefd0b8a",
    ],
    final: [
      "3e03ae4e-eca2-420c-9337-02ec99c50211",
      "d83da8f2-23a5-4384-b839-23258b7e7114",
    ],
  },
};
export default lesson;
