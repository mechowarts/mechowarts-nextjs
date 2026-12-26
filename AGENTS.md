# Mechowarts

Student portal for the Department of Mechatronics Engineering, RUET.

## Stack

- **Language / Runtime**: TypeScript 5, React 19.2 (server components)
- **Framework**: Next.js 16.2 App Router (Turbopack, `proxy.ts` convention)
- **Key dependencies**: Clerk (`@clerk/nextjs`), Tailwind CSS v4 + shadcn/ui (Radix), lucide-react, TanStack Query, zod, zustand, Drizzle ORM on Neon Postgres
- **Package manager**: pnpm

## Build approach

Tracer Bullet (build one thin path through data, access, and pages before expanding).

## Commands

```bash
pnpm install        # Install
pnpm dev            # Dev server, http://localhost:3000
pnpm build          # Production build
pnpm lint           # ESLint 9 via eslint-config-next
pnpm test           # Run the Vitest suite
pnpm test:watch     # Re-run the Vitest suite on change
pnpm format         # Prettier (tailwind class sorting)
```

Vitest is the test runner, configured by `vitest.config.mts`. Husky runs `pnpm exec lint-staged` on commit, which formats staged files with Prettier.

## Specs

Stored in `docs/specs/`. Format: `docs/specs/NNNN-title.md`. Specs: `docs/specs/0001-schedule/`.

## Rules

- App Router only. Default to server components; add `"use client"` only for state, effects, or event handlers.
- Protect routes in server components with `requireStudent()` from `lib/student-session.ts`. The proxy only runs `clerkMiddleware()`; it holds no route logic.
- Use `proxy.ts`, not `middleware.ts` (Next 16 renamed the convention).
- Import through the `@/*` alias. Global styles are `styles/index.css`; design tokens live in `styles/theme.css`; compose classes with `cn()` from `lib/utils`.
- UI primitives are shadcn components in `components/ui/`; add new ones with the shadcn CLI rather than hand-rolling.
- `components/dashboard/figma/**` is an unwired prototype: no route imports it and it fails `next build` type checking. Do not extend it; port pieces deliberately.
- Domain data is in Postgres: tables in `db/schema.ts`, migrations in `drizzle/` (`pnpm db:migrate` before the code that needs them goes live). `data/` holds what ships with the app: the curriculum, faculty and staff, and the lessons.
- Never commit `.env.local`; document every new variable in `.env.example`.
- Lessons: each is one file in `data/lessons/<course>/`, with its voice in `public/lessons`. Follow `docs/specs/0006-lessons/writing.md`, and run `scripts/lessons/check.mjs`. After changing a `say`, record it again with `scripts/lessons/voice.py`, or the tests fail. Never write a past question into one.
- Design system: build all UI to `design.md` (art direction and the maximalist product bar); token values live in CSS.

## Agent skills

- [clerk-nextjs-patterns](.agents/skills/clerk-nextjs-patterns/): `clerk/skills`, Clerk middleware, provider, protected routes, server-side auth.
- [clerk-custom-ui](.agents/skills/clerk-custom-ui/): `clerk/skills`, custom sign-in/sign-up flows and appearance theming.
- [shadcn](.agents/skills/shadcn/): `shadcn-ui/ui`, adding, searching, and composing shadcn components and registries.
- [tailwind-v4-shadcn](.agents/skills/tailwind-v4-shadcn/): `secondsky/claude-skills`, Tailwind v4 CSS-first config wired to shadcn tokens.
- [react-hook-form](.agents/skills/react-hook-form/): `pproenca/dot-skills`, form fields, validation, and submission.
- [zod](.agents/skills/zod/): `pproenca/dot-skills`, schema validation, type inference, and error handling.
- [tanstack-query](.agents/skills/tanstack-query/): `tanstack-skills/tanstack-skills`, server data fetching, caching, and mutations.
- [zustand](.agents/skills/zustand/): `pproenca/dot-skills`, client state, stores, and selectors.
- [web-rules](.agents/skills/web-rules/): `pproenca/dot-skills`, navigation, accessibility, and interaction patterns for Next.js and Tailwind.
- [next-dev-loop](.agents/skills/next-dev-loop/): `vercel/next.js`, verify runtime behavior through `/_next/mcp` plus a browser.
- [next-performance](.agents/skills/next-performance/): `vercel/next.js`, diagnose slow routes and client bundles in the App Router.
- [vercel-react-best-practices](.agents/skills/vercel-react-best-practices/): `vercel-labs/agent-skills`, React and Next.js performance guidance.
- [vercel-composition-patterns](.agents/skills/vercel-composition-patterns/): `vercel-labs/agent-skills`, compound components, render props, and React 19 component APIs.
- [web-design-guidelines](.agents/skills/web-design-guidelines/): `vercel-labs/agent-skills`, review UI code against the Web Interface Guidelines.
- [deploy-to-vercel](.agents/skills/deploy-to-vercel/): `vercel-labs/agent-skills`, deploy and preview-deployment workflow.
- [neon-drizzle](.agents/skills/neon-drizzle/): `neondatabase/ai-rules`, create and operate the Neon database setup with Drizzle.
- [drizzle-orm](.agents/skills/drizzle-orm/): `mindrally/skills`, Drizzle ORM development guidelines for schema, queries, and migrations.
- [drizzle-orm-patterns](.agents/skills/drizzle-orm-patterns/): `giuseppe-trisciuoglio/developer-kit`, Drizzle ORM patterns for schema, CRUD, relations, transactions, and migrations.

MCP servers: next-devtools-mcp (recommended)

## Context files

- [app/(auth)/AGENTS.md](<app/(auth)/AGENTS.md>): sign-in/sign-up flow, Clerk path routing, and the RUET student email gate.

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
