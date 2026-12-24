# Rationale: Assembly design system

## Context

The dashboard grew one feature at a time, and each page made its own choices. An audit of the code on 2026-12-24 found:

- 15 menu links, three of them to unfinished pages.
- "Calendar" opening the class routine, and "Routine" opening the exam schedule page.
- 12px as the most used text size, with 26 places smaller than that.
- 46 headings in 25 styles, seven dialog heights, and a shared card component that nothing used.
- Raw `select` elements in 9 files and the shared one in 14.
- Topics, class tests and the timer on separate pages, with nothing saying what to do next.

Game features are planned. Adding them to this base would make it harder to use, so the design comes first. It must not feel childish.

The audit read the code. It did not include a look at the signed in app.

## Options considered

Seven directions were drawn with the same content, then four versions of A, then a mix of A and C.

- **A, Assembly (chosen).** The semester is a machine. It fits the subject and the landing page. It needs a drawing for each semester.
- **B, Instruments.** Gauges and level meters. Calm, but the least motivating.
- **C, Match day.** Class tests as fixtures. Lively, but adds pressure for students who are behind.
- **D, Route map.** Topics as stops on a line. It draws itself from data, but has less of a link to mechatronics.
- **E, Exam script, F, Day plan and G, Thermal** each needed data the app does not have yet.
- **A mixed with C.** Rejected after seeing it. The score, the rate, the days and the bar all said the same thing in different ways, and it became confusing.

## Rationale

The choice was A in its original form. The rejected mix gave the most useful rule in the system: one message per screen and one number per message.

The cost of A is the drawings. The parts list solves that, because it carries the same facts and works for every semester without artwork.

Moving one page at a time was chosen over one large change, because students are using the app during the semester.
