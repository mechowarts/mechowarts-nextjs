# Writing a lesson

A lesson is one TypeScript file: `data/lessons/<course>/<id>.ts`. It holds words, drawings and questions. The player, the practice and the server are the same for every lesson. Start from [dc-motor](../../../data/lessons/eee-2287/dc-motor.ts), the model.

```bash
# Finds mistakes, and draws every line of the lesson on one picture
node scripts/lessons/check.mjs "EEE 2287" dc-motor --sheet=<a folder>
```

## What goes in

A lesson teaches a **topic of the syllabus**. Past questions only say how deep to go, so that nobody learns too much or too little:

- Teach what past questions of the topic ask again and again. Teach it fully, so that a student could answer them.
- Give a topic that is asked rarely one or two lines, or a row in a table. Leave out what nobody asks, unless the rest makes no sense without it.
- Never aim at one test, one teacher or one year. Class tests and finals differ in shape, so their questions are kept apart in `past`, but the lesson is the same for both.

| Part       | What it holds                                                                                                                                                                       |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`    | The topic in a few words, such as "DC motor: back EMF, current and power"                                                                                                           |
| `topics`   | One to four topics in the words of the syllabus. A lab may use its own                                                                                                              |
| `asked`    | One honest sentence: how often exams ask it, for how many marks, and in which form                                                                                                  |
| `scenes`   | Four to six. The first shows the idea in a picture. The last is "What to write"                                                                                                     |
| `stages`   | What is on the screen, by name                                                                                                                                                      |
| `recap`    | The `id` of the last scene. It has to be enough to remember the lesson weeks later                                                                                                  |
| `practice` | Five to seven tasks with random numbers. Three kinds or more                                                                                                                        |
| `written`  | One or two questions for paper, shaped like a real part of a final, with a marking guide. A lab leaves it out                                                                       |
| `viva`     | Only in a lab, where it is needed: 8 to 12 questions the board asks, each with an answer of one or two sentences that can be said aloud                                             |
| `past`     | Whole ids of questions in the bank: two to four of class tests, three to six of finals, those this lesson prepares for best. An empty list when there are none. A lab leaves it out |

A lesson has 18 to 26 lines and 250 to 450 words, which is two to three minutes. At least two scenes end with a `stop`.

## The words

The voice reads `say`. Write it as a good senior student would explain it to a friend at a table.

- Plain English and short sentences. Many students read English as a second language. Explain every new word when it comes.
- One idea in a line. At most 190 letters, better 80 to 150.
- Why before what. Start from something they can picture. Then the method, then the formula.
- No filler: no "welcome", no "in this lesson", no "let us dive in", no jokes that need explaining, no praise.
- Names and terms that the voice says wrong go in `SOUNDS` of `scripts/lessons/voice.py`, with the sounds they should have. Write them normally in the lesson.
- No dashes to join sentences, and no "not X but Y" for effect.
- `say` may only hold letters and `, . ? ! ' : ; -`. Write numbers and symbols as words: "two hundred volts", "R f", "x squared", "omega". The voice says "kilohms" wrong, so write "kilo ohms".
- Use `text` when the written line should differ: `say: "So s is minus two."`, `text: "So $s = -2$."`. Leave it out when they are the same.
- Don't read a long formula aloud. Say what it means, and show it with `formula`.

## The picture

A drawing is a list of shapes on a sheet of 680 by 420, made with the helpers in `lib/lessons/draw.ts`. On a phone the sheet is only 330 pixels wide. So:

- Few, big things. At most about ten words of text in one drawing. Text has one size (30), or `small` (26) for marks on an axis.
- Leave 16 units of air around text. Nothing may lie on a line or on another word.
- Give parts names, and point at them with the cue: `"shunt:field"`. The rest fades. The cue changes with almost every line, so that there is always something new to look at.
- Teal (`tone: "action"`) is for what moves or what the lesson is about. `moves: true` makes dots flow along a path. `only: true` shows a part just while it is pointed at.
- Draw the real thing: the circuit, the graph, the cut through the machine. A picture that students can draw again in the exam is worth the most. Never decorate.
- `steps` for a method, `points` for a list, `head` and `rows` for a comparison: two or three columns, a few words in each cell, at most six rows. A list or table takes a cue like `"write:3"`, which lights the first three rows.
- Two or three drawings in a lesson at least. Shapes that several lessons of a course share go in `data/lessons/<course>/parts.ts`.
- `label` says in words what the drawing shows, for those who can't see it.

Formulas use KaTeX between dollar signs in `text`, tables, lists and questions. `formula` is written without them. In drawings, `R_f` and `x^2` work without dollars. A formula wider than about 32 letters does not fit on a phone. A formula stays until the next one of its scene. `formula: ""` takes it away when a line has nothing to do with it.

## The questions

- Our own numbers and our own words. Never copy a past question, or a sentence of someone's notes, slides or book. Real questions appear only through their id.
- A wrong choice is a mistake that students really make. It is about as long as the right one, and never silly. In `choice`, the right one comes first in the code, and is mixed later.
- `because` and `why` explain. They don't repeat that it was right.
- `number`: choose the numbers from lists that give tidy results. Say in the question how to round, if it matters, and which unit to answer in. Two percent off is still right.
- `order` for a method or a process with one clear order. `sort` for telling two or three things apart.
- Give a question everything it needs. Tasks may follow on from each other, but each has to say what it uses. When the lesson comes back, two of them are asked without the others, so "the same motor" is not enough.
- The marks in a `written` guide are those a real paper gives it.

## Something to play with

Where a slider teaches more than a sentence, add a play to `lib/lessons/plays/<course>.ts` under the id of the lesson. It has one to three knobs, a drawing made from their values, what it reads (such as "Slip 4%"), and two or three goals. Good ones let students find out something: which gain makes the filter peak, what slip does to torque, when samples lie. `done` has to allow a little room, and the first goal must not be reached at the start.

## Before it is finished

1. Work out every number and formula again, with a small script where you can. A wrong lesson is worse than none.
2. Run the check until it finds nothing.
3. Look at the sheet, card by card. Does each picture fit its sentence? Does anything overlap, leave the sheet or look unlike the real thing?
4. Read the words aloud in your head. Would a student who missed the class follow?
5. Add it to `index.ts` of its course, in the order of the syllabus, and to `data/lessons/chapters.ts` when a chapter begins with it.

Then record it: `scripts/lessons/voice.py` (see [the spec](index.md)).
