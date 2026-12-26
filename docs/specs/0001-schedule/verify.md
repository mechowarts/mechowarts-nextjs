# Verify: Schedule · spec 0001 · updated 2026-12-15

_Steps derived from spec 0001 acceptance criteria. `/check verify` runs these; `/test` locks the durable ones._

## UI / manual

- [ ] Sign in with a verified student account. Open Dashboard, then Schedule from the sidebar. Expect Class Routine with the compact header, both tabs, and the Clerk profile and account controls in the sidebar. → AC-1
- [ ] Open Exam Schedule from the tabs, then return to `/dashboard/schedule`. Expect Exam Schedule remembered. Clear the cookie and open `/dashboard/schedule` again. Expect Class Routine. → AC-1
- [ ] As a student with a configured series, open Class Routine. Expect Saturday to Wednesday columns, P1 to P9 with break and lunch, course, teacher, room, and Class or Lab labels. Use Previous, Today, and Next, including a week with no classes. As an editor, right-click a weekly meeting to edit it, right-click an empty teaching period to add a class, and tap a meeting on mobile. Scroll and expect day and period headings to stay visible. Use a phone width and expect horizontal scrolling. → AC-2
- [ ] As a representative, remove a weekly class for one week and add a replacement on a school day. Expect the week to stop or start counting as a teaching week and the 13 or 14 week count to change. Add a Thursday or Friday change and expect it not to appear in the grid. → AC-2
- [ ] As a representative, create a draft semester. Expect the selected level’s courses, credits and syllabuses. In fourth year, choose one elective. Add a lab course and expect no class test controls. → AC-3
- [ ] Publish only the routine. As a student, expect the routine grid and Setup not complete notices for class tests and finals. Save a later routine change and reload. Expect the change without a second publication. → AC-3
- [ ] On a phone, check the single-row calendar header, open Add entry, try all three templates and tap an event to open its dialog. Check the exam editors from Exam Schedule. Open Semester setup from Exam Schedule and check the same series and semester are selected on the admin page. → AC-3
- [ ] Confirm a class test that overlaps a lecture on a date. Expect the test in the grid in place of that lecture and the same lecture still present in later weeks. → AC-4
- [ ] Confirm a final and a class test. Expect both in date and time order with countdowns. Move a final past its end time and expect it in the folded past section. → AC-4
- [ ] Leave a class test planned. Expect it after confirmed assessments in a teaching week group with no countdown. Cancel a test with a reason. Expect it crossed out with its reason and topics, no count in the average, any saved private result still present, and an entry in the bell. Restore it. Expect it back at its time, and a new unread entry. Expect no Remove from slot on a test with a saved mark. → AC-4, AC-5
- [ ] Enter three scores. Expect a provisional best three average. Enter every remaining active test score or absence. Expect the final average. Cancel tests so fewer than three active tests remain, complete them, and expect the average of all remaining results with the number counted. → AC-5
- [ ] Try a score of 20.01, a score with three decimals, a negative score, and a blank score. Expect useful validation and no save. Mark a test Absent and expect it to count as zero. → AC-5
- [ ] Select an archived semester. Expect routine, exams, and your own marks, with all edit controls absent or read only. Expect the active semester on first open. → AC-6
- [ ] As the administrator, add series 26, assign two verified student emails, and remove one. Expect the 26 Series label, immediate access, and no automatic representative assignment for the administrator. → AC-7
- [ ] Sign in as a student in series 26. Expect only series 26. Sign in as a representative assigned to 24 and 23. Expect 24, 23, and the representative's own series in the picker. → AC-7
- [ ] As an unassigned representative, open a direct link to another series and try a routine save. Expect denial. As the administrator, open Marks. Expect a notice and no student results. As another student, try to save a result for a test you do not own. Expect denial. → AC-8
- [ ] Save two classes that overlap on the same day and period. Expect rejection. Save two assessments that overlap. Expect rejection. Open two editors, save the older version, and expect a reload message instead of an overwrite. → AC-8
- [ ] Open Schedule with the database URL removed in a local test. Expect the schedule error state with a try again control, not a private data dump. → AC-8

## Value sources

