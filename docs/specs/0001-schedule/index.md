# 0001. Schedule for the student portal

**Date**: 2026-12-15  
**Status**: Accepted  
**Decision record**: [rationale.md](./rationale.md)

## Summary

Schedule will give students a class routine and an exam schedule, with private class test results saved to their accounts. Class representatives will manage their assigned series, and one administrator will manage series and representative access. The feature will use the existing dashboard, Clerk, Neon Postgres, and Drizzle ORM (a TypeScript database mapper).

## Requirements

**User stories**:

- As a student, I want to see my series routine and exam dates so that I can plan classes and assessments.
- As a student, I want to save private test results so that I can review my own scores across devices.
- As a class representative, I want to set up and publish my series schedule so that students can see current information.
- As the administrator, I want to add series and assign representatives so that each series has people responsible for its schedule.

**Acceptance criteria**:

- **AC-1**: Schedule has separate Class Routine and Exam Schedule routes. Both destinations appear in the sidebar. Direct links open the requested page. The main Schedule route remembers the last viewed page in a browser cookie and opens Class Routine when no preference exists. The short dashboard header keeps the page title and notifications, plus the mobile menu control on phones. The Clerk profile photo and account controls appear in the sidebar. Both pages use the active dashboard style and shadcn components, with no decorative images.
- **AC-2**: A student sees the routine for their own series. The page shows a weekly grid from Saturday through Wednesday, with P1 through P9, break, lunch, rooms, courses, teachers, and class or lab labels. Previous week, Today, and next week controls include empty weeks. Day labels and period headings remain visible while the grid scrolls. On phones the same grid scrolls horizontally. A week counts as a teaching week when the routine, after date and week changes, has at least one class or lab from Saturday through Wednesday. Thursday and Friday are not teaching days. A week with no class or lab after a full week change does not count toward the semester target of 13 or 14 teaching weeks.
- **AC-3**: An authorized representative can set up a semester, courses, teachers, routine entries, date or week changes, class tests, and finals. A draft copies the curriculum for its level, including one chosen elective in each fourth-year semester. Assign teachers from the shared directory and add tests as needed. Labs are separate courses and have no class tests. The representative can edit directly from both pages and publish the routine, class tests, and finals separately. Students see a Setup not complete state for each unpublished section. Once a section has first been published, saved changes are available on the next page load or refresh. Calendar entries open in individual dialogs. Add entry offers class, lab and class test templates. Exam Schedule uses side panels. Semester setup lives at /dashboard/admin?tab=semesters. Only administrators and representatives assigned to that series can edit a semester. Administrators edit the shared curriculum at /dashboard/courses. Semester copies preserve local syllabus edits. The curriculum shows one semester at a time. Current semester editors can assign whole chapters or individual topics to course teachers and record teaching progress. Adjacent semesters are read only.
- **AC-4**: Exam Schedule shows confirmed upcoming finals and class tests together in date and time order with countdowns. A final moves to the folded past section after its end time in Dhaka time. Class tests without exact dates appear after the confirmed assessments as tentative tests by teaching week, with no countdown. Marks appear grouped by course. A representative can cancel a class test, with a short reason if they like. It stays in the class tests and the calendar, crossed out, with its reason and topics, can be restored, and is excluded from averages, while its existing private results remain stored. Removing a test is for a mistake, takes its topics with it, and is not offered once a student has saved a mark. The bell tells every student of a series what changed: a class moved, cancelled, added, changed or taken back, a class test set, moved, cancelled, restored or removed, a vacation, and the date of a semester exam, a lab final and the lab viva. A later change of the same thing replaces the earlier entry and is unread again. A class test may replace any routine lecture for that date and appears in its place. The repeating routine remains unchanged for later weeks.
- **AC-5**: Each student can save and see only their own result for each class test. A result is either a score from 0 to 20 with up to two decimal places, or Absent, which counts as zero. A missing result remains unknown and is not treated as zero. Once three results exist, the page shows a provisional best three average. The average becomes final after every active test has a score or an absence. If cancellations leave fewer than three active tests, the page averages all remaining results after they are complete and shows how many results counted. Only the displayed average is rounded to two decimal places.
- **AC-6**: Students can select archived semesters and see their routine, exams, and own private marks. The pages open on the active semester by default. Archived semesters, including their private marks, are read only.
- **AC-7**: The initial administrator is `2408020@student.ruet.ac.bd`, held in a server setting. The administrator can add series and assign several verified RUET student accounts to any series. Series codes are two digits and match the first two digits of student emails. The series label is generated from its code. The administrator is not initially assigned as a representative. A series picker shows students their own series, gives representative accounts their own series plus every series assigned to them, and gives the administrator every series. The administrator page has its own route and a sidebar link visible only to the administrator.
- **AC-8**: Students cannot read or change another student's private results. Representatives can change schedules only for assigned series. The administrator can manage all series and schedules, but cannot read or change private results. The server verifies access for every page read and Server Action. Schedule overlaps within a series are rejected, except that a class test replaces any lecture it overlaps for that date. Two assessments cannot overlap within a series. A stale representative edit is rejected with a message that loads the newer version and keeps what was typed, rather than silently overwriting a newer edit. A teacher or room that is needed twice at one time, also by another series, is a note in the form and not a refusal. Invalid data, unavailable database access, and denied access return useful feedback without exposing private data.

