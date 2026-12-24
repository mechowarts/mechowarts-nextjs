# Auth (RUET student sign-in)

## Overview

The sign-in page offers Clerk Google sign-in and a separate approved roll account for students. Google is the only enabled OAuth provider. `/dashboard` is protected in server components, so unauthenticated visitors are redirected to `/sign-in`.

## Key files

| File                                                     | Owns                                                               |
| -------------------------------------------------------- | ------------------------------------------------------------------ |
| `app/(auth)/sign-in/[[...sign-in]]/page.tsx`             | Roll and Google form with Clerk fallback for nested sign-in routes |
| `app/(auth)/sign-in/[[...sign-in]]/rejected-session.tsx` | Client-side sign-out for signed-in but disallowed accounts         |
| `lib/student-session.ts`                                 | Student email regex, `getStudentSession()`, `requireStudent()`     |
| `proxy.ts`                                               | `clerkMiddleware()` only; no route logic                           |
| `next.config.ts`                                         | 307 redirects `/auth/*` and `/sign-up/*` → `/sign-in/*`            |

## Conventions

- Google starts with Clerk SSO and returns through `/sso-callback`. `/auth` and `/sign-up` are redirects, never pages.
- For Clerk, the email gate is a verified primary email matching `/^\d{2}08\d{3}@student\.ruet\.ac\.bd$/i` (for example `2208001@student.ruet.ac.bd`).
- Enforce the gate in server components: `requireStudent()` sends unauthenticated users to `redirectToSignIn()` and disallowed users to `/sign-in`.
- Keep `proxy.ts` as a bare `clerkMiddleware()`; leave its matcher intact.
- Mirror sign-in/up URL and fallback settings in both `.env.local` and `.env.example`.

## Gotchas

- Clerk Dashboard restrictions are the only place an allowlist (`*@student.ruet.ac.bd`) or the "challenge suspicious sign-ups" Turnstile toggle can be set. They are not in code, so a disallowed account can still be created and is then signed out.
- Only `oauth_google` is enabled; email/password, username, and phone strategies are off.
- `getStudentSession()` is wrapped in React `cache()`. Call it instead of `auth()` so one request resolves the session once.
- Signed-in users with a disallowed email still hit the root header; it redirects them to `/sign-in`.

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._

## Roll access

- The roll form uses server actions in `lib/roll-actions.ts`. Only a verified Clerk administrator or assigned representative may review a request at `/dashboard/admin`. Verify the student ID and the code supplied by the student.
- The opaque roll cookie identifies a revocable, student-only account. Keep the separate account ID for private marks. Never derive a Clerk user, email, or editor permissions from the roll.
- `getRollGreeting()` is a public lookup: entering a roll shows that student's short name (first of two, second of three or more) and Google photo before sign-in. Return only those two fields, keep the per-network limit, and hide unapproved names from other browsers.
