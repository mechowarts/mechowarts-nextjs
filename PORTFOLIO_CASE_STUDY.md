# Mechowarts | A departmental dashboard for scheduling, approvals and student self-service

**Portfolio focus** — Custom business dashboards, internal tools and workflow automation

## 1. Project and users

Mechowarts brings the operating schedule of RUET’s Department of Mechatronics Engineering into a portal that students and coordinators use from different sides. A class representative can change one meeting in a recurring timetable. A student can check the revised day, find the course materials and track attendance privately. An administrator controls who can make those changes.

The most useful demonstration for a prospective client is **one exception to a recurring schedule**. Move a single class, show that the next week stays intact, then open the student view. This makes the business rule visible in a way a dashboard screenshot alone cannot.

The application calls an intake cohort a _series_ and a student identifier a _roll_. Teachers and staff appear as directory and assignment records. The reviewed routes do not establish separate employee accounts or a faculty portal.

Evidence includes `app/dashboard/page.tsx`, `app/dashboard/admin/page.tsx`, `lib/schedule/routine.ts` and `lib/schedule/access.ts`.

## 2. Business problems

| Coordination problem                                                     | Product response                                                                           | Who benefits              |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ | ------------------------- |
| A revised timetable can leave several conflicting copies in circulation. | Store a weekly pattern and dated changes, then calculate the applicable week.              | Coordinators and students |
| Someone has to decide which changes are ready to share.                  | Give routines, class tests and finals separate publication controls.                       | Representatives           |
| A central administrator can become the bottleneck for routine requests.  | Delegate scheduling and account review within named cohorts.                               | Department administrators |
| Students need common information alongside personal records.             | Keep shared course coverage separate from individual study progress, marks and attendance. | Students                  |
| A list of dates offers little guidance about what needs attention today. | Combine the day’s agenda, upcoming assessments, study time and course attendance.          | Students                  |

These are problems the design addresses. The repository contains no baseline study of the department’s previous workflow.

## 3. Feature inventory and delivery status

**Implemented** means the repository contains a connected application path for the described behavior. **Partial** identifies a concrete boundary or discrepancy. **Planned** means the application advertises a feature through a placeholder. This is a source review. Deployment, live service configuration, test results and adoption were not verified.

### Implemented

| Area                   | User-facing capability                                                                                                                                                 | Source evidence                                                                                                                                                                                           |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Entry and navigation   | Public landing page, sign-in options, pending approval screen, dashboard shell, sidebar, loading and error views                                                       | `app/page.tsx`, `components/roll-login.tsx`, `app/dashboard/layout.tsx`, `components/dashboard/pending-approval.tsx`, `app/dashboard/error.tsx`                                                           |
| Daily dashboard        | Today’s schedule, upcoming assessments, weekly study chart, attendance by course and distinct empty states for unpublished or missing data                             | `app/dashboard/page.tsx`, `lib/schedule/overview.ts`                                                                                                                                                      |
| Class routine          | Select cohort, semester and week, browse the calendar, inspect meetings and lab groups, apply vacations, teacher switches and individual schedule exceptions           | `app/dashboard/schedule/class-routine/page.tsx`, `components/schedule/routine-entry-dialog.tsx`, `lib/schedule/routine.ts`, `lib/schedule/groups.ts`                                                      |
| Assessments            | Class tests, test syllabus and slide selection, final exam timetable, lab finals, countdowns and individual result entry                                               | `app/dashboard/schedule/exam-schedule/page.tsx`, `components/schedule/class-test-editor-sheet.tsx`, `components/schedule/lab-finals-board.tsx`, `components/schedule/result-entry.tsx`                    |
| Personal tracking      | Single and bulk attendance entry, course summaries, recorded scores, absence handling and calculated class-test averages                                               | `components/schedule/bulk-attendance.tsx`, `lib/schedule/attendance-action.ts`, `lib/schedule/attendance.ts`, `lib/schedule/average.ts`                                                                   |
| Course workspace       | Theory and sessional course views, syllabus topics, books, lecture slides, resource previews, shared coverage, personal topic and slide progress, course study minutes | `app/dashboard/theories/page.tsx`, `app/dashboard/sessionals/page.tsx`, `components/schedule/course-resource-view.tsx`, `components/schedule/topic-tracker.tsx`, `components/schedule/slide-progress.tsx` |
| Directory and profiles | Search students by name or roll, browse by cohort, view teacher and staff contacts, edit personal details and select each field’s audience                             | `app/dashboard/family/students/page.tsx`, `app/dashboard/family/teachers/page.tsx`, `app/dashboard/family/staff/page.tsx`, `components/student-profile-form.tsx`, `lib/student-profile.ts`                |
| Messaging              | Direct conversations, cohort room, custom groups, inbox, older message retrieval and periodic refresh with duplicate removal                                           | `components/chat/chat.tsx`, `components/chat/new-group.tsx`, `lib/chat/actions.ts`, `lib/chat/queries.ts`, `lib/chat/model.ts`                                                                            |
| Focus tracking         | Start, pause, resume or cancel a persisted timer, associate study with courses, review daily and weekly totals, session counts and weekly cohort rankings              | `app/dashboard/pomodoro/timer.tsx`, `lib/focus/actions.ts`, `lib/focus/data.ts`, `app/dashboard/pomodoro/stats/page.tsx`                                                                                  |
| Browser notifications  | Subscribe, unsubscribe, send a test notification and open a destination from a notification click on supported devices                                                 | `components/notifications/notification-menu.tsx`, `lib/notifications/actions.ts`, `public/sw.js`                                                                                                          |
| Operations             | Manage users, representatives, semesters, courses, teaching assignments, publishing and directory records                                                              | Sections 4 and 5 trace the controls and server actions.                                                                                                                                                   |

