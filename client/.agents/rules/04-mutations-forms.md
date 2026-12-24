---
trigger: model_decision
description: Use when writing mutations, server actions, TanStack Query mutation hooks, or forms (React Hook Form + Zod)
---

# Mutations (MVC)

- **Model:** During the frontend phase, simulated service/action functions using `client/src/data/seed.ts`. Once `/server` is ready, swap cleanly to API calls in `lib/apis/<scope>.api.ts` or Server Actions in `lib/actions/<scope>.action.ts` (`"use server"`).
- **Controller:** hook `hooks/use-<name>.ts` wrapping TanStack Query `useMutation`. Handles `onSuccess` / `onError` (Sonner toasts, query invalidation, navigation, `router.refresh()`) and exposes `mutate`, `isPending`, `error`.
- **View:** the component only calls the hook and renders.

Rules:
- Default: function + hook + component. Avoid putting complex `useMutation` logic directly inside UI components.
- When backend endpoints/Server Actions are added: parse input with the same Zod schema the form uses, check authentication and authorization, return a typed result, and revalidate tags/paths.
- Shared action result type:
  `ActionResult<T> = { ok: true; data: T } | { ok: false; code: "validation" | "unauthorized" | "forbidden" | "unknown"; fieldErrors?: Record<string, string[]> }`
- After success, do both server revalidation (in the action) and client invalidation with keys from `.key.ts` (in the hook). See `02-data-fetching-caching.md`.

# Forms (React Hook Form + Zod)

- Always **`react-hook-form` + `zod` + `@hookform/resolvers/zod`**. Shared schemas live in `client/src/lib/validators/index.ts` (or feature-scoped `lib/schemas/<scope>.schema.ts`); infer types with `z.infer`.
- Use **Shadcn `Field` / `FieldGroup` / `FieldLabel` / `FieldError`** primitives alongside `Input`, `Textarea`, `Select`, `Checkbox`, `RadioGroup`, and `Switch`. Never use raw HTML inputs/selects/textareas.
- **`watch` rule:** never call `watch()` (or whole-form `useWatch`) in the form-owning component. Extract a small separate component using `useWatch({ control, name })` for only the field it needs.
- Prefer `register` for uncontrolled inputs; use `Controller` for controlled Radix primitives (`Select`, `Checkbox`, `RadioGroup`, `Switch`).
- Always set `defaultValues`. Disable submit button while submitting/pending.
- Wire errors with `aria-invalid` and `aria-describedby`. Error message strings come from `validation.*` keys in `client/messages/ar.json` and `client/messages/en.json` (never hard-coded Arabic/English strings in schemas).