## Decision

**Chosen option**: Option 2: Use Neon Postgres with Drizzle in the Next.js app.

Use Drizzle with Neon Postgres, the Neon WebSocket driver, protected Server Component reads, and protected Server Actions. Use transactions for semester activation and schedule conflict checks. Run versioned migrations as a separate release step. Keep Clerk as the identity provider.

**Implementation skills**: `neon-drizzle` (`neondatabase/ai-rules`, `.agents/skills/neon-drizzle/`) · `drizzle-orm-patterns` (`giuseppe-trisciuoglio/developer-kit`, `.agents/skills/drizzle-orm-patterns/`) · `drizzle-orm` (`mindrally/skills`, `.agents/skills/drizzle-orm/`) · `clerk-nextjs-patterns` (`clerk/skills`, `.agents/skills/clerk-nextjs-patterns/`) · `web-rules` (`pproenca/dot-skills`, `.agents/skills/web-rules/`) · `shadcn` (`shadcn-ui/ui`, `.agents/skills/shadcn/`)

## Feature design

**Data model sketch**:

- **Series**: two digit `code` as the primary key. The display label is derived as `<code> Series`. Initially seed the existing series codes 20 through 25. The administrator can add more codes.
- **Semester**: UUID primary key, `series_code` foreign key, `level`, `academic_session`, `first_teaching_date`, `target_teaching_weeks`, lifecycle `state`, and nullable publication timestamps for routine, class tests, and finals. `target_teaching_weeks` is 13 or 14. `(series_code, level, academic_session)` is unique. State is `draft`, `active`, or `archived`. A partial unique index allows at most one active semester per series.
- **Series representative**: `series_code` and `clerk_user_id` form a unique pair. A series can have several representatives, and an account can be assigned to several series.
- **Course**: UUID primary key, `semester_id` foreign key, unique course code within the semester, title, and type `theory` or `lab`.
- **Teacher assignment**: UUID primary key, `course_id` foreign key, and a teacher name referencing the shared directory. A class test refers to one teacher assignment.
- **Weekly meeting**: UUID primary key, `course_id` and `teacher_assignment_id` foreign keys, weekday, first period, period count, and room. Weekdays are Saturday through Wednesday. Periods use the existing P1 through P9 constants. A meeting can span multiple periods. A second teacher stays visible alongside the first until a teaching week is set for the handover. Labs can be shared, unconfirmed, or assigned to rolls 01–30 or 31–60. The two confirmed groups can meet concurrently.
- **Calendar change**: UUID primary key and `semester_id` foreign key. It records a date or Saturday week, and an add or remove action. A removal links to a weekly meeting. An addition stores the replacement meeting details.
- **Class test**: UUID primary key, `course_id` and `teacher_assignment_id` foreign keys, unique slot number per teacher assignment, optional planned teaching week and weekday, period and duration by default, optional custom start and end times for exceptions, optional confirmed date, room and topics, and state `planned`, `confirmed`, or `cancelled`. Confirmed tests require a date and a complete time range. A common starting point is teaching week 4, but representatives choose the actual weeks.
- **Final exam**: UUID primary key, `course_id` foreign key, date, start and end times, and optional room and syllabus. A confirmed final requires a date and both times.
- **Bell news** (`bell_news`): what the bell tells about a change, written in the transaction that makes the change, because the changed rows do not keep what was there before. It has a `subject` (which class on which day, which test, which vacation, which exam), title, body, address, lab half or none, the last day it matters, and what was there before. It belongs to a semester, or to one student by `roll`. Only what students can see at that moment is news: an active semester and a published section. The bell shows the newest row of each subject. News about one day of a class always compares with its usual place in the timetable, never with the change before. A change that is taken back within one minute leaves nothing; later there is a note that the class is as usual again. Something that is removed and added again keeps one subject, so the later note replaces the earlier one.
- **Private result**: `clerk_user_id` and `class_test_id` form a unique pair. State is `score` or `absent`. A score is a decimal from 0 to 20 with at most two decimal places. An absence has no numeric score and contributes zero. A missing result has no row. Cancelled tests keep existing results, but those results do not count in averages.