### Partial or bounded capabilities

- **Offline use.** The manifest, service worker, static asset cache and fallback page provide a limited offline experience. No offline editing and reconciliation workflow was found. See `app/manifest.ts`, `public/sw.js` and `app/offline/page.tsx`.
- **Directory synchronization.** The student-facing teacher list imports JSON, while the administrative teacher editor reads PostgreSQL. A change in the editor should not be presented as an automatic update to every directory view. Compare `app/dashboard/family/teachers/page.tsx` with `app/dashboard/admin/teachers/page.tsx`.
- **Cross-login record continuity.** Sign-in copy says marks are separate. The server links eligible accounts by roll and copies prior personal records into a shared identity. Verify that transition with synthetic accounts before promising either behavior publicly. See `components/roll-login.tsx` and `lib/student-data.ts`.

### Planned or prototype only

The notes library, semester GPA estimator and lab report cover generator render coming-soon screens in `app/dashboard/notes/page.tsx`, `app/dashboard/grade-calculator/page.tsx` and `app/dashboard/report-cover/page.tsx`. Course resources and class-test averages already work independently of those screens. The separate design prototype under `components/dashboard/figma/` and sample records in `data/feed.ts` are excluded from delivered functionality.

## 4. Administration and management

The admin entry point routes authorized users into operational workspaces. The strongest portfolio shots are the review queue and semester editor. There is no evidence of an executive reporting console.

| Workspace               | Management capabilities                                                                                                                                                                                                          | Implementation                                                                                                                                             |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Users and roles         | Search by name or roll, filter by series and status, review pending and approved accounts, approve, reject or revoke within scope. Administrators can reset roll passwords, create cohorts and assign or remove representatives. | `app/dashboard/admin/roll-access/panel.tsx`, `app/dashboard/admin/roll-access/users.tsx`, `components/admin/admin-panel.tsx`, `lib/roll-actions.ts`        |
| Semester setup          | Create, update and activate semesters, maintain vacation periods, add, change or remove courses, assign teachers and configure weekly meetings and lab groups.                                                                   | `app/dashboard/admin/semesters/panel.tsx`, `components/schedule/semester-setup.tsx`, `components/schedule/weekly-template.tsx`, `lib/schedule/actions.ts`  |
| Teaching and curriculum | Authorized editors can inspect teacher records. Administrator controls support teacher maintenance and master curriculum updates. Administrators and representatives can add staff from the directory.                           | `components/admin/teacher-directory.tsx`, `components/admin/curriculum-editor.tsx`, `components/schedule/course-resource-view.tsx`, `lib/staff-actions.ts` |
| In-context editing      | Switch the administrator dashboard into edit mode, manage routine exceptions and assessments, maintain course resources and publish sections from their working views.                                                           | `lib/schedule/dashboard-access.ts`, `components/schedule/class-routine-actions.tsx`, `components/schedule/exam-actions.tsx`, `lib/schedule/actions.ts`     |

