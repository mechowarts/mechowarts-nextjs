import { circle, dot, graph, line, placeIn, text } from "@/lib/lessons/draw";
import { choice, number, order } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";

const axes = {
  at: [40, 50, 600, 320] as [number, number, number, number],
  x: [0, 1] as [number, number],
  y: [-1.35, 1.35] as [number, number],
};
const place = placeIn(axes);
const wave = (t: number) => Math.sin(2 * Math.PI * 4 * t);
/** The samples of the 4 Hz wave, taken `rate` times in a second. */
const samples = (rate: number) =>
  Array.from({ length: rate + 1 }, (_, i) => i / rate);
const hiss = (t: number) =>
  0.24 * Math.sin(143 * t + 1) +
  0.2 * Math.sin(227 * t) +
  0.16 * Math.sin(371 * t + 2);
/** Straight lines from sample to sample, as `plot` draws them. */
const joined = (rate: number) => (t: number) => {
  const i = Math.min(Math.floor(t * rate), rate - 1);
  const part = t * rate - i;
  return wave(i / rate) * (1 - part) + wave((i + 1) / rate) * part;
};

const lesson: Lesson = {
  id: "lab-sampling-filters",
  course: "MTE 2206",
  title: "Sampling theorem and filters in MATLAB",
  topics: [
    "Investigation of the sampling theorem using MATLAB",
    "Design of low pass and high pass filters using MATLAB",
  ],
  asked:
    "Up to the 21 series this took two or three lab classes. Later series did filters in LabVIEW instead, so look at your own list of experiments first.",
  recap: "board",
  stages: {
    many: {
      label:
        "A smooth wave with four periods. Twenty dots on it follow its shape well.",
      draw: [
        graph({ ...axes, curves: [{ f: wave, part: "wave" }] }),
        samples(20).map((t) => [
          line(...place(t, 0), ...place(t, wave(t)), {
            part: "dots",
            tone: "action",
          }),
          dot(...place(t, wave(t)), { part: "dots", tone: "action" }),
        ]),
      ],
    },
    few: {
      label:
        "The same wave of 4 hertz with only five samples in a second. The dots also lie on a slow wave of 1 hertz.",
      draw: [
        graph({
          ...axes,
          curves: [
            { f: wave, part: "wave", tone: "soft" },
            {
              f: (t) => -Math.sin(2 * Math.PI * t),
              part: "alias",
              tone: "action",
              dashed: true,
            },
          ],
        }),
        samples(5).map((t) => circle(...place(t, wave(t)), 9, [], {})),
        text(480, 25, "false slow wave", { part: "alias", tone: "action" }),
      ],
    },
    zero: {
      label:
        "Eight samples in a second hit the 4 hertz wave exactly where it crosses zero.",
      draw: [
        graph({ ...axes, curves: [{ f: wave, part: "wave", tone: "soft" }] }),
        samples(8).map((t) =>
          circle(...place(t, 0), 9, [], { part: "dots", tone: "action" }),
        ),
        text(400, 25, "all samples are zero", {
          part: "dots",
          tone: "action",
        }),
      ],
    },
    code: {
      steps: [
        "`x = A*sin(2*pi*f*t)` with a fine step of 0.001",
        "`fs = 5*f`, and `t1 = 0:1/fs:1`",
        "`xs = A*sin(2*pi*f*t1)`, drawn with `stem`",
        "`plot(t1, xs)` joins the samples again",
        "Run it with `fs` at 1, 2, 5 and 20 times `f`",
      ],
    },
    result: {
      head: ["Sampling", "What you see"],
      rows: [
        ["$f_s = f$", "A flat line"],
        ["$f_s = 2f$", "All zero, if unlucky"],
        ["$f_s = 5f$", "Right, with corners"],
        ["$f_s = 20f$", "Almost the smooth wave"],
      ],
    },
    noisy: {
      label:
        "A wave with noise on it, and the smooth wave that the low pass gives back.",
      draw: [
        graph({
          ...axes,
          curves: [
            { f: (t) => wave(t) + hiss(t), part: "noise", tone: "soft" },
            { f: (t) => 0.95 * wave(t), part: "clean", tone: "action" },
          ],
        }),
        text(180, 25, "noisy", { part: "noise" }),
        text(470, 25, "filtered", { part: "clean", tone: "action" }),
      ],
    },
    corners: {
      label:
        "Twenty samples in a second, joined with straight lines. The frequency is right, but the peaks are cut off.",
      draw: [
        graph({
          ...axes,
          curves: [
            { f: wave, part: "wave", tone: "soft" },
            { f: joined(20), part: "joined", tone: "action" },
          ],
        }),
      ],
    },
    board: {
      points: [
        "Sample more than twice in each period: $f_s > 2f_{max}$",
        "Below that you see a false slow wave: aliasing",
        "In practice, take 10 times $f$ or more",
        "The cutoff of `fir1` is a part of $f_s/2$",
        "`filtfilt` gives no delay, `filter` does",
      ],
    },
  },
  scenes: [
    {
      id: "idea",
      title: "What we do and why",
      lines: [
        {
          say: "A computer can't store a smooth wave. It takes its value again and again, and keeps only these samples.",
          cue: "many:wave,dots",
        },
        {
          say: "How often is enough? The sampling theorem says: more than twice as often as the highest frequency in the signal.",
          cue: "many:dots",
          formula: "f_s > 2f_{max}",
        },
        {
          say: "Take fewer, and the dots lie. This wave has four hertz, but the dots draw a slow wave of one hertz.",
          cue: "few:alias,wave",
        },
        {
          say: "This is called aliasing. The false frequency is the distance from f to the nearest multiple of f s. Here that is one.",
          text: "This is called aliasing. The false frequency is the distance from $f$ to the nearest multiple of $f_s$. Here that is $|4 - 5| = 1$ Hz.",
          cue: "few:alias",
          formula: "f_{alias} = |f - n f_s|",
        },
      ],
      stop: {
        question:
          "An 8 Hz wave is sampled 10 times in a second. Which wave do you see?",
        choices: ["8 Hz", "2 Hz", "18 Hz", "5 Hz"],
        answer: 1,
        because:
          "10 is less than twice 8, so it is too slow. The nearest multiple of 10 is 10 itself, and $|8 - 10| = 2$ Hz.",
      },
    },
    {
      id: "code",
      title: "The program",
      lines: [
        {
          say: "The program has three parts. First the smooth wave, with a time step of one thousandth of a second.",
          cue: "code:1",
        },
        {
          say: "Then the sampling. The step between two samples is one over f s.",
          text: "Then the sampling. The step between two samples is $1/f_s$.",
          cue: "code:2",
        },
        {
          say: "Calculate the wave only at these times, and draw it with stem. In the sine stands f, the signal, and never f s.",
          text: "Calculate the wave only at these times, and draw it with stem. In the sine stands $f$, the signal, and never $f_s$.",
          cue: "code:3",
        },
        {
          say: "Last, plot joins the samples with straight lines. That is our simple way back to a wave.",
          cue: "corners:joined,wave",
        },
        {
          say: "Now run it four times, each time with another sampling rate.",
          cue: "code:5",
        },
      ],
    },
    {
      id: "see",
      title: "What you see",
      lines: [
        {
          say: "With one sample in a period you always hit the same point. You get a flat line.",
          cue: "result:1",
        },
        {
          say: "With exactly two you can be unlucky, and hit only the zeros. That is why it has to be more than two.",
          cue: "zero:dots,wave",
        },
        {
          say: "With five the frequency is right, but there are corners. With twenty it looks like the first wave.",
          cue: "result:4",
        },
      ],
    },
    {
      id: "filter",
      title: "The filter",
      lines: [
        {
          say: "In the next class you add noise to the wave, and take it away again with a low pass filter.",
          cue: "noisy:noise",
        },
        {
          say: "Choose a cutoff just above the signal. For a wave of ten hertz, twelve to fifteen is good.",
          cue: "noisy:clean,noise",
        },
        {
          say: "With a recorded voice, the function fir one wants the cutoff as a part of half the sampling rate. So a half means a quarter of f s.",
          text: "With a recorded voice, the function `fir1` wants the cutoff as a part of half the sampling rate. So 0.5 means a quarter of $f_s$.",
          cue: "noisy:clean",
          formula: "f_c = w \\times \\dfrac{f_s}{2}",
        },
      ],
      stop: {
        question:
          "The recorder uses 8000 samples in a second. You call `fir1(20, 0.3, 'low')`. Where is the cutoff?",
        choices: ["0.3 Hz", "2400 Hz", "300 Hz", "1200 Hz"],
        answer: 3,
        because:
          "Half of 8000 is 4000 Hz. And 0.3 of that is 1200 Hz. The 20 is the order of the filter.",
      },
    },
    {
      id: "wrong",
      title: "What goes wrong",
      lines: [
        {
          say: "If your filtered wave is nearly zero, look at the cutoff. It is probably below your signal.",
          cue: "noisy:clean",
        },
        {
          say: "If your samples are all zero, you wrote f s inside the sine. Then every sample hits a zero.",
          text: "If your samples are all zero, you wrote $f_s$ inside the sine. Then every sample hits a zero.",
          cue: "zero:dots",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Say the theorem in one sentence, and what happens if you break it.",
          cue: "board:2",
        },
        {
          say: "Show the plots with a low and a high sampling rate, and explain the difference.",
          cue: "board:3",
        },
        {
          say: "For the filter, say its type, its order and its cutoff, and why you chose them.",
          cue: "board:5",
        },
      ],
    },
  ],
  practice: (rand) => {
    const top = rand.of([15, 40, 120, 300]);
    const f = rand.of([7, 8, 9]);
    const w = rand.of([0.2, 0.25, 0.4]);
    const times = rand.of([10, 20]);
    const tone = rand.of([5, 10]);
    return [
      number(
        `A signal has frequencies up to ${top} Hz. Above which sampling rate can it be brought back?`,
        2 * top,
        "Hz",
        `The rate has to be more than $2 \\times ${top} = ${2 * top}$ Hz.`,
        0.5,
      ),
      number(
        `A sine wave of ${f} Hz is sampled at 12 Hz. Which frequency do the samples show?`,
        12 - f,
        "Hz",
        `12 is less than ${2 * f}, so there is aliasing: $|${f} - 12| = ${12 - f}$ Hz.`,
        0.5,
      ),
      number(
        `The signal has ${tone} Hz, and you take ${times} samples in each period. How big is the time step in milliseconds?`,
        1000 / (tone * times),
        "ms",
        `$f_s = ${times} \\times ${tone} = ${tone * times}$ Hz, so the step is $1/${tone * times}$ s = ${1000 / (tone * times)} ms.`,
      ),
      number(
        `You call \`fir1(20, ${w}, 'low')\` for a sound with 8000 samples in a second. What is the cutoff in Hz?`,
        w * 4000,
        "Hz",
        `The cutoff is a part of half the rate: $${w} \\times 4000 = ${w * 4000}$ Hz.`,
      ),
      order(
        rand,
        "Put the parts of the filter program in order.",
        [
          "Make the time axis and the clean wave",
          "Add noise with `randn`",
          "Design the filter with `designfilt`",
          "Run the noisy wave through it with `filtfilt`",
          "Plot clean, noisy and filtered",
        ],
        "The filter needs a noisy wave to work on, and the plots need all three.",
      ),
      choice(
        rand,
        "The program says `disp=('Start');` and the text doesn’t come. What is wrong?",
        [
          "The equals sign makes a variable called disp",
          "The word Start needs double quotes",
          "The brackets have to be square ones",
          "`disp` only works with numbers",
        ],
        "With the equals sign, MATLAB stores the text in a variable. Write `disp('Start')`. This mistake is in many old lab programs.",
      ),
    ];
  },
  viva: [
    {
      ask: "Say the sampling theorem.",
      say: "A signal can be brought back from its samples if it is sampled more than twice as fast as its highest frequency.",
    },
    {
      ask: "What is the Nyquist rate?",
      say: "Two times the highest frequency of the signal. The sampling rate has to be above it.",
    },
    {
      ask: "What is aliasing?",
      say: "When we sample too slowly, a fast wave looks like a slow one. That false wave can’t be told from a real one.",
    },
    {
      ask: "Why is exactly twice the frequency not enough?",
      say: "All samples may fall on the zero crossings of the wave. Then we only see zeros.",
    },
    {
      ask: "How do you prevent aliasing in a real system?",
      say: "With a low pass filter before the converter. It removes everything above half the sampling rate.",
    },
    {
      ask: "What do `stem` and `plot` do?",
      say: "`stem` draws each sample as a line with a dot. `plot` joins the points with straight lines.",
    },
    {
      ask: "Why is the sampling rate of a CD 44.1 kHz?",
      say: "We hear up to about 20 kHz. Twice that is 40 kHz, and a little more leaves room for the filter.",
    },
    {
      ask: "What does `randn` do in your program?",
      say: "It makes random numbers with a normal distribution. We add them to the wave as noise.",
    },
    {
      ask: "What is the difference between `filter` and `filtfilt`?",
      say: "`filter` runs once and delays the wave. `filtfilt` runs forwards and backwards, so the delay cancels.",
    },
    {
      ask: "What does FIR mean?",
      say: "Finite impulse response. The output uses only the last few inputs and no feedback, so the filter is always stable.",
    },
    {
      ask: "What does a higher filter order do?",
      say: "It makes the cut sharper, but it needs more calculation and gives more delay.",
    },
  ],
};
export default lesson;
