# Leagues

## Summary

Each series has three weekly leagues, and the whole department shares one for focus time. A league looks only at this week, so anyone can do well. This part covers **AC-13** to **AC-16**.

## Series leagues

- The leagues are Aluminium, Steel and Titanium. Everyone starts in Aluminium.
- The week runs from Saturday to Friday. The championship on Friday evening is the big finish.
- The score is this week's XP from `focus`, `steady`, `championship`, and mistakes found and fixed in the question bank. Topics and lessons are left out, because nobody checks them.
- Only students with XP this week are listed. A quiet student is never shown at the bottom with a zero.
- Students with equal XP share a place.

**When a week ends**, for each league in each series:

| Move | Who                                                                      |
| ---- | ------------------------------------------------------------------------ |
| Up   | The top fifth of the students who earned XP, rounded up. Not in Titanium |
| Down | The bottom fifth, rounded down. Not in Aluminium                         |
| Stay | Everyone else, and anyone with no XP that week                           |

A tie at the line moves everyone who is tied up, and nobody who is tied down. Moving up wins if both apply. With fewer than five active students, nobody moves down.

## Department league

It ranks every series together on this week's `focus` XP, since focus time means the same in every year. It has one table and nobody moves. It shows the first 20, then your own place. Each row shows the name and series.

A shared activity is one entry in a short list in code. Adding a general quiz later means adding its source there.

## Data

`league_weeks`: `roll`, `week` (its Saturday), `series_code`, `tier` (1 to 3), `xp`, `place`, `next_tier`. The key is roll and week.

The league of a student today is `next_tier` of their latest row, or Aluminium.

## Actions

| Function                     | Input       | Output                                                                     | Who                  |
| ---------------------------- | ----------- | -------------------------------------------------------------------------- | -------------------- |
| `loadLeague(roll)`           | roll        | tier, rows with place, name, level and XP, both lines, how last week ended | The student's series |
| `loadDepartmentLeague(roll)` | roll        | first 20 and your own place                                                | Any approved student |
| `settleLeagues(series, now)` | series code | nothing, it closes weeks                                                   | Server only          |

`settleLeagues` takes a lock for the series, then closes finished weeks in order, starting from the week of the launch (a date in code). Pages call `settleDue` from `lib/championship/settle.ts`, which marks championships first. A week whose championship is not marked yet stays open until it is. Existing rows are never changed.

## Value sourcing

| Value                    | Source                                                           |
| ------------------------ | ---------------------------------------------------------------- |
| This week's XP           | `xp_daily` for rolls of the series, from Saturday, three sources |
| Series of a student      | The first two digits of the roll                                 |
| Name                     | The student directory. The roll shows if it cannot be reached    |
| Level in each row        | `loadLevels`                                                     |
| Who would move right now | The rule above applied to the live table                         |
| Time left                | The end of Friday in Dhaka                                       |

## Screen

A switch at the top: your series, or the department. The title says one thing, such as "You are 4th in Steel this week". Your own row is highlighted. A thin labelled line shows where moving up and down begins. The table is a plain list with dividers.

With nobody listed yet, it says "Nobody has earned XP yet this week" and offers the focus timer.

Until a student has XP this week, it also says how the last one ended: "Last week you came 6th in Aluminium and stayed there."

## Tests

- 12 active students in Steel move 3 up and 2 down, verifies **AC-14**
- A tie on the line moves all tied students up, verifies **AC-14**
- A student who earned nothing for three weeks is still in Steel, verifies **AC-14**
- Four active students move 1 up and nobody down, verifies **AC-14**
- Learning ten topics changes the level but not the league, verifies **AC-15**
- Two visits on Saturday morning close the week once, verifies **AC-14**
- After three weeks with no visits, the weeks close in order, verifies **AC-14**
- A student cannot open the league of another series, verifies **AC-13**
- Championship XP does not appear in the department league, verifies **AC-16**

## Why this way

- **A fifth, not a fixed number.** Leagues will hold very different numbers of students. Five up and five down would empty a small one each week.
- **Focus only across series.** Each series has different questions and exams, so their championships cannot be compared fairly.