## 5. Automated workflows and scheduled work

1. **Access request → review → access decision.** A new roll account enters a pending state. A reviewer’s editable cohorts constrain the database operation. Approval records the reviewer. Rejection or revocation removes the applicable account and clears associated push subscriptions. Password resets invalidate roll sessions. See `lib/roll-actions.ts` and `lib/roll-session.ts`.
2. **Weekly plan → dated agenda.** The routine builder expands meetings for the selected period, skips removed or replaced occurrences and resolves teaching assignments. A replacement can retain the original attendance identifier, keeping a change of date from creating a second attendance record for the same meeting. See `lib/schedule/routine.ts` and `lib/schedule/routine.test.ts`.
3. **Draft → publication → notification.** A permitted editor publishes a section. The server checks the semester version, writes the publication timestamp and increments the version in a transaction. A newly published section triggers a cohort push request. Routine edits should not be advertised as generating an alert on every save. See `lib/schedule/actions.ts` and `lib/notifications/events.ts`.
4. **Personal entries → summaries.** Past sessions count as attended unless marked absent. For three or more active tests, the average uses the best three recorded results, with absences worth zero. It stays provisional while records are missing. With fewer than three tests, all must be recorded. These are personal estimates, unsuitable as independently verified attendance or official transcripts. See `lib/schedule/attendance.ts` and `lib/schedule/average.ts`.
5. **Message → targeted delivery.** The server saves a message and selects the recipient, cohort or group audience. Push delivery excludes the sender and removes stale subscriptions. The chat client also polls every seven seconds and merges messages by ID. See `lib/chat/actions.ts`, `lib/notifications/deliver.ts`, `components/chat/chat.tsx` and `lib/chat/model.ts`.

**Timing matters.** Notification work uses Next.js `after()`. Browser intervals refresh chat and update the timer. The import scripts are operator-run, and expired session cleanup occurs during login. No recurring server job, durable background queue or scheduled reminder service was identified in `vercel.json`, `package.json`, `lib/roll-actions.ts` or the application routes.

## 6. External services, imports and devices

| Integration           | What the code does                                                                                                                                                                                                                           | Boundary                                                                                    |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Clerk and Google      | Starts Google OAuth, handles the callback and checks the verified primary email. See `components/roll-login.tsx`, `app/(auth)/sso-callback/page.tsx` and `lib/student-session.ts`.                                                           | Requires configured identity services.                                                      |
| Neon PostgreSQL       | Uses a pooled serverless driver with WebSocket transport and Drizzle. See `db/index.ts`.                                                                                                                                                     | The database connection does not establish a live chat socket.                              |
| Google Drive and Docs | Parses supported file, document, spreadsheet and presentation links, builds canonical and preview URLs and rejects folder links. See `lib/schedule/drive.ts`.                                                                                | File permissions remain with Google. No upload or Drive synchronization API was identified. |
| Department data       | Teacher and staff scripts fetch source pages. The academic importer reads local JSON and rolls back its preview unless explicitly applied. See `scripts/import-teachers.mjs`, `scripts/import-staff.mjs` and `scripts/import-academics.mjs`. | Batch imports require an operator.                                                          |
| Web Push              | Uses browser subscriptions, VAPID credentials and a service worker. See `lib/pwa/client.ts`, `lib/notifications/web-push.ts` and `public/sw.js`.                                                                                             | Delivery depends on configuration, permission and browser support.                          |

**Hardware.** No device ingestion, biometric attendance terminal, RFID reader, sensor or industrial controller integration was found. Attendance is entered through the application.

