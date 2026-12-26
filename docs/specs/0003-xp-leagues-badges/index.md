# 0003. XP, leagues, badges and the weekly championship

**Date**: 2026-12-25
**Status**: Accepted
**Decision record**: [rationale.md](./rationale.md)

## Summary

Students earn XP (points that never reset) for a higher CGPA, focused study, learned topics and a weekly online championship made from previous years' questions. XP raises a level that gets harder each time. Weekly leagues inside each series, plus one for the whole department, compare this week's effort. Badges mark a few real milestones. All of it lives in Practice and Profile, so Today and the course pages stay calm.

## Structure

| Part                                          | What it settles                                               |
| --------------------------------------------- | ------------------------------------------------------------- |
| [0001 XP and levels](./0001-xp-and-levels.md) | What earns XP, how it is counted, and the level sums          |
| [0002 Championship](./0002-championship.md)   | The question bank, the weekly test, marking and fair play     |
| [0003 Leagues](./0003-leagues.md)             | Series leagues, moving up and down, and the department league |
| [0004 Badges](./0004-badges.md)               | The twelve badges and when each is earned                     |
| [0005 Results and CGPA](./0005-results.md)    | All eight semesters, adding results, and what a rise earns    |
| [0006 Question beta](./0006-question-beta.md) | Practice, mock tests, reports and fixes for every student     |

**Shared contract**. Every part follows these rules:

- A player is a roll number, never a login. Someone who uses both the Google and the roll login has one total.
- XP is read only from the `xp_daily` view. No page adds up points in its own way.
- A day is a day in Dhaka. A week runs from Saturday to Friday, as `weekStartFor` already does.
- There is no scheduled job. `settleDue()` finishes anything overdue when someone next opens the app. It marks championships first, then closes league weeks.
- Settling is safe to repeat. Two people opening the app at the same second get one result.
- Total XP never goes down. The one exception is a fix to a question that a manager undoes.

## Requirements

**User stories**:

- As a student, I want my study to add up to something so that I keep going through the semester.
- As a student, I want a weekly test on what my next exams cover so that I practise real questions early.
- As a student, I want to compare this week with my series so that a slow start last month does not matter.
- As a content manager, I want to prepare and correct questions in one place so that the championship is correct and fair.

**Acceptance criteria**:

XP and levels

- **AC-1**: A finished focus minute earns 1 XP, up to 120 a day. Four focus days in a week earn 50 more. A topic earns 10 the first time it is learned, and never again.
- **AC-2**: Class marks and attendance never earn or lose XP. Only a higher CGPA does, under **AC-21**.
- **AC-3**: Total XP never goes down, even after a student unticks a topic or a semester is archived. Only undoing a fix takes back what it paid.
- **AC-4**: Profile shows the level, the XP left to the next level, and where this week's XP came from. Going from level `n` to the next takes `100 × n` XP.

Championship

- **AC-5**: Managers can add, import, check and retire questions. Every question that is not retired can appear in a championship. Checking is optional, and students can report a wrong answer.
- **AC-6**: Each series with an active semester has a championship on Friday from 8 PM to 10 PM, with up to 20 questions chosen from the exams of the next 14 days. A Friday inside a vacation or before the semester is skipped.
- **AC-7**: A student gets one attempt of 25 minutes. Answers are saved as they go, survive a reload or a lost connection, and count even if the student never presses Submit.
- **AC-8**: No correct answer or explanation reaches a student's browser before the championship closes.
- **AC-9**: After closing, a student sees their mark, their place, every answer with its explanation, and the years it was asked. The first ten places are listed by name. Everyone else sees only their own place.
- **AC-10**: Everyone who plays can win, because everyone can practise the whole bank. While a championship is open, nobody can open the solutions of the questions of its courses or change them, and the page says why.
- **AC-11**: A wrong answer key can be corrected after closing. Everyone is marked again and nobody loses XP.
- **AC-12**: With fewer than 10 usable questions there is no championship that week, and the page says so plainly.

Leagues

- **AC-13**: Each series has three leagues, Aluminium, Steel and Titanium. Everyone starts in Aluminium. The table shows names and this week's XP.
- **AC-14**: When a week ends, the top fifth of each league moves up and the bottom fifth moves down. A student with no XP that week stays where they are.
- **AC-15**: Topics do not count in a league, because students tick them for themselves.
- **AC-16**: A department league ranks students of every series together on focus minutes, and on mistakes found and fixed in the question bank.

