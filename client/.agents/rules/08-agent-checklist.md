---
trigger: always_on
description: Pre/post task checklist for every Al-Omran Pharmacy change
---

# Workflow Checklist

**Before coding**
1. Read `client/.agents/rules/` and check the matching Figma frames (Desktop `Website` + Mobile `Mobile` in `bYw9YXoWyTiAsoh4cyFLa4`).
2. Search `client/src/components/ui/`, `shared/`, `layout/`, `lib/`, and `data/seed.ts` for reusable pieces.
3. Decide Server vs Client per piece (keep `"use client"` on the smallest leaf).
4. Plan loading, empty, error, and validation states matching Figma (plus Shadcn `Skeleton`s).

**While coding**
5. Follow `01-folder-structure.md` (do NOT touch `server/` during the frontend phase).
6. Use **Shadcn UI components ONLY** — zero raw `<button>`, `<input>`, `<select>`, `<textarea>`.
7. Use **semantic tokens** from `client/src/app/globals.css` (Light Mode from Figma + derived Dark Mode) — zero hardcoded hex classes.
8. Add all user-facing strings to **both** `client/messages/ar.json` and `client/messages/en.json`.
9. Use **Tailwind v4 canonical classes** (`inset-s-*` / `inset-e-*` NOT `start-*` / `end-*`; `leading-4/5/5.5/6/8/10` NOT `leading-[Npx]`; scale offsets like `-bottom-1.25`).
10. Use `next/image` with local files in `client/public/images/` (zero temporary Figma URLs) and `React.useSyncExternalStore` for hydration-safe mounted checks.

**Before finishing**
11. Check a11y (`aria-label`, `FieldLabel`, `aria-invalid`, WCAG AA contrast in Light & Dark, RTL & LTR).
12. Verify no unused imports/variables, no `any`, no stray `console.log`.
13. Follow `10-verification.md` (`npx.cmd tsc --noEmit` and `npm.cmd run lint` via PowerShell; skip `build` unless requested or config/routing changed).
14. Reply in Egyptian Arabic summarizing what changed and any rule exceptions.