## 7. Architecture, database and API surface

The project uses TypeScript, Next.js 16 App Router, React 19, Tailwind CSS 4, shadcn/ui primitives and Lucide icons. Server components assemble authenticated views. Client components handle forms, dialogs, polling and timers. The project uses pnpm, Drizzle Kit migrations and Vitest. See `package.json`, `app/layout.tsx`, `styles/theme.css`, `components/ui/`, `drizzle.config.ts` and `vitest.config.mts`.

**Request path.** A dashboard route resolves the session and cohort scope, loads a page model from server queries and renders interactive controls. A control invokes a Server Action. The server checks permissions and input before persisting changes. The schedule path is visible in `lib/schedule/page-data.ts`, `lib/schedule/queries.ts`, `components/schedule/use-schedule-action.ts` and `lib/schedule/actions.ts`.

**API inventory.** No custom App Router HTTP route handlers or separate public REST or GraphQL interface were found. The sign-in and SSO callback URLs are pages. The internal callable interface consists primarily of Server Actions.

| Action family          | Representative operations                                                                                                       | Location                                                                        |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Identity and directory | `rollLogin`, `reviewRoll`, `saveStudentProfile`, `addStaff`                                                                     | `lib/roll-actions.ts`, `lib/student-profile-actions.ts`, `lib/staff-actions.ts` |
| Operations             | `activateSemesterAction`, `addCalendarChangeAction`, `publishSectionAction`, `savePrivateResultAction`, `recordAttendanceBatch` | `lib/schedule/actions.ts`, `lib/schedule/attendance-action.ts`                  |
| Messaging and focus    | `refreshChat`, `olderMessages`, `sendMessage`, `createGroup`, `changeTimer`                                                     | `lib/chat/actions.ts`, `lib/focus/actions.ts`                                   |
| Browser delivery       | `savePushSubscription`, `removePushSubscription`, `sendTestNotification`                                                        | `lib/notifications/actions.ts`                                                  |

**Relational design.** The schema in `db/schema.ts` and migrations in `drizzle/` organize records around these relationships.

- Series have representatives and semesters. A partial unique index limits each series to one active semester.
- Curriculum and teacher records support semester courses, teacher assignments, weekly meetings and calendar changes.
- Courses have tests, finals, books, slides and shared topic coverage. Separate records store personal results, attendance and topic or slide progress.
- Roll accounts, sessions, login attempts, identity links and profile fields support onboarding and privacy.
- Groups, memberships, messages, focus sessions and push subscriptions support collaboration and activity reporting.

## 8. Security and access control

- **Server-side gates.** Clerk middleware runs in `proxy.ts`. The session helper checks verification and the departmental student email pattern. It falls back to a roll session when Clerk is unauthenticated. Pending approval is handled separately by the dashboard and schedule access checks. See `lib/student-session.ts`, `app/dashboard/layout.tsx` and `lib/schedule/access.ts`.
- **Least privilege.** Students normally see their configured cohort. Clerk representatives gain assigned cohorts. Configured administrators can manage all configured cohorts. Roll-only accounts receive neither elevated role. Server actions enforce permissions independently of the dashboard edit toggle. See `lib/schedule/access.ts`, `lib/schedule/dashboard-access.ts` and `lib/schedule/actions.ts`.
- **Credential protection.** Roll passwords use salted scrypt and timing-safe comparison. The code limits login attempts, stores session token digests and sets HTTP-only, SameSite Lax cookies with the secure flag in production. See `lib/roll-credentials.ts`, `lib/roll-actions.ts` and `lib/roll-session.ts`.
- **Privacy boundaries.** Profile fields can be limited to the owner, cohort, cohort and juniors, or all verified students. Personal data linking preserves account-based authority for roles. Chat queries scope conversations to the viewer. See `lib/student-profile.ts`, `lib/student-data.ts` and `lib/chat/queries.ts`.

These controls describe application logic. A security audit, compliance certification and production configuration review are outside this assessment.

## 9. Potential operational value

