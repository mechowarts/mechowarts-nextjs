# XP and levels

## Summary

XP comes from four things: a higher CGPA, focused time, learned topics and the championship. Levels get harder one step at a time. This part covers **AC-1** to **AC-4**.

## What earns XP

| Source         | XP                                                                                              | Counts in a league |
| -------------- | ----------------------------------------------------------------------------------------------- | ------------------ |
| `focus`        | 1 for each finished minute, up to 120 a day                                                     | Yes                |
| `steady`       | 50, on the fourth focus day of a week                                                           | Yes                |
| `topic`        | 10, the first time a topic is learned                                                           | No                 |
| `lesson`       | 10 to watch it, 20 to build and 20 to write, once each. See [Lessons](../0006-lessons/index.md) | No                 |
| `championship` | Up to 1,500. See [Championship](./0002-championship.md)                                         | Yes                |
| `cgpa`         | 2,000 to 3,000 for a semester that raises the CGPA. See [Results](./0005-results.md)            | No                 |

An ordinary week is about 300 to 400 XP from focus. An ordinary championship is about 700, so it is worth roughly two weeks of focus.

## Levels

Going from level `n` to level `n + 1` takes `100 × n` XP. Level `L` therefore starts at `50 × L × (L − 1)`. Everyone starts at level 1, and there is no last level.

| Level | Total XP | Roughly when, for a regular student |
| ----- | -------- | ----------------------------------- |
| 2     | 100      | The first few days                  |
| 5     | 1,000    | The first week with a championship  |
| 10    | 4,500    | One month                           |
| 24    | 27,600   | One year                            |
| 48    | 112,800  | Graduation                          |

The right hand column assumes about 1,100 XP a week for 26 teaching weeks a year.

## Data

`topic_xp`: `roll`, `course_id`, `topic_key`, `earned_on` (date). The key is roll, course and topic together. It has no link that deletes it along with a course, so XP survives.

`xp_daily` is a view with `roll`, `day`, `source` and `amount`:

- `focus`: finished sessions grouped by roll and Dhaka day of `ends_at`, as `least(120, sum(minutes))`.
- `steady`: 50 on the fourth separate focus day of each week that has one.
- `topic`: 10 for each row of `topic_xp`, on `earned_on`.
- `lesson`: 10 or 20 for each row of `lesson_steps`, on `earned_on`.
- `championship`: `championship_entries.xp`, on the day of the championship, once it is settled. This source joins the view in build step 5.
- `cgpa`: `semester_results.xp`, on the day it was earned.

Always filter the view by `roll`, so the existing `focus_student` index is used.

The migration also fills `topic_xp` from every topic already marked `Learned` under a `student:` id, dated the day it runs.

## Actions

| Function                             | Input         | Output                                           | Who                  |
| ------------------------------------ | ------------- | ------------------------------------------------ | -------------------- |
| `loadXp(roll)`                       | roll          | total, level, XP into the level, XP needed, week | The student          |
| `loadLevels(rolls)`                  | list of rolls | level for each roll                              | Any approved student |
| `writeTopicStudy` (exists, extended) | as today      | also adds `topic_xp` rows when `Learned`         | The student          |

`writeTopicStudy` adds the rows in the same transaction and ignores ones that exist. Unticking a topic leaves them alone.

## Value sourcing

| Value                          | Source                                                            |
| ------------------------------ | ----------------------------------------------------------------- |
| Total XP                       | Sum of `xp_daily.amount` for the roll                             |
| Level                          | `floor((1 + sqrt(1 + total / 12.5)) / 2)`, checked by a unit test |
| XP to the next level           | `50 × L × (L + 1) − total`                                        |
| Where this week's XP came from | `xp_daily` from `weekStartFor(today)`, grouped by source          |
| The roll                       | `access.studentId` without the `student:` prefix                  |

## Screens

- **Profile**: "Level 12. 340 XP to level 13." with one plain bar. Below it, this week's sources as a short list.
- **Focus timer**: when a session ends, the line under the dial adds the XP it earned. When the daily limit is reached it says "You have earned all the focus XP for today", so nobody keeps the timer running for nothing.
- **People**: the side panel shows the level only, never the sources.

## Rules and tests

- 150 finished minutes in one day give 120 XP, verifies **AC-1**
- A session from 11:50 PM to 12:15 AM belongs to the day it ends, verifies **AC-1**
- A paused or cancelled session gives nothing, verifies **AC-1**
- Learning, unticking and learning a topic again gives 10 XP in total, verifies **AC-1**, **AC-3**
- Changing a class mark or an absence changes no XP, verifies **AC-2**
- Totals of 99, 100, 299 and 300 give levels 1, 2, 2 and 3, verifies **AC-4**
- One student cannot load another student's sources, verifies **AC-4**

## Why this way

- **Focus XP is counted, not stored.** The sessions are already kept forever, so a stored copy could only become wrong. If a rate ever changes, the view gives the new rate from a date, so old XP stays.
- **Topics have no daily limit.** My first idea was five a day. A limit would quietly lose XP for someone catching up honestly, and each topic pays only once anyway.
