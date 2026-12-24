---
trigger: always_on
description: Verification checks cadence for Al-Omran Pharmacy (Windows PowerShell npm.cmd / npx.cmd)
---

# Verification Cadence

- Use Windows PowerShell commands inside `d:\SABQ\PharmacyWebsite\client`: **`npx.cmd tsc --noEmit`** and **`npm.cmd run lint`** (do NOT use `pnpm` or bare `npm`/`npx`).
- Do **NOT** run type-check or lint after every single tiny edit unless requested; run **`npx.cmd tsc --noEmit`** and **`npm.cmd run lint`** automatically **after every 5th code-editing request in the chat**, at the end of a major milestone/page, or whenever the user explicitly asks to verify — and fix every reported error or warning.
- Do **NOT** run `npm.cmd run build` / `next build` unless the user explicitly requests a production build or the task specifically modifies Next.js config/routing/dependencies.
