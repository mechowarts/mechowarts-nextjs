# 0002. Assembly design system

**Date**: 2026-12-24
**Status**: Accepted
**Decision record**: [rationale.md](./rationale.md)

## Summary

Mechowarts gets a new design where each semester is a machine and each course is a part. The rules live in [design.md](../../../design.md) and the look is in [reference.png](./reference.png). Today and class test prep are built first, then the other pages move over one at a time.

## Requirements

**User stories**:

- As a student, I want to see the one thing to do next so that I can start without thinking.
- As a student, I want to see my semester take shape so that I stay motivated.
- As a student, I want fewer, clearer places so that I can find things quickly.

**Acceptance criteria**:

- **AC-1**: Colours, type sizes and corners come from the tokens in `design.md`, in light and dark modes.
- **AC-2**: The menu shows Today, Courses, Practice, Calendar and People, as a sidebar on desktop and a bottom tab bar on phones. No menu link opens a "Coming soon" page.
- **AC-3**: Today shows the next class test, how many of its topics are ready, how many to do today, and one filled button.
- **AC-4**: Today still helps when there is no upcoming test, a test has no topics yet, every topic is ready, or no semester is active.
- **AC-5**: Today shows the classes for today, the machine sheet with a count for each course, and the last seven focus days. It shows no scoreboard and no derby.
- **AC-6**: Class test prep lists the topics of one test. Marking a topic as learned updates the same private record the course page uses.
- **AC-7**: A semester without a drawing shows the parts list alone and nothing looks broken.
- **AC-8**: One student can never see another student's topics, marks or machine.
- **AC-9**: Old links keep working by redirecting to the new place.
- **AC-10**: Migrated pages have no text under 14px except tab labels, no raw `select`, and one shared dialog height.
- **AC-11**: Migrated pages work by keyboard, at 320px wide, and with reduced motion.

## Decision

**Chosen option**: The original direction A, Assembly, without the scoreboard or derby from direction C.

**Implementation skills**: `shadcn` (`shadcn-ui/ui`, `.agents/skills/shadcn/`) · `tailwind-v4-shadcn` (`secondsky/claude-skills`, `.agents/skills/tailwind-v4-shadcn/`) · `web-rules` (`pproenca/dot-skills`, `.agents/skills/web-rules/`)

## Feature design

**Data model sketch**: No new tables. Everything on Today and class test prep comes from data the app already stores.

**Value sourcing**:

| Value shown            | Source                                                                                                               |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Next class test        | The earliest confirmed, visible test in the active semester that has not ended, in Dhaka time                        |
| Topics in the test     | `class_tests.topic_keys`                                                                                             |
| Topics ready           | Those keys marked `Learned` in `private_topic_progress` for this student                                             |
| How many to do today   | Topics left divided by days left before the test day, rounded up, and at least 1. On the test day, all that are left |
| Next topic             | The first topic that is not ready, in syllabus order                                                                 |
| Course progress        | Learned topics over all syllabus topics, using `splitSyllabus`                                                       |
| Classes today          | The same agenda the current Home page uses                                                                           |
| Focus days             | Days in the last seven with at least one completed focus session                                                     |
| Focus goal             | Four days, fixed in code                                                                                             |
| Part names and drawing | A list in code, keyed by semester level and course code. A missing entry shows the course title and no drawing       |

"Asked in 5 of 7 papers" in the reference picture needs the question bank, which is not in the app. Leave that line out until it exists.

**Main button**: until practice questions exist, it reads "Study convolution" and opens the focus timer with the course selected.

**When there is no test to prepare for**:

| Situation              | Title                               | Button                |
| ---------------------- | ----------------------------------- | --------------------- |
| Test has no topics yet | Next: EEE 2297 class test on Monday | Open the course       |
| Every topic is ready   | You are ready for EEE 2297          | Review the topics     |
| No upcoming test       | Next: the next class, with its time | Start a focus session |
| No active semester     | Your semester has not started yet   | None                  |

**Security model**: Topic progress is read and written only for the signed in student, on the server, as it is today. The derby shows group percentages and never names a student.

**Critical test scenarios**:

- A test on Monday with 3 of 6 topics learned, seen on Saturday, says to do 2 today, verifies **AC-3**
- Each row of the table above shows its own title and button, verifies **AC-4**
- Marking a topic learned in prep shows it as learned on the course page, verifies **AC-6**
- A student cannot read or change another student's topics, verifies **AC-8**
- An old Theories link with a course opens that course, verifies **AC-9**

## Standard definition

**Canonical pattern**:

```tsx
<PageHeader
  title="Next: EEE 2297 class test on Monday"
  detail="3 of 6 topics are ready. Do 2 today and you will finish on time."
/>
<ProgressTrack done={3} total={6} />
<Button>Study convolution</Button>
```

**Replaces**:

- Hand written heading, card and page width classes on each page
- Raw `select` elements and separate dialog heights
- Text below 14px

**Enforcement**: One lint rule fails on raw `select` and on custom text sizes such as `text-[11px]`. It covers each page from the moment it is migrated.

**Rollout**: One page at a time. Existing token names stay as aliases until the last page moves, so untouched pages keep working.

**Exceptions**: The landing page.

## Build plan

1. Add the tokens, Anek fonts and shared parts (page header, progress track, topic row, class row, machine sheet), satisfies **AC-1**, **AC-7**
2. Build Today with real data and all its empty states, satisfies **AC-3**, **AC-4**, **AC-5**, **AC-8**
3. Build class test prep, satisfies **AC-6**, **AC-8**
4. Replace the menu, add the tab bar and redirect old links, satisfies **AC-2**, **AC-9**
5. Move Courses, then Practice (timer, stats, derby), then Calendar, then People and Chat, then Administration, satisfies **AC-10**, **AC-11**
6. Turn on the lint rule for every page and remove the old aliases, satisfies **AC-1**, **AC-10**

## Consequences

**Positive**:

- One clear next step on every page, and one place that defines the look.
- New game features have rules to follow before they are built.

**Negative / tradeoffs**:

- Old and new pages will sit side by side during the move.
- Each semester needs its own drawing to show the full idea.

**Neutral**:

- Anek replaces Inter, so text widths change on every page.

## Follow-up

- [ ] Draw the machines for the other seven semesters.
- [x] Design practice questions in their own spec: [0003](../0003-xp-leagues-badges/index.md).
- [ ] Design the group derby in its own spec.

## Rationale

See [rationale.md](./rationale.md).
