---
trigger: always_on
description: Core principles for Al-Omran Pharmacy Next.js frontend (server-first, reuse, Shadcn-only, clean code)
---

# Core Principles

Project: **Al-Omran Pharmacy (`صيدليات آل عمران`)** — Suez City, Egypt.
Phase: **Frontend-only** inside `client/` using Figma seed/mock data (`server/` is reserved for the future Node.js + MySQL backend — do NOT modify `server/` during this phase).

Stack: Next.js **16.5.3** (App Router + Turbopack) · React **19** · TypeScript strict · **shadcn/ui** (Radix + RTL) · Tailwind CSS **v4** · TanStack Query · React Hook Form + Zod · NextAuth v5 · next-intl (`ar` RTL default / `en` LTR) · next-themes (Light Mode from Figma + derived Dark Mode).

Package manager on Windows PowerShell: use **`npm.cmd`** and **`npx.cmd`** (do NOT use `pnpm` or bare `npm`/`npx` if script execution policy blocks `.ps1`).

**Before coding:** check the installed Next.js version in `client/package.json` (`16.5.3`). APIs differ per version (`src/proxy.ts` instead of `middleware.ts`, async `params`/`searchParams`). Never code from memory.

## Server by default

- Every page and layout is a Server Component.
- Add `"use client"` only to the smallest leaf that needs hooks, event handlers, or browser APIs.
- Whenever you are about to add `"use client"` to a file, STOP and ask: which exact part needs the client? Extract ONLY that part into its own small client component (button, form, dropdown, search input, tabs, modal, theme toggle, carousel, ...) and keep the parent on the server.
- Never import a Server Component inside a Client Component.
- Use `import "server-only"` for files that must never reach the client (secrets, token handling).
- Only `NEXT_PUBLIC_*` env vars may reach the client. Keep `client/.env.example` in sync.

## React 19 / ESLint Hygiene

- Never call `setState` synchronously inside `useEffect` (triggers `react-hooks/set-state-in-effect`).
- For hydration-safe mounted checks (such as `next-themes`), use `React.useSyncExternalStore`.

## Search before you create

- Before creating any component, hook, util, schema, type, or constant: search `client/src/components/ui/`, `client/src/components/shared/`, `client/src/lib/`, `client/src/data/`, and the current feature.
- If it exists, reuse it. If something similar exists, extend it (props, `cva` variants) so it serves multiple places.
- Never duplicate.

## Separation and splitting

- Separate logic from UI: components render; hooks, services, and actions hold logic. Mixing is allowed only for trivial UI state (e.g., one `useState` toggle).
- Use `next/dynamic` for heavy, below-the-fold, or conditional client components (modals, charts, chatbot window, image zoom).

## Clean code (highest priority)

- Small single-responsibility functions, meaningful names, early returns, no deep nesting.
- No magic numbers or strings: use constants / `client/src/data/seed.ts` / i18n messages.
- No dead code, no commented-out code, no stray `console.log`.
- NO unused imports, variables, props, exports, files, or dependencies.
- No `any`, no `@ts-ignore`. Prefer `unknown` + narrowing. Infer types from Zod schemas (`z.infer`).
- Named exports. Default exports only where Next.js requires them (`page`, `layout`, `loading`, `error`, `not-found`, `proxy`).
- Components under ~150 lines where practical; split if larger.
- Handle loading, empty, error, and validation states for every async/interactive screen (matching Figma states).
- Follow the verification cadence in `10-verification.md` (`npx.cmd tsc --noEmit` and `npm.cmd run lint`).
