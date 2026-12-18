# Mechowarts

## Academic data

Run `pnpm db:migrate` with the configured migration connection. Then use `node scripts/import-academics.mjs` to preview the RUET curriculum, teacher directory and 24 Series 2-2 draft. The preview rolls back its transaction. Use `node scripts/import-academics.mjs --apply` to save changes. The import skips populated semesters and checks for the original blank slots before replacing placeholders. It does not publish a schedule.

The 16 November 2026 routine has nine periods. The 24 Series draft lists both teachers for shared theory slots until an editor selects a switch week. Lab groups are unconfirmed. To split a lab, assign the existing meeting to one group and create a second meeting for the other group, or edit the two existing EEE 2288 meetings. CTs retain their planned week and weekday until dates and times are confirmed.

The curriculum uses ME 2256 for Manufacturing Processes Sessional, following its detailed description and the routine. MTE 4100 uses the semester table’s 1.50 credits to preserve the 22-credit fourth-year odd semester. The two fourth-year optional slots are represented by their 13 individual choices.

## Progress

## Next Up

## What ifs

- What if we store the questions as texts in a database collection.
  - Chorcha type exam feature
  - We can show "did you know" loading screens based on user's routine and semester

## Student roll access

Run `pnpm db:migrate` before enabling the updated app. Google sign-in remains available. For a separate student account, enter your seven-digit roll, choose **Continue**, then **First time? Request roll access**. Enter your name and a unique password of 12–128 characters. Sign in again to recover the request code while approval is pending.

In **Administration → Roll access**, an administrator or assigned class representative verifies the student's ID and enters the code supplied by the student. Rejecting a request allows a fresh application. Revoking access ends all sessions and removes the login. A new registration starts with a new private marks record. Roll accounts never confer administrator or representative privileges.

Passwords use salted scrypt. The server limits each roll to eight attempts per 15 minutes. Sessions expire in seven days and use HTTP-only cookies with secure transport in production.

## Navigation and hosting

Administration combines Semester setup, Roll access, Teacher directory, and Series & roles. Shared teacher profiles use the public [RUET directory](https://www.ruet.ac.bd/teacher_list) with photos served by RUET. Administrators can link or unlink individual profiles.

Courses provides course cards, quick actions and topic management. Calendar settings control Thursday and Friday visibility, event type, teacher, course, and lab group. Add entry → Vacation pauses recurring classes on inclusive dates and preserves explicitly scheduled events.

Vercel uses the Next.js framework preset and the standard `.next` build directory. The application requires server rendering. Configure the environment variables in the target project and apply migrations before deploying.