A semester has many courses. A course has many teacher assignments, meetings, tests, and one final exam. Students have results for their own tests. Semester activation runs in one transaction. It archives the former active semester and makes the chosen draft active. An archived semester and its results cannot be changed until it is made active again.

**State transitions**:

- Semester: `draft` to `active` to `archived`. A representative or administrator can activate a draft at any time. The prior active semester becomes archived in the same transaction. The active semester can also be ended without a new one. An archived semester can be made active again: the one that was active becomes a draft again when its timetable was never published, else it is archived. Only a draft can be deleted, with everything in it. The level of a semester is fixed once it exists. An active semester may still have unpublished sections, which students see as Setup not complete.
- Class test: `planned` to `confirmed` or `cancelled`, and `cancelled` back to `confirmed` when it is restored. Timing and topic corrections update the same test. Cancellation keeps results and excludes them from averages.
- Section publication: unpublished to published. Publishing is separate for routine, tests, and finals. After first publication, later saves are visible on the next page load or refresh without a second publication step.

**API surface**:

| Action                                               | Method                | Key inputs                                                                                   | Key outputs                                                                         | Auth                                                    | Key errors                                                                          |
| ---------------------------------------------------- | --------------------- | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Schedule and exam page reads                         | Server Component read | `seriesCode?`, `semesterId?`, `weekStart?`                                                   | authorized series, selected semester, page state, routine, assessments, own results | verified Clerk account; series access checked on server | series not configured, no active semester, database unavailable                     |
| `createSeries` and representative assignment actions | Server Action         | two digit `code`, verified student email                                                     | series label, series code, assignment state                                         | administrator only                                      | duplicate code, invalid or unverified RUET email, Clerk lookup failure              |
| Semester create, update, and activation actions      | Server Action         | series code, level, academic session, first date, target weeks, expected version             | semester state and section publication states                                       | administrator or assigned representative                | invalid lifecycle, invalid week target, stale version, forbidden series             |
| Routine and calendar actions                         | Server Action         | semester, course, teacher, weekday, periods or date change, expected version                 | saved meeting or change and updated version                                         | administrator or assigned representative                | schedule conflict, stale version, invalid period or date                            |
| Class test and final actions                         | Server Action         | course, teacher when relevant, teaching week or date, period or time range, expected version | saved assessment state, countdown state, cancellation notice                        | administrator or assigned representative                | test or final conflict, invalid time range, stale version, removing a marked test   |
| `savePrivateResult`                                  | Server Action         | test ID, score or `absent`, expected version                                                 | saved private result, progress, provisional or final average, result count          | verified student account matching the result owner      | score out of range, cancelled or archived test, result not owned by current student |

Every Server Action checks Clerk identity and authorization itself. It does not trust a series code or Clerk user ID supplied by the browser. Schedule pages revalidate their server data after a successful mutation. Open pages update on the next load or refresh, not through a live subscription.

**Value sourcing**:

