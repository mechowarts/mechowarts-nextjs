# Mechowarts

## Academic data

Run `pnpm db:migrate` with the configured migration connection. Then use `node scripts/import-academics.mjs` to preview the RUET curriculum, teacher directory and 24 Series 2-2 draft. The preview rolls back its transaction. Use `node scripts/import-academics.mjs --apply` to save changes. The import skips populated semesters and checks for the original blank slots before replacing placeholders. It does not publish a schedule.

The 16 November 2026 routine has nine periods. The 24 Series draft lists both teachers for shared theory slots until an editor selects a switch week. For a recurring 0.75-credit lab, choose the group attending even teaching weeks. The other group attends odd teaching weeks. Full vacation weeks pause the rotation. For other labs, assign each group its own meeting.

On Exam Schedule, administrators add or edit an assessment within its section. Saving makes that entry visible to students in an active semester. Previously unpublished entries remain private until saved individually. Students can open an entry to record their own marks or absence. Class tests use a 20-point scale. Semester exam marks are recorded separately and do not affect class test averages.

The curriculum uses ME 2256 for Manufacturing Processes Sessional, following its detailed description and the routine. MTE 4100 uses the semester table’s 1.50 credits to preserve the 22-credit fourth-year odd semester. The two fourth-year optional slots are represented by their 13 individual choices.

## Progress

## Next Up

## What ifs

- What if we store the questions as texts in a database collection.
  - Chorcha type exam feature
  - We can show "did you know" loading screens based on user's routine and semester

## Student roll access

Run `pnpm db:migrate` before enabling the updated app. Google sign-in remains available. For a separate student account, enter your seven-digit roll, choose **Continue**, then **First time? Request roll access**. Enter your name and a password of 4–128 characters. Roll accounts can open the dashboard right away, but stay locked until an administrator or class representative approves them.

In **Administration → Users & roles**, an administrator or assigned class representative verifies the student's ID and approves the request. Rejecting a request allows a fresh application. Revoking access ends all sessions and removes the login. A new registration starts with a new private marks record. Roll accounts never confer administrator access.

## Users, roles and online status

**Users & roles** lists every registered student, whether they use Google, a roll login or both. Class representatives see only their own series. The administrator assigns roles by roll number, and a role applies to both of that student's logins.

- **Class representative (CR)** manages one series: semester setup, routine, tests, course content and roll approvals.
- **Content manager (CM)** manages lecture slides, books and topic progress for one series, and nothing else.

Revoking a roll login does not remove its role. Remove the role separately.

Chat shows a student as online while they have a portal tab on screen. The status clears within two minutes of closing or hiding it.

Passwords use salted scrypt. The server limits each roll to eight attempts per 15 minutes. Sessions expire in seven days and use HTTP-only cookies with secure transport in production.

## Navigation and hosting

Administration combines Semester setup, Users & roles, and Teacher directory. Shared teacher profiles use the public [RUET directory](https://www.ruet.ac.bd/teacher_list) with photos served by RUET. Administrators can link or unlink individual profiles.

Courses provides course cards, quick actions and topic management. Calendar settings control Thursday and Friday visibility, event type, teacher, course, and lab group. Add entry → Vacation pauses recurring classes on inclusive dates and preserves explicitly scheduled events.

Vercel uses the Next.js framework preset and the standard `.next` build directory. The application requires server rendering. Configure the environment variables in the target project and apply migrations before deploying.

For [Clerk production](https://clerk.com/docs/deployments/overview), connect a domain you control, verify Clerk's DNS records and configure Google OAuth credentials for that instance. Set `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` from the same live instance in Vercel's Production environment, then redeploy. Keep the development keys in local development. Clerk user IDs are instance-specific, so check account-linked data before switching instances.
