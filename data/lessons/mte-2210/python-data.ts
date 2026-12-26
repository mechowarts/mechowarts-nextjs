import { arrow, dot, graph, line, placeIn, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";
import { points } from "./parts";

const sheet = {
  at: [80, 50, 520, 300] as [number, number, number, number],
  x: [0, 9] as [number, number],
  y: [0, 16] as [number, number],
};
const place = placeIn(sheet);
/** The best line through the points, found with the least squares. */
const best = (x: number) => 1.81 + 1.54 * x;
/** The points of the picture lie further away, so that one sees the errors. */
const shown = points.map(([x, y]) => [x, best(x) + 3 * (y - best(x))] as const);
const [low, high] = [2, 6].map((i) => place(...shown[i]));

const lesson: Lesson = {
  id: "lab-python-data",
  course: "MTE 2210",
  title: "Data in Python: clean it, then fit a line",
  topics: [
    "Python libraries and data analysis",
    "Linear regression with scikit-learn",
  ],
  asked:
    "Two experiments in the newest series. The board asks for the job of each library, how you treat gaps in the data, and what R squared tells you.",
  recap: "board",
  stages: {
    tools: {
      head: ["Library", "Its job"],
      rows: [
        ["NumPy", "Fast lists of numbers"],
        ["pandas", "Tables"],
        ["Matplotlib", "Plots"],
        ["seaborn", "Nicer plots, less code"],
        ["scikit-learn", "Machine learning"],
      ],
    },
    double: {
      head: ["You write", "You get"],
      rows: [
        ["`[1,2]*2`", "`[1, 2, 1, 2]`"],
        ["`np.array([1,2])*2`", "`[2 4]`"],
      ],
    },
    clean: {
      head: ["You type", "What it does"],
      rows: [
        ["`pd.read_csv(f)`", "Loads the table"],
        ["`df.head()`", "The first 5 rows"],
        ["`df.info()`", "Types and gaps"],
        ["`df.describe()`", "Mean, min, max"],
        ["`df.dropna()`", "Drops rows with gaps"],
      ],
    },
    fit: {
      label:
        "Eight points that rise from left to right, with a straight line through them. Short dashed lines show how far each point is from the line.",
      draw: [
        graph({
          ...sheet,
          xName: "x",
          yName: "y",
          curves: [{ f: best, part: "line", tone: "action" }],
        }),
        shown.map(([x, y]) => {
          const [px, py] = place(x, y);
          const [, on] = place(x, best(x));
          return [
            line(px, py, px, on, { part: "gaps", tone: "action" }),
            dot(px, py, {
              part: x === 3 || x === 7 ? "points test" : "points train",
            }),
          ];
        }),
        text(300, 90, "y = a + b x", { part: "line", tone: "action" }),
        arrow(318, 318, low[0] + 14, low[1] + 12, {
          part: "test",
          dashed: true,
        }),
        arrow(400, 306, high[0] - 8, high[1] + 16, {
          part: "test",
          dashed: true,
        }),
        text(360, 326, "test", { part: "test" }),
      ],
    },
    learn: {
      steps: [
        "Choose `X` and `y`",
        "Split: 80% to learn, 20% to test",
        "`model.fit(X_train, y_train)`",
        "`model.predict(X_test)`",
        "Compare with the real values",
      ],
    },
    board: {
      points: [
        "**NumPy** numbers, **pandas** tables",
        "**First look:** `head`, `info`, `describe`",
        "**Gaps:** drop the row, or fill it",
        "**Split** before you fit",
        "**RMSE:** the typical error, same unit",
        "**$R^2$:** 1 is perfect, 0 is no help",
      ],
    },
  },
  scenes: [
    {
      id: "tools",
      title: "The right library",
      lines: [
        {
          say: "You don't write everything yourself. For each job there is a library, and you import it at the top.",
          cue: "tools:5",
          formula: "\\texttt{import numpy as np}",
        },
        {
          say: "Why not use a normal list? Times two only repeats it. An array of NumPy calculates with every number.",
          cue: "double:2",
          formula: "\\texttt{import numpy as np}",
        },
        {
          say: "Pandas is like a sheet in Excel. It has rows, and columns with names.",
          cue: "tools:2",
          formula: '\\texttt{df["temp"].mean()}',
        },
      ],
      stop: {
        question: "`a = np.array([1, 2, 3])`. What is `a * 2`?",
        choices: ["`[1 2 3 1 2 3]`", "`[2 4 6]`", "`12`", "An error"],
        answer: 1,
        because:
          "An array does the calculation for each number. Only a normal list repeats itself.",
      },
    },
    {
      id: "clean",
      title: "Look, then clean",
      lines: [
        {
          say: "Load the file, and look at it before you calculate anything.",
          cue: "clean:2",
        },
        {
          say: "Info shows the type of each column and how many values are missing. A number column that says object or string has text in it.",
          text: "`info` shows the type of each column and how many values are missing. A number column that says `object` or `str` has text in it.",
          cue: "clean:3",
        },
        {
          say: "Describe shows the smallest and the biggest value. A room at nine hundred degrees is a mistake, and you see it here.",
          text: "`describe` shows the smallest and the biggest value. A room at 900 °C is a mistake, and you see it here.",
          cue: "clean:4",
        },
        {
          say: "Then treat the gaps. With many rows, drop the bad ones. With few, fill the gap with the median.",
          cue: "clean:5",
          formula: "\\texttt{s.fillna(s.median())}",
        },
        {
          say: "Now plot it. Your eye finds in a second what a table hides.",
          cue: "fit:points",
          formula: "\\texttt{plt.scatter(x, y)}",
        },
      ],
      stop: {
        question:
          "The values are 20, 21, 22 and 900. Why is the median a better filling than the mean?",
        choices: [
          "It is faster to calculate",
          "One wrong value hardly moves it",
          "It is always bigger",
          "It has no unit",
        ],
        answer: 1,
        because:
          "The mean is about 241, and no real value is near it. The median is 21.5, right in the middle of the good ones.",
      },
    },
    {
      id: "fit",
      title: "Fit a line",
      lines: [
        {
          say: "The points lie nearly on a line. We look for the start a and the slope b that fit best.",
          text: "The points lie nearly on a line. We look for the start $a$ and the slope $b$ that fit best.",
          cue: "fit:points,line",
          formula: "\\hat{y} = a + b\\,x",
        },
        {
          say: "Best means that the squares of all the errors together are as small as possible.",
          cue: "fit:points,line,gaps",
          formula: "\\sum (y - \\hat{y})^2 \\rightarrow \\min",
        },
        {
          say: "Hide some points first. The model learns from eighty percent, and you test it with the other twenty.",
          text: "Hide some points first. The model learns from 80%, and you test it with the other 20%.",
          cue: "fit:train,test",
          formula: "\\hat{y} = a + b\\,x",
        },
        {
          say: "In the program these are only two calls: fit, and then predict.",
          text: "In the program these are only two calls: `fit`, and then `predict`.",
          cue: "learn:5",
          formula: "\\hat{y} = a + b\\,x",
        },
        {
          say: "R squared says how much of the up and down your line explains. One is perfect.",
          text: "$R^2$ says how much of the up and down your line explains. 1 is perfect.",
          cue: "fit:line,gaps,points",
          formula:
            "R^2 = 1 - \\dfrac{\\sum (y - \\hat{y})^2}{\\sum (y - \\bar{y})^2}",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Give one job for each library. NumPy is for numbers, and pandas is for tables.",
          cue: "board:1",
        },
        {
          say: "Say how you looked at the data, and what you did with the gaps.",
          cue: "board:3",
        },
        {
          say: "Say why you split the data. Else you test the model with the answers it has already seen.",
          cue: "board:4",
        },
        {
          say: "Read your numbers. The typical error has the unit of y. And R squared near one means a good fit.",
          text: "Read your numbers. The typical error has the unit of $y$. And $R^2$ near 1 means a good fit.",
          cue: "board:6",
        },
        {
          say: "If it is good on the old data and bad on the new, your model has learned by heart.",
          cue: "board:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const rows = rand.of([50, 200, 400]);
    const a = rand.of([2, 5]);
    const b = rand.of([0.5, 1.5, 3]);
    const x = rand.of([10, 20]);
    const rest = rand.of([10, 25, 5]);
    const [one, two] = rand.of([
      [3, 4],
      [6, 8],
    ] as const);
    const rmse = Math.round(Math.sqrt((one * one + two * two) / 2) * 100) / 100;
    return [
      number(
        `The table has ${rows} rows. You split it 80 to 20. How many rows are left for the test?`,
        rows * 0.2,
        "rows",
        `20% of ${rows} is ${rows * 0.2}. The model learns from the other ${rows * 0.8}.`,
        1,
      ),
      number(
        `The model found $a = ${a}$ and $b = ${b}$. What does it predict for $x = ${x}$?`,
        a + b * x,
        "",
        `$\\hat{y} = ${a} + ${b} \\times ${x} = ${a + b * x}$.`,
      ),
      number(
        `The squares of the errors add up to ${rest}. The squares around the mean add up to 100. What is $R^2$?`,
        1 - rest / 100,
        "",
        `$R^2 = 1 - ${rest}/100 = ${1 - rest / 100}$. The line explains ${100 - rest}% of the up and down.`,
      ),
      number(
        `A model makes two errors, ${one} °C and −${two} °C. What is its RMSE?`,
        rmse,
        "°C",
        `Square, take the mean, then the root: $\\sqrt{(${one * one} + ${two * two})/2} \\approx ${rmse}$ °C. The mean of the errors would let plus and minus cancel.`,
      ),
      order(
        rand,
        "Go from a file to a model. Put the steps in order.",
        [
          "Load the file",
          "Look at the types and the gaps",
          "Clean the data",
          "Split it into two parts",
          "Fit the model",
          "Predict and compare",
        ],
        "You clean the data before the model sees it, because it learns the mistakes too. And you split before you fit.",
      ),
      rand.of([
        () =>
          choice(
            rand,
            "$R^2$ is 0.99 on the data for learning and 0.35 on the test data. What happened?",
            [
              "The model learned its data by heart",
              "The model is very good",
              "The test data has the wrong unit",
              "The file was not loaded",
            ],
            "It knows the points it has seen, but not the rule behind them. This is overfitting. Take a simpler model or more data.",
          ),
        () =>
          sort(
            rand,
            "Which library do you take?",
            {
              NumPy: ["Mean of a million numbers"],
              pandas: ["Read a CSV file", "Drop rows with gaps"],
              Matplotlib: ["Draw a scatter plot", "Name the axes"],
            },
            "NumPy calculates, pandas handles tables, and Matplotlib draws.",
          ),
      ])(),
    ];
  },
  viva: [
    {
      ask: "Why is a NumPy array better than a list for calculations?",
      say: "It calculates with all values at once and is much faster. All its values have the same type.",
    },
    {
      ask: "What is a data frame?",
      say: "The table of pandas. It has rows, and columns with names, and each column has its own type.",
    },
    {
      ask: "What does describe show?",
      say: "For each column with numbers, how many values there are, the mean, the spread, the smallest, the biggest and the quarters.",
    },
    {
      ask: "What can you do with missing values?",
      say: "Drop the rows, or fill the gaps, for example with the median. It depends on how many are missing, and why.",
    },
    {
      ask: "What is an outlier?",
      say: "A value far away from all others. I check if it is a mistake or a real event before I take it out.",
    },
    {
      ask: "What is linear regression?",
      say: "It finds the straight line that fits the points best. Then I can predict y for a new x.",
    },
    {
      ask: "What do the slope and the intercept mean?",
      say: "The slope says how much y changes when x grows by one. The intercept is y when x is zero.",
    },
    {
      ask: "Why do you split the data?",
      say: "To test the model with data that it has never seen. Else I only measure how well it remembers.",
    },
    {
      ask: "What is the difference between MAE and RMSE?",
      say: "MAE is the mean size of the errors. RMSE squares them first, so big errors count more.",
    },
    {
      ask: "What does an R squared of zero point nine mean?",
      say: "The model explains ninety percent of the up and down in y. Ten percent come from something else.",
    },
    {
      ask: "Can R squared be negative?",
      say: "Yes, on test data. Then the model is worse than always saying the mean.",
    },
    {
      ask: "What is overfitting?",
      say: "The model learned its data by heart, with all the noise. It is good on old data and bad on new data.",
    },
  ],
};
export default lesson;