Results

- **AC-20**: Courses shows all eight semesters. Once a semester is over, a student can add and change their grades, and sees the GPA of that semester and their CGPA. Nobody else can see them.
- **AC-21**: A semester that raises the CGPA earns 2,000 to 3,000 XP, more than anything else. It is paid once for each semester, is never taken back, and does not count in a league.

Question beta

- **AC-22**: Every student can practise the questions of their own semester by topic, by past paper or in order, with formulas, circuits, tables and code drawn as in the paper.
- **AC-23**: No answer or solution reaches the browser before the student has tried the question or finished the test.
- **AC-24**: A student can take a quick test, a written test or a whole past paper against the clock. Answers survive a reload, and the test counts even if they never press Finish.
- **AC-25**: Any student can report a question, and any other student can fix it or answer why it is right. Nobody can close what only they reported.
- **AC-26**: A report that leads to a fix earns 15 XP and the fix earns 30, five of each a day at most.
- **AC-27**: Every fix keeps what was there before, and whoever looks after the course can undo it.
- **AC-28**: A student can read a whole topic, paper or course on one page, with the solutions closed until they ask, and can show only quick or only written questions.
- **AC-29**: A student can save questions, find the ones they got wrong again, and search the courses of their semester by the words of a question or its topic.

Badges and design

- **AC-17**: Twelve badges can be earned. Each is given once, with its date, and is never taken away. Only the student sees their own badges.
- **AC-18**: Today and the course pages show no XP, level, league or badge. Today may list the championship as an event on Friday. XP may show where it is earned: inside an open lesson, and while adding semester results.
- **AC-19**: Every new page works by keyboard, at 320px wide, in dark mode and with reduced motion, and has a page guide and a loading hint.

## Decision

**Chosen option**: Option 2, count XP from the records that already exist, and store only what cannot be worked out later.

A Postgres view (a saved query that acts like a table) turns focus sessions, learned topics and championship results into one list of XP. Championships and league weeks are closed the next time someone opens the app.

**Implementation skills**: `drizzle-orm-patterns` (`giuseppe-trisciuoglio/developer-kit`, `.agents/skills/drizzle-orm-patterns/`) · `zod` (`pproenca/dot-skills`, `.agents/skills/zod/`) · `react-hook-form` (`pproenca/dot-skills`, `.agents/skills/react-hook-form/`) · `shadcn` (`shadcn-ui/ui`, `.agents/skills/shadcn/`) · `web-rules` (`pproenca/dot-skills`, `.agents/skills/web-rules/`)

## Feature design

**Data model sketch**: ten new tables and one view. Each part holds the fields of its own.

| Table                    | Key                        | Belongs to                 | Part         |
| ------------------------ | -------------------------- | -------------------------- | ------------ |
| `topic_xp`               | roll, course, topic        | a student                  | XP           |
| `questions`              | id                         | a curriculum course        | Championship |
| `question_seen`          | question, roll             | a question                 | Championship |
| `question_reports`       | question, roll             | a question                 | Championship |
| `championships`          | id, one per series and day | a series                   | Championship |
| `championship_questions` | championship, position     | a championship, a question | Championship |
| `championship_entries`   | championship, roll         | a championship             | Championship |
| `league_weeks`           | roll, week                 | a student                  | Leagues      |
| `student_badges`         | roll, badge                | a student                  | Badges       |
| `semester_results`       | roll, level                | a student                  | Results      |
| `xp_daily` (view)        | roll, day, source, amount  | reads the tables above     | XP           |

`question_figures`, `question_fixes`, `question_tries` and `mock_tests` belong to the question beta. [0006](./0006-question-beta.md) lists their fields.

**API surface**: server actions in `lib/xp`, `lib/championship`, `lib/leagues` and `lib/badges`, all behind `getScheduleAccess()`. Each part lists its own.

**Where it shows**:

| Place    | Tabs                                                                                  |
| -------- | ------------------------------------------------------------------------------------- |
| Practice | Focus timer, Question bank, Championship, Leagues, Stats                              |
| Profile  | My profile gains the level and badges. Managers also get Questions                    |
| Bell     | Championship open, results ready, moved league, new badge. No message for a new level |
| Today    | One row under the classes of the day on a championship Friday. Nothing else           |
| People   | The side panel of a student shows their level                                         |

