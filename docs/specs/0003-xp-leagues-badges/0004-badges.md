# Badges

## Summary

Twelve badges mark real milestones. They look like the engraved plates fixed to a machine. This part covers **AC-17**.

## The twelve

| Badge            | Earned when                                                       | Source                      |
| ---------------- | ----------------------------------------------------------------- | --------------------------- |
| First fit        | You learn your first topic                                        | `topic_xp`                  |
| Part complete    | Every topic of one theory is learned                              | `topic_xp`, `splitSyllabus` |
| Full assembly    | Every topic of every theory in one semester is learned            | `topic_xp`, `splitSyllabus` |
| Ready early      | Every topic of a class test is learned before the day of the test | `topic_xp`, `class_tests`   |
| Ten hours        | 10 hours of focus in total                                        | `focus_sessions`            |
| Hundred hours    | 100 hours of focus in total                                       | `focus_sessions`            |
| Ten steady weeks | Ten weeks with four focus days. They need not be in a row         | `xp_daily`                  |
| Contender        | You answer at least half of a championship                        | `championship_entries`      |
| Full marks       | Every answer in a championship is correct                         | `championship_entries`      |
| Champion         | You come first in a championship with at least 5 ranked students  | `championship_entries`      |
| Titanium         | You reach the Titanium league                                     | `league_weeks`              |
| Inspector        | You check 25 questions                                            | `questions.checked_by`      |

Someone outside the ranking cannot earn Full marks or Champion.

None depends on a class mark or attendance, and none is for a streak that breaks. Focus hours count in full, without the daily limit on XP.

## Data

`student_badges`: `roll`, `badge` (a name from the list in code), `earned_at`. The key is roll and badge. Rows are never deleted.

## How they are given

`awardBadges(roll)` checks the badges a student does not have, and adds any they have now earned. It ignores ones that exist, so it can run at any time. It runs when Profile opens, after a topic is learned, and after a championship or league week settles.

`loadBadges(roll)` returns the list with dates. Only the student themselves can call it, because some badges say how far their private topics are.

## Screen

A grid on Profile. An earned badge is solid brass with its name and date. One still to earn is a dashed outline with its name and what to do. The heading counts them, such as "5 of 12 badges". The bell tells the student about a new badge once.

## Tests

- Each badge has one test just before its condition and one just after, verifies **AC-17**
- Unticking a topic after Part complete keeps the badge, verifies **AC-17**
- Learning the last topic on the day of the test does not give Ready early, verifies **AC-17**
- A test or course with no topics gives no badge, verifies **AC-17**
- Running the check twice at once adds one row, verifies **AC-17**
- One student cannot load another student's badges, verifies **AC-17**
