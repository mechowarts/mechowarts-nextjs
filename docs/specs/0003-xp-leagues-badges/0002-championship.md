# Question bank and weekly championship

> **Waits.** The [question beta](./0006-question-beta.md) comes first. It opened the bank to every student, so the parts here about who has seen a question need a new answer before this is built.

## Summary

Every Friday from 8 PM to 10 PM, each active semester has one online test made from questions about its next exams. The computer marks it. This part covers **AC-5** to **AC-12**.

## Questions

Past papers mostly ask students to derive, define or draw. Each one becomes one or more questions with a single right answer:

- **Choice**: four options, one correct.
- **Number**: a value with a unit, and a tolerance (how far off still counts). The default is 2%.

Every question has an explanation, a course, a topic when one fits, and the years the original was asked.

**States**: draft (shown as New) → checked → retired. Editing a checked question returns it to draft. New and checked questions are both drawn, checked ones first. Retired ones never are.

**Import**: a manager pastes or uploads a JSON file. It shows what will be added and what is wrong with each bad row, then saves the good ones as new questions. Topics are written as text and matched to the syllabus of the course.

**Never put questions or answers in the repository.** Anyone who can read the code could read them.

## The paper

It is drawn when the first student presses Start, and is the same for the whole semester group. Each student gets the questions and options in a different order.

1. List the targets, nearest first: confirmed class tests a student can see, and published semester exams, from the next day up to 14 days ahead. A class test brings its topics. A test with no topics, or a semester exam, brings its whole course.
2. With no exam in that time, use the topics marked `Taught`. With none of those, use every theory course of the semester.
3. Take questions from the targets in turn until there are 20. Prefer ones this semester has not had. When those run out, reuse the oldest.
4. If a target runs out, use other questions from the same course, then from the other targets.
5. With fewer than 10 in total, there is no championship that week.

Until it opens, the page shows the topics it will cover, worked out by the same steps. Nobody can see the paper itself early, not even the administrator.

## Taking it

**States of an entry**: started → submitted, or started → time ran out → settled.

- One attempt, 25 minutes, or until 10 PM if that comes first. Someone starting after 9:35 PM is told how long they have before they start.
- The server decides the time. Each answer is saved when it is chosen. Saves are refused 5 seconds after the end.
- On a lost connection, the page keeps the answers and sends them again. A reload returns to the same place.
- A second tab or device continues the same attempt.
- After Submit the page says "Results at 10 PM" and shows no mark, so nobody can pass answers on.

## Marks and XP

Each question is worth one mark. Nothing is taken off for a wrong answer.

| Part            | XP                                                                                 |
| --------------- | ---------------------------------------------------------------------------------- |
| Taking part     | 200, for answering at least half of the questions                                  |
| Correct answers | 800 × correct ÷ questions, rounded. With 20 questions that is 40 each              |
| Places          | 500, 300 and 200 for first, second and third, when at least 5 ranked students play |

The most anyone can earn is 1,500. Students with equal marks share a place. Speed never matters.

## Fair play

- Writing, importing, checking or opening the answer of a question is recorded in `question_seen`.
- If a student has seen any question of the paper before it closes, their entry is outside the ranking. They get the 200 for taking part and their mark, but no XP for correct answers and no place. The Start page tells them before they begin.
- Checking is optional. The best people to do it are students of an older series. The content manager role already allows this, because it can be given for a series that is not your own.
- While a championship is open, the whole Questions page is closed. This hides which questions are in use.

## Correcting a mistake

After closing, each question has "Something is wrong here". A manager then has two choices: correct the answer, or give everyone the mark. Both mark every entry again and work out the places again. If the new XP is lower, the student keeps the old amount. A finished league week does not change.

## Data

