# Al-Omran Pharmacy — Project Conventions

> **Mandatory:** Before starting any task inside `client/`, read and follow all rules in [`client/.agents/rules/`](./client/.agents/rules/).

## Quick Summary
- `client/` — Next.js 16.5.3 (App Router, TypeScript, Tailwind CSS v4, Shadcn UI `radix-nova` + RTL, Zod, React Hook Form, TanStack Query, NextAuth v5, next-intl `ar`/`en`, next-themes Light/Dark).
- `server/` — Reserved for the future Node.js + MySQL backend (do NOT modify during the frontend phase).
- Always use **Shadcn UI** (`client/src/components/ui/`) and semantic tokens from `client/src/app/globals.css` (zero hardcoded hex classes, zero raw native form/interactive HTML elements).
- Always write **Tailwind CSS v4 canonical classes**: `inset-s-*` / `inset-e-*` (NOT `start-*`/`end-*`), `leading-4/5/5.5/6/8/10` (NOT `leading-[Npx]`), scale offsets like `-bottom-1.25`.
- Never call `setState` synchronously inside `useEffect` (use `React.useSyncExternalStore` for mounted checks).
- Windows PowerShell commands: use `npm.cmd` and `npx.cmd`. Follow verification cadence in `client/.agents/rules/10-verification.md`.
- Communicate in **Egyptian Arabic**; keep code, identifiers, and technical terms in English.
