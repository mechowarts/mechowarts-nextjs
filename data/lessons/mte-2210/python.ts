import { box, line, text } from "@/lib/lessons/draw";
import { choice, number, order, sort } from "@/lib/lessons/tasks";
import type { Lesson } from "@/lib/lessons/types";

const list = [3, 5, 8, 13, 21, 34];

const lesson: Lesson = {
  id: "lab-python",
  course: "MTE 2210",
  title: "Python basics: types, lists, loops, functions",
  topics: ["Python fundamentals"],
  asked:
    "One experiment in the newest series. You write short programs, and the board lets you say what a line of code gives.",
  recap: "board",
  stages: {
    types: {
      head: ["Value", "Type", "Good for"],
      rows: [
        ["`7`", "`int`", "counting"],
        ["`2.5`", "`float`", "measuring"],
        ['`"on"`', "`str`", "words"],
        ["`True`", "`bool`", "yes or no"],
        ["`[4, 6]`", "`list`", "many values"],
      ],
    },
    list: {
      label:
        "A list a with six boxes: 3, 5, 8, 13, 21 and 34. Above them are the numbers 0 to 5. Below the last box is minus 1. The slice from 1 to 4 takes 5, 8 and 13.",
      draw: [
        text(40, 200, "a", { part: "boxes" }),
        list.map((value, i) => [
          box(80 + i * 92, 165, 92, 70, String(value), {
            part:
              i > 0 && i < 4 ? "boxes slice" : i === 5 ? "boxes last" : "boxes",
          }),
          text(126 + i * 92, 132, String(i), { part: "index", small: true }),
        ]),
        text(586, 268, "−1", { part: "last", tone: "action", small: true }),
        line(172, 90, 172, 290, { part: "slice", tone: "action" }),
        line(448, 90, 448, 290, { part: "slice", tone: "action" }),
        text(172, 66, "1", { part: "slice", tone: "action" }),
        text(448, 66, "4", { part: "slice", tone: "action" }),
        text(310, 320, "a[1:4]", { part: "slice", tone: "action" }),
      ],
    },
    code: {
      label:
        "A function in five lines. Def mean of a. Total is zero. For x in a. Total is total plus x. Return total over the length of a.",
      draw: [
        text(60, 50, "def mean(a):", { part: "def", at: "start" }),
        line(74, 78, 74, 320, { part: "space", tone: "soft" }),
        text(120, 110, "total = 0", { part: "zero", at: "start" }),
        text(120, 170, "for x in a:", { part: "loop", at: "start" }),
        line(134, 198, 134, 254, { part: "space", tone: "soft" }),
        text(180, 230, "total = total + x", {
          part: "add",
          at: "start",
          tone: "action",
        }),
        text(120, 290, "return total / len(a)", { part: "ret", at: "start" }),
        text(60, 372, "mean([4, 6, 11])  →  7", {
          part: "use",
          at: "start",
          tone: "action",
        }),
      ],
    },
    errors: {
      head: ["Error", "What to look for"],
      rows: [
        ["`SyntaxError`", "A missing : or )"],
        ["`IndentationError`", "Wrong spaces"],
        ["`NameError`", "A typo in a name"],
        ["`TypeError`", "Text meets number"],
        ["`IndexError`", "The list is shorter"],
      ],
    },
    board: {
      points: [
        "**Types:** `int`, `float`, `str`, `bool`",
        "**`input()`** always gives text",
        "**Lists:** count from 0, `-1` is the last",
        "**Slice:** the stop is not taken",
        "**Spaces** show what belongs together",
        "**Error:** read the last line first",
      ],
    },
  },
  scenes: [
    {
      id: "types",
      title: "Values have a type",
      lines: [
        {
          say: "Python reads your file from top to bottom. So a name needs its value before you use it.",
          cue: "code:zero,add",
        },
        {
          say: "Every value has a type. It says what you can do with it.",
          cue: "types:5",
        },
        {
          say: "Two plus two is four. But if both are text, Python puts them together, and you get twenty two.",
          text: "2 + 2 is 4. But if both are text, Python puts them together.",
          cue: "types:3",
          formula: '\\texttt{"2" + "2"} \\rightarrow \\texttt{"22"}',
        },
        {
          say: "What a user types in is always text. Turn it into a number before you calculate.",
          cue: "types:3",
          formula: "\\texttt{n = int(input())}",
        },
      ],
      stop: {
        question: "`n = input()` and the user types 5. What does `n * 3` give?",
        choices: ["15", '`"555"`', "8", "An error"],
        answer: 1,
        because:
          '`n` is the text "5". Text times 3 repeats it three times. With `int(input())` you get 15.',
      },
    },
    {
      id: "lists",
      title: "Lists",
      lines: [
        {
          say: "A list keeps many values in their order. Counting starts at zero, so the first value has the number zero.",
          text: "A list keeps many values in their order. Counting starts at 0, so the first value is `a[0]`.",
          cue: "list:boxes,index",
        },
        {
          say: "Minus one is the last value. You don't need to know how long the list is.",
          text: "`a[-1]` is the last value. You don't need to know how long the list is.",
          cue: "list:last,index",
        },
        {
          say: "A slice takes a part. From one to four gives the values at one, two and three. The stop is not taken.",
          text: "A slice takes a part. From 1 to 4 gives the values at 1, 2 and 3. The stop is not taken.",
          cue: "list:slice,index",
        },
        {
          say: "Append puts a new value at the end, and len tells you how many there are.",
          text: "`append` puts a new value at the end, and `len` tells you how many there are.",
          cue: "list:boxes",
          formula: "\\texttt{a.append(55)}",
        },
      ],
      stop: {
        question: "`a = [3, 5, 8, 13, 21, 34]`. What is `a[2:5]`?",
        choices: [
          "`[8, 13, 21]`",
          "`[5, 8, 13, 21]`",
          "`[8, 13, 21, 34]`",
          "`[5, 8, 13]`",
        ],
        answer: 0,
        because:
          "Number 2 is the value 8, because we count from 0. The stop 5 is not taken, so 34 is out.",
      },
    },
    {
      id: "code",
      title: "Loops and functions",
      lines: [
        {
          say: "Let us get the mean of a list. First, the total is zero.",
          cue: "code:zero",
        },
        {
          say: "The for loop takes one value after the other and adds it to the total.",
          text: "The `for` loop takes one value after the other and adds it to the total.",
          cue: "code:loop,add",
        },
        {
          say: "The spaces at the start of a line matter. They show Python what belongs to the loop.",
          cue: "code:space,loop,add",
        },
        {
          say: "Put it all into a function, and you can use it again with any list. Return gives the result back.",
          text: "Put it all into a function, and you can use it again with any list. `return` gives the result back.",
          cue: "code:def,ret,use",
        },
      ],
    },
    {
      id: "errors",
      title: "When it breaks",
      lines: [
        {
          say: "Red text is help. Read the last line first. It says what is wrong, and above it you find the line number.",
          cue: "errors:5",
        },
        {
          say: "A name error is mostly a typing mistake. In a notebook, you may also have forgotten to run a cell.",
          cue: "errors:3",
        },
        {
          say: "In a type error, a text meets a number. In an index error, you ask for a value that isn't there.",
          cue: "errors:5",
        },
      ],
    },
    {
      id: "board",
      title: "What the board asks",
      lines: [
        {
          say: "Know the types, and that input always gives text.",
          text: "Know the types, and that `input()` always gives text.",
          cue: "board:2",
        },
        {
          say: "Count from zero, and leave out the stop of a slice. Most wrong answers come from here.",
          cue: "board:4",
        },
        {
          say: "Say why the spaces matter. They are the brackets of Python.",
          cue: "board:5",
        },
        {
          say: "And if your code breaks in front of the board, read the last line aloud.",
          cue: "board:6",
        },
      ],
    },
  ],
  practice: (rand) => {
    const n = rand.of([4, 5, 6]);
    const start = rand.of([2, 3]);
    const stop = rand.of([7, 8]);
    const a = rand.of([17, 23, 29]);
    const index = rand.of([1, 3, 4]);
    return [
      number(
        `\`total = 0\`, then \`for i in range(${n}):\` and inside it \`total = total + i\`. What is the total at the end?`,
        (n * (n - 1)) / 2,
        "",
        `\`range(${n})\` gives 0 to ${n - 1}. Their sum is ${(n * (n - 1)) / 2}. The ${n} itself is not taken.`,
        1,
      ),
      number(
        `How many values does \`a[${start}:${stop}]\` have, if the list is long enough?`,
        stop - start,
        "",
        `Stop minus start: $${stop} - ${start} = ${stop - start}$. The value at ${stop} is not taken.`,
        1,
      ),
      number(
        `What does \`${a} // 5\` give?`,
        Math.floor(a / 5),
        "",
        `Two strokes divide and throw the rest away. ${a} is $5 \\times ${Math.floor(a / 5)}$ and ${a % 5} more. The rest comes from \`${a} % 5\`.`,
        1,
      ),
      number(
        `\`a = [3, 5, 8, 13, 21, 34]\`. What is \`a[${index}]\`?`,
        list[index],
        "",
        `Count from 0: ${list.slice(0, index + 1).join(", ")}. So number ${index} is ${list[index]}.`,
        1,
      ),
      sort(
        rand,
        "Which type has each value?",
        {
          "`int`": ["`7`", "`len(a)`"],
          "`float`": ["`2.0`", "`7 / 2`"],
          "`str`": ['`"7"`', "`input()`"],
        },
        "The point makes a float, and a normal division does too. Quotes make text, and `input()` always gives text.",
      ),
      rand.of([
        () =>
          choice(
            rand,
            '`print("Speed: " + 5)` stops with a TypeError. How do you repair it?',
            [
              '`print("Speed:", 5)`',
              '`print("Speed: " + int(5))`',
              "`print(Speed: 5)`",
              '`print("Speed: " - 5)`',
            ],
            "You can't add a text and a number. With a comma, `print` shows both. `str(5)` would work as well.",
          ),
        () =>
          order(
            rand,
            "Build a function that counts the values above 10. Put the lines in order.",
            [
              "`def count(a):`",
              "`n = 0`",
              "`for x in a:`",
              "`if x > 10:`",
              "`n = n + 1`",
              "`return n`",
            ],
            "First the name, then the start value, then the loop with its condition. The return comes after the loop.",
          ),
      ])(),
    ];
  },
  viva: [
    {
      ask: "Why is Python so popular for engineers?",
      say: "It is easy to read, it is free, and it has libraries for numbers, plots and machine learning.",
    },
    {
      ask: "What is the difference between a list and a tuple?",
      say: "I can change a list after I made it. A tuple stays as it is.",
    },
    {
      ask: "What is a dictionary?",
      say: "It keeps pairs of a key and a value. I find a value by its key and not by its place.",
    },
    {
      ask: "What does range five give?",
      say: "The numbers zero, one, two, three and four. The five itself is not in it.",
    },
    {
      ask: "What is the difference between a for loop and a while loop?",
      say: "A for loop goes through a known row of values. A while loop runs as long as its condition is true.",
    },
    {
      ask: "Why do we write functions?",
      say: "So that I write a thing once and use it many times. The code is shorter, and I repair it in one place.",
    },
    {
      ask: "What is the difference between return and print?",
      say: "Return gives the value back to the program, so I can go on with it. Print only shows it on the screen.",
    },
    {
      ask: "What is the difference between one equals sign and two?",
      say: "One gives a value to a name. Two ask if both sides are the same.",
    },
    {
      ask: "Why do spaces matter in Python?",
      say: "They show which lines belong together, for example inside a loop. Other languages use brackets for that.",
    },
    {
      ask: "What does break do?",
      say: "It ends the loop at once. With continue, only this round ends, and the loop goes on with the next value.",
    },
    {
      ask: "How do you find an error in your code?",
      say: "I read the last line of the message and look at the line number. Then I print the values just before that line.",
    },
  ],
};
export default lesson;