| Table                    | Fields                                                                                                                                                                                                                                                                                        |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `questions`              | `id`, `course_code` (to `curriculum`), `topic_key` (optional), `kind`, `body`, `choices` (4, for choice), `answer_index`, `answer_value`, `tolerance_percent`, `unit` (optional), `explanation`, `asked_in` (years), `state`, `written_by`, `checked_by`, `checked_at`, timestamps, `version` |
| `question_seen`          | `question_id`, `roll`, `seen_at`. The first time is kept                                                                                                                                                                                                                                      |
| `question_reports`       | `question_id`, `roll`, `note` (up to 300 letters), `created_at`, `resolved_at` (optional)                                                                                                                                                                                                     |
| `championships`          | `id`, `semester_id`, `day`, `opens_at`, `closes_at`, `minutes`, `topics` (what it covered), `settled_at` (optional). One for each semester and day                                                                                                                                            |
| `championship_questions` | `championship_id`, `position`, `question_id`, `everyone_right` (default no)                                                                                                                                                                                                                   |
| `championship_entries`   | `championship_id`, `roll`, `started_at`, `ends_at`, `submitted_at` (optional), `answers` (by position), `ranked`, `marks`, `place`, `xp` (the last three are empty until settled)                                                                                                             |
| `question_images`        | `id`, `question_id`, `type`, `data` (up to 200 KB). Added in build step 6                                                                                                                                                                                                                     |

A database check makes sure a choice question has four options and an index, and a number question has a value.

## Actions

| Action                                 | Input                          | Output                              | Who                     | Main errors                    |
| -------------------------------------- | ------------------------------ | ----------------------------------- | ----------------------- | ------------------------------ |
| `saveQuestion`, `importQuestions`      | question, or a list            | saved drafts, or problems by row    | Manager of the course   | Championship open, invalid row |
| `setQuestionState`                     | id, state                      | the question                        | Manager of the course   | Changed by someone else        |
| `showAnswer`                           | id                             | answer and explanation              | Manager of the course   | Championship open              |
| `startChampionship`                    | none                           | questions without answers, end time | Student of the semester | Not open, too few questions    |
| `saveAnswer`                           | championship, position, answer | saved time                          | The entry's owner       | Time is up                     |
| `submitChampionship`                   | championship                   | submitted                           | The entry's owner       | Already submitted              |
| `loadResults`                          | championship                   | own mark, first ten, answers        | Student of the semester | Not closed yet                 |
| `reportQuestion`                       | question, note                 | saved                               | Student of the semester | Not closed yet                 |
| `correctAnswer`, `giveEveryoneTheMark` | question, new answer           | number of entries marked again      | Manager of the course   | Championship open              |

A manager of a course is the administrator, or a representative or content manager of a series that has that course in any semester.

## Value sourcing

| Value                            | Source                                                                         |
| -------------------------------- | ------------------------------------------------------------------------------ |
| The student's semester           | The active semester of `access.ownSeries`                                      |
| Whether this Friday is skipped   | `semesters.vacations`                                                          |
| Exams it is based on             | `visibleTests()` with state `confirmed`, and published `final_exams`           |
| Order of questions for a student | A shuffle seeded by championship id and roll, so a reload gives the same order |
| Time left                        | `ends_at` minus the server's clock sent with the page                          |
| Marks                            | `answers` compared with the question, and `everyone_right`                     |
| Outside the ranking              | A `question_seen` row for a question in the paper, from before `closes_at`     |
| Names in the first ten           | The same student directory the People page uses                                |
| Asked in 2019 and 2023           | `questions.asked_in`                                                           |

## Settling

`settleChampionship(id)` runs once `closes_at` has passed. It takes a lock for that championship, stops if `settled_at` is set, marks every entry, works out places and XP, then sets `settled_at`, all in one transaction. If it fails, nothing changes and the next visit tries again.

## Security

- The paper sent to a student is built from a type that has no answer or explanation field.
- Every action checks the student's own series and entry on the server.
- Formulas are drawn on the server by KaTeX with trust turned off. All other question text is plain text.

## Tests

- A confirmed test in 6 days with 4 topics gets a paper from those topics first, verifies **AC-6**
- No exams, no taught topics, and a Friday in a vacation each behave as described, verifies **AC-6**
- Two students pressing Start together get the same 20 questions, verifies **AC-6**
- An answer at 25:03 is saved and one at 25:10 is refused, verifies **AC-7**
- A student who never submits is marked on saved answers, verifies **AC-7**
- The start response contains no answer or explanation, verifies **AC-8**
- A student of another series cannot start, read or report, verifies **AC-8**
- Two visits at closing time settle once, verifies **AC-9**
- Someone who opened one answer gets 200 XP and no place, verifies **AC-10**
- Correcting a key raises some marks, lowers others, and no XP drops, verifies **AC-11**
- Nine usable questions means no championship and a clear message, verifies **AC-12**