The list on Stats called "Series this week" moves to Leagues, so there is one ranking and not two.

**Change to `design.md`**: replace the line that begins "Do not add mascots, coins, points" with:

> Do not add mascots, coins, confetti or "boss" wording. XP, levels, leagues and badges live in Practice and Profile, never on Today or a course page. XP may also show where it is earned: inside an open lesson, and while a student adds semester results. The course pages themselves stay free of it. Show one of them at a time, as a plain sentence and at most one bar.

**Key invariants**:

- One total for each roll, and it only grows.
- A championship has one entry for each student and one paper for each series and day.
- The solutions of a course stay closed while an open championship covers it.
- Nothing settles twice.

**Security model**: XP and league places are visible inside the app to signed in, approved students. Badges, topic progress, marks and wrong answers stay private to the student. Every student can open the question bank. The answer comes after an attempt. Each part has the details.

**Configuration required**: none. No new service, key or scheduled job.

**Critical test scenarios**: listed in each part.

## Build plan

Each step ends with something a student or manager can use.

1. **Done.** Add `topic_xp` and the `xp_daily` view, give past learned topics their XP, and show the level on Profile. Change the rule in `design.md`. Satisfies **AC-1**, **AC-2**, **AC-3**, **AC-4**, **AC-18**
2. **Done.** Add `settleDue()` and `league_weeks`, then the Leagues page with the series and department tables. Move the ranking out of Stats. Satisfies **AC-13**, **AC-14**, **AC-15**, **AC-16**
3. **Done.** Add the question tables and the Questions page: add, import, check, retire, with formulas. Satisfies **AC-5**
4. **Done.** Draft the first 50 questions for each of the five theories of 2-2 in a private file, and import them. Nobody has to check them first. Satisfies **AC-5**, **AC-12**
   - **Added.** Show all eight semesters on Courses, take the results, work out the CGPA, and pay for a rise. Satisfies **AC-20**, **AC-21**
   - **Added.** Open the bank to every student as a beta: practice, mock tests, pictures, reports and fixes, with questions from the past papers of every semester. Satisfies **AC-22** to **AC-27**
5. **Done.** Add the championship: draw the paper, take the test, close, mark, show results, and feed the XP into the leagues. Satisfies **AC-6**, **AC-7**, **AC-8**, **AC-9**, **AC-10**, **AC-12**
6. **Done.** Add marking again after a correction. Pictures and reports came with the beta. Satisfies **AC-5**, **AC-11**
7. **Done.** Add the badges on Profile. Satisfies **AC-17**
8. **Done.** Add the notifications, then check every new page. The Friday row on Today, the guide and the hint came with the championship. Satisfies **AC-18**, **AC-19**

Steps 3 and 4 can start beside step 2, because writing good questions is the slowest part.

## Consequences

**Positive**:

- XP cannot drift from the truth, because it is counted from the real records.
- Focus time from before the launch counts, so nobody starts from nothing.
- The question bank can later power daily practice on any topic.

**Negative / tradeoffs**:

- Past papers ask students to derive, define and draw, which a computer cannot mark. Someone must turn each one into a question with one right answer, and some answers will be wrong until a student reports them. This makes reports (step 6) important soon after the first championship.
- A student who practised a question can win with it. That is the point of practising, and everyone can.
- For two hours on Friday, nobody can solve or fix questions of the courses the championship covers.
- Without a scheduled job, no phone alert can go out at 8 PM. Students see the championship in the app.
- Friends sitting together can still share answers.

**Neutral**:

- Practice grows from two tabs to five.
- KaTeX (a library that draws formulas) becomes a new dependency.

## Follow-up

- [x] Let Today's button name the topic to study. It opens its lesson, slide or place in the syllabus.
- [x] Decide how the championship stays fair when everyone can practise its questions: solutions stay closed while it is open (**AC-10**).
- [ ] More shared activities for the department league, such as a general quiz or series against series.
- [ ] Papers for Physics, Mathematics I and English of 1-1, and for the semesters after 2-2.
- [ ] Ask the students who typed the question analyses before using their work, and credit them.
- [ ] Phone alerts at opening time, if the hosting plan allows a scheduled job.

## Rationale

See [rationale.md](./rationale.md).
