# 0001. Schedule rationale

## Context

The dashboard already has a protected Schedule link and sample schedule data, but it has no connected schedule pages or shared data store. The sample exam dates are old, and schedule changes need to be shared across student accounts. Students also need private marks that remain available across devices.

The app uses Next.js 16 App Router, React 19, Clerk, Tailwind CSS 4, and shadcn components. Student accounts use verified RUET emails in a known format. The existing session helper checks those emails, and the dashboard layout already protects student pages.

The portal has no Schedule page design guide. The engineer chose the active dashboard as the design source, asked to move the profile photo and account controls into the sidebar, and asked for a shorter header. The feature also needs an administrator view because series and representative access are managed separately from the student schedule pages.

No regulated compliance scope was declared. Student marks are still private account data and need server side access checks.

## Options considered

### Option 1: Keep Schedule in the current fixtures

Continue to render the existing sample data without shared database storage.

**Pros**:

- No database setup or migration work.
- Fastest way to show a static timetable.

**Cons**:

- Representatives cannot safely update schedules for all students.
- Private marks cannot follow a student across devices.
- The current sample exam dates are not suitable as current schedule data.

### Option 2: Use Neon Postgres with Drizzle in the Next.js app

Keep Schedule reads in server rendered pages and mutations in protected Server Actions. Use Neon for shared storage and Drizzle for the schema, typed queries, and versioned migrations.

**Pros**:

- Fits the existing Next.js and Clerk app.
- Relational tables support series, semesters, schedules, tests, and private results.
- Server side access checks keep schedule edits and marks scoped to the right account.

**Cons**:

- Adds database configuration, migration work, and release operations.
- The selected WebSocket driver needs a Node runtime and connection pool setup.
- The team must protect both the pooled runtime connection and the direct migration connection.

### Option 3: Add a separate backend service

Create a separate service for schedule data and make the Next.js app call it.

**Pros**:

- The service could be operated and deployed separately from the dashboard.
- It could later serve additional clients without using Next.js Server Actions.

**Cons**:

- Adds another deployment, API boundary, and authentication path.
- It does not improve the needs of the current single portal enough to justify the extra operations.

## Rationale

The existing app already uses Next.js Server Components, Server Actions, and Clerk. Schedule needs shared relational data and private results, so keeping reads and writes in the app avoids a second service and a second authentication boundary. Neon and Drizzle are the selected data tools, with the Neon WebSocket driver because schedule validation and semester activation need transactions.

The app must run these database actions in the Node runtime rather than the Edge runtime. A pooled connection serves requests, while a direct connection is reserved for migrations. These add connection setup and release work, but keep the operational shape to one app and one database.