- [ ] Series resolution: sign in as the administrator and as a student whose email starts with 23. Expect the administrator to see all series and the student to see 23 only. → AC-7
- [ ] Administrator resolution: change `SCHEDULE_ADMIN_EMAIL` to another verified student in a local test. Expect the new email to see Administration and the old email not to. → AC-7
- [ ] Series picker: compare a plain student, a representative assigned to another series, and the administrator. Expect own series, own plus assigned, and all series. → AC-7
- [ ] Semester state: check a draft, an active semester, an archived semester, and one unpublished section. Expect Draft, Active, Archived, and Setup not complete. → AC-3, AC-6
- [ ] Routine render: add a course, a teacher, a room, and a two period meeting. Expect all four values in the grid. → AC-2
- [ ] Period labels: compare the grid headings with `PERIOD_SLOTS`. Expect P1 to P9, break, and lunch at the same times. → AC-2
- [ ] Teaching week: set the first teaching date to a Sunday, remove all classes in week 2, and expect week 1 to start on the Saturday before and week 2 not to count. → AC-2
- [ ] One date routine: confirm a test on a lecture date and check the same weekday in the next week. Expect replacement only on the test date. → AC-4
- [ ] Tentative tests: save planned week 4 and no date. Expect Teaching week 4 and no countdown. Save a date and expect a countdown. → AC-4
- [ ] Final status: set a final end time a few minutes ahead in Dhaka time. Expect upcoming, then past after the end time. → AC-4
- [ ] Private results: save a score on one account and sign in as another. Expect the second account not to see the first account's score. → AC-5, AC-8
- [ ] Average: compare a missing result, an Absent result, and a score of 0. Expect missing not counted, Absent as zero, and 0 as zero. → AC-5
- [ ] Profile controls: open the sidebar account button. Expect the Clerk profile photo and account actions. → AC-1
- [ ] Heading and tab: open each Schedule route directly. Expect the header title and selected tab to match. → AC-1
- [ ] Landing page: set `schedule_last_page` to `exam-schedule`, open `/dashboard/schedule`, then set an invalid value and repeat. Expect Exam Schedule, then Class Routine. → AC-1
- [ ] Semester defaults: create a semester and count the generated rows. Expect a copy of the selected curriculum with no placeholder teachers or tests. → AC-3
- [ ] First planned week: check a new planned test. Expect no forced week. Set week 4 and expect the saved value. → AC-3

## Commands

- [ ] `pnpm lint` → no errors. → AC-1 to AC-8
- [ ] `pnpm exec tsc --noEmit` → no errors. → AC-1 to AC-8
- [ ] `pnpm build` → production build succeeds. → AC-1 to AC-8
- [ ] `pnpm db:migrate` → no pending migration. → AC-2 to AC-8
- [ ] `select table_name from information_schema.tables where table_schema = 'public'` → ten schedule tables and seeded series 20 to 25. → AC-2 to AC-8

## Results · 2026-12-15

Run against `pnpm dev` on `http://localhost:3000`, signed in through a real Clerk session for `2408020@student.ruet.ac.bd`, with a temporary schedule fixture in series 24 that was removed afterwards. No browser was attached to the session, so pages were read through their rendered server output, which proves the data and the page states but not the visual styling, the sticky headings, or the phone layout.

Verified:

- [x] Signed in pages render the compact header, both page tabs, the sidebar, and the Clerk profile name and email; `/dashboard/schedule` opens Class Routine. → AC-1
- [x] Class Routine renders the Saturday to Wednesday columns, P1 to P9 with break and lunch times, course code, Class or Lab label, teacher, and room. → AC-2
- [x] Previous, Today, and Next change the week; the second week renders as no classes after three removals, and the teaching week count drops from 13 to 12. → AC-2
- [x] A confirmed class test on a lecture date replaces that lecture in the grid, and the same lecture still appears in later weeks. → AC-4
- [x] Exam Schedule lists a final and two class tests in date order with countdowns, keeps a past final and a past test in the folded past section, groups a planned test under Teaching week 4 with no countdown, and shows the cancelled test with its notice. → AC-4
- [x] Save three results and the page shows a provisional best three average of 11.25 from 3 of 4 recorded, with the cancelled test kept but not counted. → AC-5
- [x] An archived semester opens read only with the archived notice and no result entry, and the active semester is selected on first open. → AC-6
- [x] The administrator sees every series, the Administration link, and the administrator notice in Marks instead of student results. → AC-7, AC-8
- [x] Without the administrator setting the same account sees its own series only, loses the Administration link, and `/dashboard/admin` redirects to `/dashboard`. → AC-7, AC-8
- [x] Signed out requests for `/dashboard`, both Schedule routes, and `/dashboard/admin` all redirect to sign in with a return link. → AC-1, AC-8
- [x] `pnpm lint`, `pnpm exec tsc --noEmit`, and `pnpm build` pass. → AC-1 to AC-8

Not exercised in this run, still open for a browser pass:

- Representative editors opened from the pages: semester setup, routine entries, calendar changes, exam editors, and their full screen phone layout. → AC-3
- Side panel publication of routine, tests, and finals, and the Setup not complete state for students. → AC-3
- Overlap rejection, stale version reload message, validation messages, and the database error state through the pages. → AC-8
- Cookie memory of the last Schedule page, since that needs a browser. → AC-1
- Sticky day and period headings and horizontal scrolling on a phone. → AC-2

## Acceptance-criteria coverage

- AC-1 covered by the header, tab, cookie, profile, heading, and landing page steps.
- AC-2 covered by the grid, teaching week, period label, and routine render steps.
- AC-3 covered by the semester defaults, publication, editor, and shared setup steps.
- AC-4 covered by the replacement, countdown, past final, tentative test, and cancellation steps.
- AC-5 covered by the score, average, missing result, absence, and private result steps.
- AC-6 covered by the archived semester step and the state step.
- AC-7 covered by the administrator, series picker, series resolution, and representative assignment steps.
- AC-8 covered by the overlap, stale edit, denial, and database error steps.
