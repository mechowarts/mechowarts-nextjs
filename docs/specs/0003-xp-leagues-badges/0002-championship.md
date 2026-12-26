# Question bank and weekly championship

## Summary

Every Friday from 8 PM to 10 PM, each series has one online test made from questions about its next exams. The computer marks it. This part covers **AC-5** to **AC-12**.

## Questions

Past papers mostly ask students to derive, define or draw. Each one becomes one or more questions with a single right answer:

- **Choice**: four options, one correct.
- **Number**: a value with a unit, and a tolerance (how far off still counts). The default is 2%.

Every question has an explanation, a course, a topic when one fits, and where the original was asked. The [question beta](./0006-question-beta.md) added written questions. A championship never uses those, because a computer can't mark them.

**States**: draft (shown as New) → checked → retired. Editing a checked question returns it to draft. New and checked questions are both drawn, checked ones first. Retired ones never are.

**Import**: a manager pastes or uploads a JSON file. It shows what will be added and what is wrong with each bad row, then saves the good ones as new questions. Topics are written as text and matched to the syllabus of the course.

**Never put questions or answers in the repository.** Anyone who can read the code could read them.

## The paper

It is drawn when the first student presses Start, and is the same for the whole series. Each student gets the questions and options in a different order.

1. List the targets, nearest first: confirmed class tests a student can see, and published semester exams, from the next day up to 14 days ahead. A class test brings its topics. A test with no topics, or a semester exam, brings its whole course. Labs have no questions, so they are left out.
2. With no exam in that time, use the topics marked `Taught`. With none of those, use every theory course of the semester.
3. Take questions from the targets in turn until there are 20. Prefer ones this series has not had, then checked ones. When all of them were used, reuse the oldest.
4. If the topics of a target run out, use other questions from the same course, then from the other targets.
5. With fewer than 10 in total, there is no championship that week.

There is none on a Friday inside a vacation, or before the first day of the semester. The page says why, and when the next one is.

Until it opens, the page shows the topics it will cover, worked out by the same steps, and each row opens the question bank with exactly those. Nobody can see the paper itself early, not even the administrator.

## Taking it

**States of an entry**: started → handed in, or started → time ran out → marked.

- One attempt, 25 minutes, or until 10 PM if that comes first. Someone starting after 9:35 PM is told how long they have before they start.
- The server decides the time. Each answer is saved when it is given. Saves are refused 5 seconds after the end.
- Without a connection, the page keeps the answers, says so quietly and sends them again by itself. Every other page of the dashboard sends them too, but only those of the student who is signed in, and never over a newer answer from another device. What comes after the end is dropped, and the results say how many answers that were. A reload returns to the same place. When handing in does not get through, it says so and waits for the student to try again.
- A second tab or device continues the same attempt. The page asks the server for everything that is saved when it opens, when the connection is back and when a phone wakes up, because Back can show an old copy of the page. Tabs of one browser share the answers that are still waiting.
- When an attempt ended somewhere else, the page says why, and how many answers from it do not count.
- Handing in asks first and says how many questions are empty. From then on it is done on Today too. After that the page says "Results at 10 PM" and shows no mark, so nobody can pass answers on.

## Marks and XP

Each question is worth one mark. Nothing is taken off for a wrong answer.

| Part            | XP                                                                                        |
| --------------- | ----------------------------------------------------------------------------------------- |
| Taking part     | 200, for answering at least half of the questions                                         |
| Correct answers | 800 × correct ÷ questions, rounded. With 20 questions that is 40 each                     |
| Places          | 500, 300 and 200 for first, second and third, when at least 5 students answered something |

The most anyone can earn is 1,500. Students with equal marks share a place. Speed never matters. With fewer than 5 players there are no places, and nobody gets a place without a right answer. A student who opened the paper and answered nothing did not play. They get no marks, not even one that is given to everyone.

## Fair play

Every student can practise the whole bank, so nobody is outside the ranking for having seen a question. Practising is how you win.

- While a championship is open, the solutions of every question of the courses it covers stay closed for everyone, in every series, until 10 PM. Closing only the ones in the paper would show which they are. Written questions close too, because the solution of one can hold the answer of a quick one. That covers trying a question, opening solutions, a finished mock test, the form to fix it, the answer for managers, and earlier Fridays that asked the same question.
- In that time nobody can edit, fix, retire or undo those questions, or answer a report about them. What others reported or changed is hidden too, because it can give the answer away.
- The page says why: "Tonight’s championship covers this course. Its solutions open again at 10 PM."
- While it is open, the championship page doesn't link to the questions it covers, because they are closed.
- The rule lives in `lib/championship/held.ts`. Whatever leads to an answer asks there first. New code that shows a solution must do the same.

Friends in one room can still share answers. Everyone gets another order, which makes that slower.

## After 10 PM

The results page says the mark, place and XP in one sentence. Then come the first ten by name, and every question with the student's answer, the right one, the solution and where it was asked. A question can be reported and saved there. Students who did not take part see the paper and the first ten too. Earlier Fridays are in a short list.

What a student answered counts as tried in the question bank, so wrong ones wait under "To try again".

## Correcting a mistake

Mistakes are reported and fixed in the question bank, as always. Whoever looks after the content of the series, and the administrator, get two buttons on the results page:

- **Mark everyone again**, when a question of the paper changed since it was marked.
- **Give everyone the mark**, on a question that can't be saved.

Marks and places are worked out again. If the new XP is lower, the student keeps the old amount. A finished league week does not change.

