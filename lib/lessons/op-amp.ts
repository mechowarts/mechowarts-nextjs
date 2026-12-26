/**
 * The sums behind one op-amp that adds and subtracts. Minus terms go to the
 * minus input, each through its own resistor. A plus term goes to the plus
 * input, straight or through a divider. Resistors are in kΩ.
 */
export type OpAmp = {
  feedback: number;
  /** From each minus term to the minus input. */
  minus: number[];
  /** From the minus input to ground. It only makes N bigger. */
  ground?: number;
  /** The plus input: on ground, straight from the term, or a divider. */
  plus: "ground" | "straight" | { top: number; bottom: number };
};
/** The number in front of each term. The minus ones are below zero. */
export type Terms = { plus: number; minus: number[] };

/** The gain from the plus input: one plus every branch of the minus input. */
export const noiseGain = ({ feedback, minus, ground }: OpAmp) =>
  [...minus, ...(ground ? [ground] : [])].reduce(
    (sum, resistor) => sum + feedback / resistor,
    1,
  );

export function termsOf(circuit: OpAmp): Terms {
  const { plus, minus, feedback } = circuit;
  const share =
    plus === "ground"
      ? 0
      : plus === "straight"
        ? 1
        : plus.bottom / (plus.top + plus.bottom);
  return {
    plus: noiseGain(circuit) * share,
    minus: minus.map((resistor) => -feedback / resistor),
  };
}

const same = (a: number, b: number) => Math.abs(a - b) < 1e-6;

export const solves = (circuit: OpAmp, wanted: Terms) => {
  const got = termsOf(circuit);
  return (
    got.minus.length === wanted.minus.length &&
    same(got.plus, wanted.plus) &&
    got.minus.every((term, i) => same(term, wanted.minus[i]))
  );
};

/** 4, 2.5 or 0.67, the way it is written in an equation. */
export const tidy = (value: number) =>
  String(Math.round((value + Number.EPSILON) * 100) / 100);

/** A circuit to build. The student chooses what is in `choose`. */
export type Round = {
  wanted: Terms;
  feedback: number;
  choose: ("minus1" | "minus2" | "ground" | "top" | "bottom")[];
  plus: "ground" | "straight" | "divider";
  hint: string;
};
export type Chosen = Partial<Record<Round["choose"][number], number>>;

export const RESISTORS = [5, 10, 15, 20, 30, 40, 60];

export const rounds: Round[] = [
  {
    wanted: { plus: 0, minus: [-3, -6] },
    feedback: 60,
    choose: ["minus1", "minus2"],
    plus: "ground",
    hint: "The number in front is $R_f$ divided by the input resistor. A bigger number needs a smaller resistor.",
  },
  {
    wanted: { plus: 2, minus: [-1, -3] },
    feedback: 60,
    choose: ["minus1", "minus2", "top", "bottom"],
    plus: "divider",
    hint: "Do the minus terms first. Then $N = 1 + 1 + 3 = 5$, so $\\frac{2}{5}$ of $V_1$ has to reach the plus input.",
  },
  {
    wanted: { plus: 6, minus: [-2] },
    feedback: 60,
    choose: ["minus1", "ground"],
    plus: "straight",
    hint: "$V_1$ goes straight in, so $N$ itself has to be 6. One and the minus term give 3. The resistor to ground adds the rest.",
  },
];

/** Where every slider starts. No circuit is right like this. */
export const START = 40;

/** The circuit a student has so far. Empty while a resistor is missing. */
export function builtFrom(round: Round, chosen: Chosen): OpAmp | null {
  if (round.choose.some((name) => !(chosen[name]! > 0))) return null;
  const { minus1, minus2, ground, top, bottom } = chosen;
  return {
    feedback: round.feedback,
    minus: [minus1!, ...(minus2 ? [minus2] : [])],
    ground,
    plus:
      round.plus === "divider" ? { top: top!, bottom: bottom! } : round.plus,
  };
}

/** Whether every circuit is right. The server asks this before it pays XP. */
export const allBuilt = (answers: Chosen[]) =>
  answers.length === rounds.length &&
  rounds.every((round, i) => {
    const circuit = builtFrom(round, answers[i]);
    return !!circuit && solves(circuit, round.wanted);
  });

/** A question like the ones in a class test, with its worked answer. */
export type Drill = {
  wanted: Terms;
  circuit: OpAmp;
  gain: number;
};

/**
 * New numbers each time, because teachers change them too. Every resistor is
 * a whole number of kΩ, so it can be done without a calculator.
 */
export function newDrill(random: () => number = Math.random): Drill {
  const pick = <T>(from: T[]) => from[Math.floor(random() * from.length)];
  const feedback = 60;
  const first = pick([1, 2, 3, 4, 5, 6]);
  const second = pick([1, 2, 3, 4, 5, 6].filter((term) => term !== first));
  const gain = 1 + first + second;
  // Below N, so that a divider can do it.
  const plus = pick(
    Array.from({ length: gain - 2 }, (_, i) => i + 2).filter(
      (term) => term < gain && term !== first && term !== second,
    ),
  );
  const circuit: OpAmp = {
    feedback,
    minus: [feedback / first, feedback / second],
    plus: { top: gain - plus, bottom: plus },
  };
  return { wanted: termsOf(circuit), circuit, gain };
}