| Expected benefit            | Mechanism                                                          | How a client could evaluate it                                |
| --------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------- |
| Less duplicate coordination | Publish from the same schedule used to produce student views.      | Compare manual reposts and clarification requests per change. |
| Shorter approval queues     | Route requests to authorized cohort representatives.               | Track request-to-decision time and pending volume by cohort.  |
| Fewer timetable corrections | Apply one-off exceptions while preserving the recurring plan.      | Count unintended changes to subsequent weeks.                 |
| Easier self-service         | Place course materials, deadlines and personal summaries together. | Observe time to locate the next assessment and its materials. |

These are proposed evaluation measures. No savings, performance gains, usage figures or financial outcomes have been measured here.

## 10. Engineering details worth showcasing

1. **Concurrent publishing.** Show how a stale semester version is rejected and how the database enforces a single active semester. The same pattern applies to shift plans and release approvals. See `lib/schedule/actions.ts` and `db/schema.ts`.
2. **Identity reconciliation.** A transaction takes a PostgreSQL advisory lock per student, records newly linked accounts and resolves older results by recency while retaining source rows. This is a useful example of migrating personal records across login methods. See `lib/student-data.ts`.
3. **Business rules with edge cases.** Show the difference between a missing mark and a recorded absence, then show the provisional average becoming final. Relevant test sources include `lib/schedule/average.test.ts`, `lib/schedule/routine.test.ts`, `lib/schedule/access.test.ts`, `lib/chat/chat.test.ts` and `lib/student-profile.test.ts`.

## 11. Screenshot and demo plan

Use an isolated demo dataset with fictional accounts, course names, marks and messages. Replace profile photos and contact details, hide browser autofill and disable unrelated notifications. Keep credentials, session identifiers and real student records out of every frame.

| Priority | Screenshot                                                            | What the viewer should understand                  |
| -------- | --------------------------------------------------------------------- | -------------------------------------------------- |
| 1        | Dashboard with a populated day, upcoming assessment and study chart   | What a student needs to do next                    |
| 2        | Two adjacent weeks with one changed meeting highlighted               | How an exception preserves the recurring schedule  |
| 3        | Users and roles filtered to pending requests                          | How a supervisor delegates approvals               |
| 4        | Semester setup beside the published student routine                   | How administrative input becomes a usable schedule |
| 5        | Course resources with coverage and personal progress                  | How shared and private data coexist                |
| 6        | Mobile notification and destination screen, if delivery is configured | How an alert leads back to the relevant work       |

**Suggested 90-second walkthrough**

- **0–15 seconds** — Open a student dashboard and identify a class that needs to move.
- **15–35 seconds** — Switch to a representative’s demo session. Change that occurrence and compare the next week.
- **35–50 seconds** — Publish a previously unpublished section. Show the student view after refresh. Include an actual push only if received.
- **50–65 seconds** — Open a course, inspect its slides and mark a topic learned. Show the private progress indicator.
- **65–80 seconds** — Filter the access queue, approve a fictional request and show the newly eligible account entering the dashboard.
- **80–90 seconds** — Return to the dashboard and summarize which actions the coordinator controls and which records belong to the student.

## 12. Freelancing services demonstrated

| Service to offer                     | Evidence to show a prospective client                                                            |
| ------------------------------------ | ------------------------------------------------------------------------------------------------ |
| Custom operational dashboards        | A daily work queue, upcoming commitments, aggregate charts and useful empty states               |
| Internal administration tools        | Searchable review queues, scoped permissions, master records and in-context editors              |
| Scheduling and workflow automation   | Recurring plans, one-off exceptions, staged publication and audience-specific notifications      |
| Membership and self-service portals  | OAuth, approval-based access, privacy preferences and personal records                           |
| PostgreSQL application development   | Relational modeling, migrations, transactional updates, identity linking and previewable imports |
| Collaboration and productivity tools | Group messaging, browser push, persisted timers and activity summaries                           |

**Portfolio pitch** — Mechowarts lets coordinators manage recurring schedules and access requests while students get a personalized view of the day. The project demonstrates how to turn rules about ownership, timing and visibility into a working internal tool. Those same design patterns can support staff rostering, training portals and member onboarding.