## Data

| Table                    | Fields                                                                                                                                                                                                                                                                 |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `questions`              | `id`, `course_code` (to `curriculum`), `topic_key` (optional), `kind`, `body`, `choices` (4, for choice), `answer_index`, `answer_value`, `tolerance_percent`, `unit` (optional), `explanation`, `state`, `written_by`, `checked_by`, `checked_at`, `version` and more |
| `question_seen`          | `question_id`, `roll`, `seen_at`. A manager has to open the answer before marking a question as checked. It plays no part in the championship                                                                                                                          |
| `championships`          | `id`, `series_code`, `level`, `day`, `opens_at`, `closes_at`, `covers` (course code and topic texts, no topics means the whole course), `settled_at` (optional). One for each series and day                                                                           |
| `championship_questions` | `championship_id`, `position`, `question_id`, `version` (the one it was marked with), `everyone_right` (default no)                                                                                                                                                    |
| `championship_entries`   | `championship_id`, `roll`, `started_at`, `ends_at`, `submitted_at` (optional), `answers` (by question id, an option by its original index), `marks`, `place`, `xp` (the last three are empty until it is marked)                                                       |

A database check makes sure a choice question has four options and an index, and a number question has a value. The question beta holds the reports, fixes and pictures.

## Actions

| Function                               | Input                    | Output                            | Who                             | Main errors                                 |
| -------------------------------------- | ------------------------ | --------------------------------- | ------------------------------- | ------------------------------------------- |
| `startChampionship`                    | none                     | nothing, the page loads the paper | A student of the series         | Not open, vacation, too few questions       |
| `saveAnswers`                          | day, places with answers | the time, every saved answer      | The entry's owner               | Time is up, handed in                       |
| `submitChampionship`                   | the same                 | the same                          | The entry's owner               | The same                                    |
| `markAgain`                            | championship             | nothing                           | Whoever looks after the content | Not marked yet                              |
| `giveEveryoneTheMark`                  | championship, question   | nothing                           | Whoever looks after the content | Not marked yet                              |
| `loadChampionship(access)`             | the student              | what is happening this week       | The student                     |                                             |
| `loadResults(access, day, series)`     | a Friday                 | own mark, first ten, every answer | The series, and who runs it     | Nothing before it is marked                 |
| `championshipNews(access, since)`      | the student, a time      | whether one is open, and results  | The student, for the bell       |                                             |
| `settleDue(series)`                    | series code              | marks and closes what is over     | Server only                     |                                             |
| `heldQuestions(ids)`, `refuseHeld(id)` | questions                | those an open one could ask       | Server only                     | "Tonight’s championship covers this course" |

The browser only knows the place of a question on the student's own paper and the place of an option. The server turns both back. The ids never leave it before 10 PM, so nobody can look a question up.

## Value sourcing

| Value                            | Source                                                                            |
| -------------------------------- | --------------------------------------------------------------------------------- |
| The time                         | `clock()` in `lib/clock.ts`, so tests can move it                                 |
| The student's semester           | The active semester of `access.ownSeries`                                         |
| Whether this Friday is skipped   | `semesters.vacations` and `first_teaching_date`                                   |
| Exams it is based on             | `visibleTests()` with state `confirmed`, and published `final_exams`              |
| Order of questions for a student | A shuffle seeded by championship id and roll, so a reload gives the same order    |
| Order of options                 | The same with the question id. Options such as "Both A and B" stay where they are |
| Time left                        | `ends_at` minus the newest time the server said, which goes on by itself          |
| Marks                            | `answers` compared with the question, and `everyone_right`                        |
| Whether to mark again            | `championship_questions.version` is not the version of the question any more      |
| Names in the first ten           | The same student directory the People page uses                                   |
| Where it was asked               | `questions.papers`, or `questions.asked_in`                                       |

## Settling

`settleDue(series)` marks every championship of the series that is over, then closes its league weeks. The Championship page, Leagues, Profile and the bell call it first. Each championship is marked in one transaction that holds its row, stops if `settled_at` is set, marks every entry, works out places and XP, remembers the tried questions, then sets `settled_at`. If it fails, nothing changes and the next visit tries again.

XP counts on the Friday itself. The league week that ends that night waits until its championship is marked.

## Security

- The paper sent to a student is built from a query that reads no answer or explanation.
- Every action checks the student's own series and entry on the server.
- Formulas are drawn on the server by KaTeX with trust turned off. All other question text is plain text.

## Tests

- A confirmed test in 6 days with 4 topics gets a paper from those topics first, verifies **AC-6**
- No exams, no taught topics, and a Friday in a vacation each behave as described, verifies **AC-6**
- Two students pressing Start together get the same 20 questions, verifies **AC-6**
- An answer at 25:03 is saved and one at 25:10 is refused, verifies **AC-7**
- Answers given without a connection arrive later, also after a reload, verifies **AC-7**
- Leaving the paper and coming back with Back, the tab or a reload shows every answer and the real time, verifies **AC-7**
- A student who never hands in is marked on saved answers, verifies **AC-7**
- Nothing sent before closing contains an answer, a solution or the id of a question, verifies **AC-8**
- A student of another series cannot start, read or answer, verifies **AC-8**
- Two visits at closing time settle once, verifies **AC-9**
- Every way to the answer of a question is closed while its championship is open, and open again after it, verifies **AC-10**
- Correcting a key raises some marks, lowers others, and no XP drops, verifies **AC-11**
- Nine usable questions means no championship and a clear message, verifies **AC-12**