| Action or read                         | Value produced or displayed                                         | Source                                                                                                                                                                                            |
| -------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Resolve a student's series             | Two digit series code                                               | First two digits of the verified Clerk primary email, checked against the existing RUET student email format and `Series.code`                                                                    |
| Resolve the administrator              | Permission to manage all series                                     | Verified Clerk primary email compared on the server with `SCHEDULE_ADMIN_EMAIL`                                                                                                                   |
| Build the series picker                | Series options available to the current account                     | `Series` rows, `Series representative` rows, the verified student's own email prefix, and the administrator setting. Representatives also retain access to their own student series.              |
| Show semester state                    | Draft, active, archived, or Setup not complete                      | `Semester.state` and the three publication timestamps                                                                                                                                             |
| Render the routine                     | Course, teacher, room, weekday, and occupied periods                | `Weekly meeting`, `Course`, and `Teacher assignment` rows                                                                                                                                         |
| Render period labels and times         | P1 through P9, break, and lunch                                     | Existing `PERIOD_SLOTS` in `constants/index.ts`                                                                                                                                                   |
| Calculate teaching week                | Week number and date range                                          | Semester first teaching date, Saturday week start, weekly meetings, and calendar changes. Count weeks with at least one routine class or lab from Saturday through Wednesday after those changes. |
| Render a one date routine              | Test replaces overlapping lecture for that date                     | Confirmed `Class test` date and time or periods, compared with weekly meetings. The repeating meeting remains unchanged on later dates.                                                           |
| Show tentative tests                   | Planned week and weekday, period, teacher, course, and topics       | `Class test`, course, and teacher assignment rows. No countdown is shown until exact date and times exist.                                                                                        |
| Show final exam status                 | Upcoming order, countdown to the start, or folded past state        | Final exam date and times, current time, and the fixed `Asia/Dhaka` timezone. A final becomes past after its end time.                                                                            |
| Show private results                   | Score, absence, progress, average, and result count                 | Current Clerk user ID, that student's result rows, and non cancelled class tests for the course                                                                                                   |
| Calculate a class test average         | Best three average, provisional or final status, and number counted | Recorded result rows, active test rows, the rule in AC-5, and rounding to two decimal places only for display                                                                                     |
| Show profile controls                  | Profile photo and account actions                                   | Clerk user profile and the existing Clerk `UserButton`                                                                                                                                            |
| Show page heading and selected tab     | Current route title and selected page                               | The Schedule route and the selected subpage                                                                                                                                                       |
| Resolve the main Schedule landing page | Last viewed page or first visit destination                         | Browser cookie set when the student uses a sidebar link or page tab. If missing or invalid, use Class Routine.                                                                                    |
| Create semester setup defaults         | Required courses and the chosen elective for the level              | Copy curriculum rows into the semester as described in AC-3.                                                                                                                                      |
| Suggest a first planned test week      | Week 4 as a common starting point                                   | The user's stated practice. The representative's saved `planned_week` is the actual schedule value.                                                                                               |

**Key invariants**:

- A series has at most one active semester. Activation and archiving the prior semester happen in one database transaction.
- A student can read only the series derived from their verified email. A representative can read their own series as a student and can read or edit assigned series. The administrator can select any series.
- An archived semester, its schedule, and its private results are read only.
- An assignment pair is unique. A representative assignment is effective as soon as the database change commits.
- Course codes are unique within a semester. Test slot numbers are unique per teacher assignment.
- A class test can replace any overlapping routine lecture for that date. It must not overlap another class test or a final in the same series. Final exams cannot overlap each other in the same series.
- Schedule conflict checks and writes run in one transaction while holding a lock for the series, so two representatives cannot save conflicting events at the same time.
- Each schedule edit includes the version it was based on. A stale edit returns a conflict rather than overwriting newer values.
- A student can read or change only their own results. The administrator and representatives cannot read or change private results.
- A cancelled test does not count toward the average, but its results are retained.
- A test score is between 0 and 20, has no more than two decimal places, and is stored as a decimal rather than a floating point value.

**Security model**:

- **Student**: can read the schedule for their own series, select its archived semesters, and read or change only their own results for active, non cancelled tests.
- **Representative**: can read their own series as a student and can read and edit assigned series schedules, set up and activate semesters, publish sections, and manage assessments. They cannot manage representative assignments or access any student's results unless they are acting as that student on their own result.
- **Administrator**: the verified account from `SCHEDULE_ADMIN_EMAIL` can add series, assign several verified students to a series, choose any series, and manage all schedules. The administrator cannot read or change private results.
- **Every page read and Server Action** checks permissions on the server. Clerk's existing verified student email gate remains in force. Representative assignment resolves an entered email to an existing Clerk account and stores its Clerk user ID.
- The administrator's email setting and both database connection strings stay server side. They are never exposed to client components.

**Configuration required**:

- `DATABASE_URL`: Neon pooled connection string for runtime reads and writes.
- `DATABASE_MIGRATION_URL`: Neon direct connection string used only by the separate Drizzle migration release step.
- `SCHEDULE_ADMIN_EMAIL`: verified Clerk email allowed to manage all series. Initial value is `2408020@student.ruet.ac.bd`.
- Add `drizzle-orm`, `drizzle-kit`, `@neondatabase/serverless`, `ws`, and any required WebSocket types with pnpm. Document the three new environment variables in `.env.example`. Never commit `.env.local`.
- Use the Neon WebSocket Drizzle adapter on the Node runtime. Add a `pnpm db:migrate` command for the separate release step. Review generated SQL before applying it.

**Critical test scenarios**:

- Happy path: administrator adds a series, assigns verified representatives, and an assigned representative publishes a routine that the student sees in the weekly grid, verifies **AC-2**, **AC-3**, and **AC-7**.
- Failure case: two representatives save overlapping schedule entries, or one saves from a stale version. The database rejects the conflict and preserves the latest valid data, verifies **AC-8**.
- Assessment replacement: a confirmed class test replaces overlapping routine entries on its date only, while later weekly routine dates remain unchanged, verifies **AC-4** and **AC-8**.
- Marks path: a student enters three results, sees a provisional best three average, then sees the final average after every active test has a score or absence, verifies **AC-5**.
- Auth and privacy: another student, an unassigned representative, and the administrator cannot read or change a student's private results. An unassigned representative cannot edit the series, verifies **AC-7** and **AC-8**.
- Archive path: activating a new semester archives the previous one in the same transaction. Students can select the old semester and their own marks, but cannot change archived data, verifies **AC-5** and **AC-6**.

## Build plan

The project had no recorded build approach when this spec was designed. The scope now records Tracer Bullet, meaning a thin path runs through the database, server checks, and page before the remaining screens are filled out.

1. [x] Add Drizzle, the Neon WebSocket driver, migration configuration, and the pooled runtime and direct migration settings. Create one reviewed migration for the confirmed model and seed existing series codes 20 through 25. Add `pnpm db:migrate` and document environment variables, satisfies **AC-2**, **AC-3**, **AC-4**, **AC-5**, **AC-6**, **AC-7**, and **AC-8**.
2. [x] Add the protected Schedule routes and reads, a series picker scoped to the current account, the browser cookie for the selected page, and the compact dashboard shell with account controls in the sidebar, satisfies **AC-1**, **AC-2**, **AC-6**, **AC-7**, and **AC-8**.
3. [x] Build the administrator page as the first write path. Let the administrator add series and assign or remove several verified representatives. Check the Clerk account before saving, and apply access changes immediately, satisfies **AC-7** and **AC-8**.
4. [x] Build the Class Routine vertical path from a draft semester through its series picker, weekly grid, representative editor, calendar changes, publication, activation, and student view. Add transactional overlap checks and stale edit feedback, satisfies **AC-2**, **AC-3**, **AC-6**, and **AC-8**.
5. [x] Build Exam Schedule reads and representative assessment controls. Add tentative and confirmed tests, period based test times with custom exceptions, date specific lecture replacement, final countdowns, cancellation notices, and folded past exams, satisfies **AC-4** and **AC-8**.
6. [x] Add private result entry and calculation by course. Enforce student ownership, score validation, provisional and final states, and read only archived results, satisfies **AC-5**, **AC-6**, and **AC-8**.
7. [x] Complete responsive behavior, loading, error, empty, validation, and conflict states across student, representative, and administrator views. Check all acceptance criteria and ensure the old sample fixture data is not used as live schedule data, satisfies **AC-1** through **AC-8**.

Build checks passed: `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build`, and `pnpm test` are clean, the migration is applied, and the database constraint and schedule logic checks passed. Runtime acceptance checks ran against a signed in Clerk session with a temporary fixture in `docs/specs/0001-schedule/verify.md`.

## Consequences

**Positive**:

- Schedule edits and student results are shared and persistent across devices.
- Clerk remains the only identity provider, and each server action checks the current user's role and series access.
- One semester lifecycle and one shared schedule model serve students, representatives, and the administrator.
- A class test can replace a lecture for one date without changing the repeating routine.

**Negative / tradeoffs**:

- The feature adds a managed database, Drizzle migrations, pooled and direct connection settings, and a release step the team must operate.
- The database actions need the Node runtime and WebSocket support, so they cannot run on an Edge only deployment.
- The initial administrator identity lives in server configuration. Changing it needs a configuration change and deployment.
- A student with an already open page will not receive live updates. The saved change appears on the next load or refresh.
- When a class test replaces a lecture, students lose that lecture for that date. The page must make the replacement clear.

**Neutral**:

- The old Schedule fixtures remain sample data only. They are not imported as a current semester.
- Series codes 20 through 25 are seeded from the existing portal list. The administrator can add more two digit series codes.
- A test can use P1 through P9 periods by default, with custom start and end times for exceptions.

## Follow-up

- [x] Add `neon-drizzle` conventions to the root `AGENTS.md` Agent skills list. The skill is installed at `.agents/skills/neon-drizzle/`.
- [x] Add `drizzle-orm-patterns` conventions to the root `AGENTS.md` Agent skills list. The skill is installed at `.agents/skills/drizzle-orm-patterns/`.
- [x] Add `drizzle-orm` conventions to the root `AGENTS.md` Agent skills list. The skill is installed at `.agents/skills/drizzle-orm/`.
- [ ] Recheck Neon MCP options when web search is available. The search tool returned HTTP 402 and no Neon MCP resources were connected, so no MCP server was selected or configured.
- [x] Align the root `AGENTS.md` build approach with the scope default through `/sync`.
