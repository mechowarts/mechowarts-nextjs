# Results and CGPA

## Summary

Courses shows all eight semesters. After a semester is over, a student adds their grades and the app works out the GPA and the CGPA. A higher CGPA earns the most XP. This part covers **AC-20** and **AC-21**.

## When results can be added

A semester is over when it comes before the active one of the student's series, when it is archived, or when it is the active one and its last semester exam has passed. A series that is not set up in the app has no active semester, so its students can fill in any of the eight.

## Working it out

- Grades and points are `RUET_GRADES` in `constants/index.ts`, from A+ (4.00) to F (0.00).
- GPA is credits times points, divided by credits. The courses and credits of a semester are those the representative set up for the series, and those of `curriculum` where nobody did (`degreeCourses` in `lib/results/grades.ts`). CGPA is the same sum over every semester added so far.
- An F counts its credits and gives no points until the student clears the course and changes the grade.
- Every compulsory course needs a grade. In 4-1 and 4-2, exactly one optional course does.

## What a rise earns

- 2,000 XP when the CGPA after a semester is higher than before it, plus 20 for each 0.01 of the rise, up to 1,000 more. So 3.40 to 3.47 earns 2,140.
- A CGPA of 4.00 cannot rise, so keeping it earns 2,000.
- The first semester has nothing to rise from, so it earns nothing. It is the starting point.
- A semester pays only when every earlier one is filled in.
- A lower CGPA never takes XP away.
- After a correction, that semester keeps the larger amount. A semester that has paid is never changed by an edit to another one, so changing grades back and forth earns nothing more.

It does not count in a league, because students enter it themselves and because a jump in the table would reveal private results. Other students can still see a level, which says nothing about where the XP came from.

## Data

`semester_results`: `roll`, `level`, `grades` (the letter of each course code), `xp`, `earned_on` (empty until something is earned). The key is roll and level.

## Actions

| Function              | Input         | Output                      | Who         | Main errors                      |
| --------------------- | ------------- | --------------------------- | ----------- | -------------------------------- |
| `loadDegree(access)`  | the student   | courses, finished semesters | The student |                                  |
| `savedResults(db, r)` | a roll        | their grades                | The student |                                  |
| `saveResult`          | level, grades | the XP earned               | The student | Not over yet, a grade is missing |

`saveResult` takes the roll from the session, never from the input. It holds a lock for that student, so two saves at once cannot pay twice.

## Tests

- GPA with different credits, an F and an optional course, verifies **AC-20**
- Finished semesters for an active, archived, planned and missing semester, verifies **AC-20**
- A rise, a drop, a kept 4.00, the first semester and a gap each pay as described, verifies **AC-21**
- Lowering a grade and raising it again earns nothing more, verifies **AC-21**

## Open question

The rule for an F is not confirmed with the RUET ordinance. If RUET leaves failed credits out of the CGPA, change `addUp` in `lib/results/grades.ts`.
