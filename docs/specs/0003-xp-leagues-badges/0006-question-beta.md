# The question bank for everyone (beta)

## Summary

Every student can practise the questions of past papers, take mock tests, report a mistake and fix what others reported. Finding and fixing mistakes earns XP. Nobody has to check the bank first: students do it together while they use it. This part covers **AC-22** to **AC-29**.

It comes before the championship. A championship needs answers that can be trusted, and this is how they get there.

## Questions

- **Choice** and **number** are marked by the computer.
- **Written** is new. The student works it out on paper, opens the solution, and says how it went.
- A question knows the papers it was in (`papers`: year, final or class test, and part, such as 6(b)), its marks, and its topic.
- Texts can hold formulas (`$x$`, or `$$x$$` on its own line), **bold** words, `code`, blocks of code, tables, and pictures as `{{name}}`.
- Pictures live in `question_figures`. A drawing is an SVG kept gzipped. A photo from a student is made into a new WebP first, so nothing hidden in the file is kept. The same picture is stored once. Only signed in students can load one.

## Practice

Questions are practised by topic, by past paper, or through the whole course, one at a time. While a [championship](./0002-championship.md) that covers the course is open, the solutions of its questions stay closed and nobody can change them. The most asked ones of a topic come first. The number is in the address, so a reload stays in place, and a list opens at its first new question. The answer and solution are sent only after an attempt, or when a student who is reading asks for them. `question_tries` keeps how the last attempt went, for that student alone.

## Reading, saving and searching

- **Read them all** puts a whole topic, paper or course on one page, 20 questions at a time. Solutions are closed at first. They open one by one or all at once, and opening them there is not an attempt.
- Both ways can show only quick or only written questions, each with its count.
- **Saved** keeps questions to come back to, and **To try again** collects the ones that went wrong. Both are on the page of their course, for that student alone.
- Such a list gets shorter while someone works on it. The address holds the time it was opened (`since`), and what left the list after that still shows, so its numbers stay the same.
- **Search** looks through every course of their semester, in the text of a question and the name of its topic. Every word has to be there. The course that was open comes first, and it shows 50 at most.

These follow Chorcha, which lets students read a paper before taking it, filter by kind, and bookmark questions.

## Mock tests

| Test       | Questions                                                       | Time                              |
| ---------- | --------------------------------------------------------------- | --------------------------------- |
| Quick      | 10, 20 or 30 choice and number questions, 1 mark each           | A minute and a half each          |
| Written    | 3, 5 or 8 written questions with their own marks (4 if unknown) | 2.5 minutes a mark, up to 3 hours |
| Past paper | Every question of one semester final                            | 2.5 minutes a mark, up to 3 hours |

New questions come first, then the ones that went wrong. A student has one running test at a time. The server decides the time. Each answer is saved when it is given, and is refused 5 seconds after the end. Without a connection the answers wait on the device until any page of the dashboard can send them, and coming back to a running test shows the newest ones, as in the championship. While a championship covers the course, a finished test says that its marks come at 10 PM. A test that ran out is marked when it is next opened. Students give their own marks for written answers, in halves. Nobody else sees a test, and it earns no XP, because students mark part of it themselves.

## Reports and fixes

1. A student reports a question, with a reason and a note.
2. Any other student opens the question and either corrects it, saying what changed, or answers why it is right.
3. A correction is live at once. The one who reported hears about it in the bell, and the question shows them the answer beside what they wrote.

- Two people have to look. Nobody can fix or close what only they reported.
- `question_fixes` keeps what the question was before. Whoever looks after the course can undo the last fix. The report opens again, and both lose the XP of that fix.
- A manager who edits a question answers its open reports in the same way.
- Where a question was asked is not part of a fix.
- **Reported** lists the open reports, first those of the course that is open and then those of the student's other courses.
- A question that was taken out of the bank still opens from a link. The page says so, and nobody can answer or report it.

| What                                      | XP  | Paid in a day at most |
| ----------------------------------------- | --- | --------------------- |
| A report that someone else fixed          | 15  | 5                     |
| A fix that answers somebody else's report | 30  | 5                     |
| A report where nothing was wrong          | 0   |                       |

Both count in the series league and the department league.

**Limits**: 10 open reports for each student, 20 fixes and 30 pictures a day, 3 MB for a picture, 8 pictures in a question.

## Data

| Table              | Fields                                                                                                                 |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| `questions`        | Adds `papers`, `marks`, `figures`, and the kind `written`                                                              |
| `question_figures` | `id`, `hash` (unique), `type`, `data`, `added_by`                                                                      |
| `question_reports` | `question_id`, `roll`, `reason`, `note`, `state` (open, fixed, kept), `fix_id`, `closed_by`, `closed_at`, `reply`      |
| `question_fixes`   | `question_id`, `roll`, `version`, `before`, `note`, `earns`, `undone_by`, `undone_at`                                  |
| `question_tries`   | `question_id`, `roll`, `right`, `tried_at`                                                                             |
| `question_saves`   | `question_id`, `roll`, `saved`, `changed_at`                                                                           |
| `mock_tests`       | `roll`, `course_code`, `title`, `items` (question, marks, answer, marks given), `started_at`, `ends_at`, `finished_at` |

`question_reports` here replaces the one planned in [0002](./0002-championship.md). `question_figures` replaces `question_images`.

## Critical test scenarios

- Two students fix the same report at once: one fix is saved and one is paid.
- A sixth report or fix in a day is saved and earns nothing.
- An undone fix brings the old text back and takes its XP away.
- The page of a question or of a running test holds no answer.
- Several answers saved at the same moment are all kept.
- Nobody can open or answer another student's test.
- Getting a question right in To try again doesn't move the next one into its place.

## Rationale

Checking 3,000 questions is too much for one person, and an administrator who does it alone becomes the reason nothing opens. Students notice wrong answers while they study anyway. A fix goes live at once because a wrong answer that waits for approval keeps misleading people. The second person, the kept copy and the undo make that safe enough. Reports pay less than fixes, because a fix takes the work of solving the question. The daily limits keep two friends from trading reports for a place in the league.
