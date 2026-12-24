---
trigger: manual
description: Rules for refactoring, auditing business logic, and reviewing existing Al-Omran Pharmacy code. Use only when asked to refactor or audit.
---

# Refactoring

## Process

- No big-bang rewrites. Work one feature at a time; every milestone passes `npx.cmd tsc --noEmit` and `npm.cmd run lint`.
- Do NOT change user-facing behavior during a refactor unless the plan explicitly says so.
- Before touching a feature, read it fully: routes, components, hooks, schemas, types, and seed data.
- Any rule violation deferred for later is logged with file path, rule broken, and reason deferred.

## Module Boundaries

- On a cross-feature import, move the shared code to `client/src/components/shared/` or `client/src/lib/` first, then update imports.
- Shared modules must NEVER import from a feature.
- Do not modify `server/` during the frontend phase.

## Pharmacy Domain Map

- Core entities: `Category`, `Brand`, `Product` (standard / `prescription_required` / `pharmacy_review`), `InsurancePartner`, `CustomerReview`, `Branch`, `CartItem`, `Order` (statuses: `pending_review` → `approved` → `processing` → `out_for_delivery` → `delivered` / `cancelled` / `rejected`), `SavedAddress`, `UserProfile`.
- Trace each flow end to end: UI event → Zod validation → hook/mutation → mock service (later `/server` API) → cache invalidation → toast/UI state update.
- Check for: missing or client-only validation, invalid order/prescription transitions, hard-coded strings or prices, unhandled empty/loading/error states, RTL/LTR icon mirroring glitches, and dark mode contrast issues.

## UI Audit

- Inspect `client/src/app/globals.css`, `client/src/components/ui/`, and Figma frames (`bYw9YXoWyTiAsoh4cyFLa4`) as the source of truth.
- When browser tools are connected, review pages in Light, Dark, Arabic (RTL), English (LTR), Desktop (`1440px`), and Mobile (`390px`). If Chrome remote debugging is unavailable, explicitly report that instead of claiming visual inspection.
- Verify zero raw native controls, zero hardcoded hex classes, zero non-canonical Tailwind v4 classes (`start-*`/`end-*`/`leading-[Npx]`), and zero temporary Figma URLs.

## Reporting

- Every audit and milestone ends with a concise report: checked, found, fixed, deferred, rule exceptions.
