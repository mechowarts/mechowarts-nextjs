# Decision record for spec 0003

## Context

Mechowarts already records focus sessions, learned topics, class tests and exams. What it lacks is a reason to come back during the quiet weeks, when most students stop studying until an exam is close.

You decided three things on 2026-12-25:

1. Previous years' questions will feed a weekly championship, based on upcoming exams, that gives a very large amount of XP.
2. Leagues belong to one series and may show names. Activities common to all series get their own league.
3. XP never resets. It raises levels, and each level is harder than the last.

These facts also shaped the plan:

- A series has about 60 students. The app runs on Vercel and Neon with no scheduled jobs.
- Topics are ticked by the student. Marks and attendance are private. Focus time is recorded by the server.
- Some managers are students in the same series they manage, so the people who prepare questions also compete.
- `design.md` bans points and scoreboards, and asks for a grown up, quiet look.

### What the past papers look like

I looked through `D:\Academics\2-2` on 2026-12-25.

| Course    | Typed text to work from                                      | Papers covered             |
| --------- | ------------------------------------------------------------ | -------------------------- |
| EEE 2297  | Topic by topic analysis, with its source and cropped figures | 7, 2015 to 2023            |
| EEE 2287  | Topic by topic analysis                                      | 2015 to 2025, by its title |
| Math 2227 | Question bank by topic, 145 questions                        | 8, 2015 to 2023            |
| ME 2255   | Topic by topic analysis, with its source                     | 4, 2019 to 2023            |
| MTE 2205  | Analysis by syllabus topic                                   | 2015 to 2023               |

- The original papers and the 23 series class tests are scans with almost no text a computer can read. The typed analyses are the useful starting point.
- Nearly every question I sampled asks the student to derive, define, compare, sketch or solve in several steps. A computer cannot mark those answers.
- The calculation questions, common in EEE 2297 and ME 2255, turn into number questions well.
- Many need a circuit or a waveform, so questions need formulas early and pictures soon after.

> **Changed later.** The owner decided that nobody has to check questions first. Students report a wrong answer, and everyone is marked again. The owner also decided that a higher CGPA should earn the most XP, because better results are the point of the whole app.

> ⚠️ Premise note: "Add previous years' questions and make an online test" hides a step. The questions must be rewritten so a computer can mark them, and each one must be checked. One wrong answer key in a test worth this much XP would cost more trust than a week without a test. The plan therefore treats the question bank as real work with its own page and steps.

## Options considered

### How XP is stored

**Option 1: a ledger.** Every earning adds a row to one table. This is the usual design for points.

- Pro: one simple table, and a full history.
- Con: a focus session ends by itself, with no request to the server. Something must notice and add the row later, and the 120 limit means changing rows through the day.

**Option 2: count from the real records (chosen).** A view reads sessions, learned topics and results. Only facts that would be lost are stored.

- Pro: it cannot disagree with the records, needs no catching up, and counts old focus time at once.
- Con: changing a rate later needs care, so that old XP stays the same.

**Option 3: a running total on each student.**

- Pro: the fastest to read.
- Con: one missed or repeated update makes it wrong for good, and nothing shows why.

### How weeks and championships close

- **The next visit closes them (chosen).** It needs no new service. The bell already asks the server every minute while anyone has the app open.
- **A scheduled job.** It is exact and could send phone alerts at 8 PM. It adds something to run and watch, and may need a paid plan. It can be added later and call the same function.

### When the championship runs

- **Friday, 8 PM to 10 PM (chosen).** Friday has no classes and ends the league week. Two hours leaves room for a late start or a slow connection.
- **Any time on Friday.** Easier to fit in, but answers would spread through chat for hours.
- **One fixed start.** The fairest, but one power cut or late bus loses the week.

### Written answers

- **Only questions a computer can mark (chosen).** Results are instant and the same for everyone.
- **Written answers marked by people.** Closer to the real exam, but it asks someone to mark up to 60 scripts every week.
- **Written answers marked by AI.** Possible one day, but with this much XP at stake every doubtful mark becomes an argument.

## Rationale

Counting from the records fits because focus time is already recorded reliably, and it is the source that happens most often. The other sources are rare, so storing those is simple.

Leagues use this week's XP and levels use the total. That is how XP can last forever while a newcomer or someone back from a hard month can still win a week.

Topics count for levels and not for leagues. Ticking a topic takes one tap and nobody checks it. If ticks raised a public place, students would tick everything and the machine on Today would stop telling the truth.

The championship is worth so much because it is the only source that shows someone understood something. It is still limited to about two ordinary weeks of focus, so one missed Friday does not end a student's week.

Everyone who plays can win. The first plan kept people who had seen an answer outside the ranking. Then the bank opened to every student, so that rule would have left out whoever practised most. Now practising is how you win, and only the two hours of the championship are protected: the solutions of the quick questions of its courses stay closed for everyone until 10 PM.

Three leagues are enough for 60 students. With more, most tables would hold only a few people.
