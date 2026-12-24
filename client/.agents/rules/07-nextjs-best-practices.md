---
trigger: model_decision
description: Next.js 16 best practices for Al-Omran Pharmacy pages, layouts, metadata, security, state, and bundle hygiene
---

# Next.js 16 Best Practices

- **Async APIs:** `params`, `searchParams`, `cookies()`, and `headers()` are async in Next.js 16. Always `await` them (or `use()` in client components).
- **Middleware / Proxy:** Next.js 16 uses `client/src/proxy.ts` (not `middleware.ts`) for `next-intl` routing.
- **Metadata:** Every page exports `metadata` or localized `generateMetadata` (title, description, Open Graph, canonical). Add `sitemap.ts` and `robots.ts` before launch.
- **Static params:** Export `generateStaticParams` returning `["ar", "en"]` locales (and known slugs where appropriate).
- **Errors:** Use `error.tsx`, `not-found.tsx`, `unauthorized.tsx`, and `forbidden.tsx` at appropriate route levels.
- **Security:** Keep `client/.env.example` in sync; never commit secrets. Never log tokens or patient/prescription PII. No `dangerouslySetInnerHTML` without sanitizing. Validate all inputs with Zod.
- **Navigation:** Always use `Link` / `useRouter` / `usePathname` / `redirect` from `@/i18n/navigation`. Never `window.location` for internal routes.
- **Layouts & Providers:** Keep persistent shell in layout or shared wrapper; compose providers inside `client/src/components/providers/app-providers.tsx` (Session, Query, Theme, Direction, Storefront, Tooltip, Toaster).
- **State management:**
  - Server/catalog data → Server Components / TanStack Query (mock seed data now, `/server` API later).
  - Shareable UI state (search query, category/brand filters, sort, pagination, active tab) → URL `searchParams`.
  - Cart & wishlist during frontend mock phase → `StorefrontProvider` (`client/src/components/shared/storefront-context.tsx`).
  - Local ephemeral UI state (dropdowns, modals, toggles) → `useState`.
- **Quality:** Use `npx.cmd tsc --noEmit` and `npm.cmd run lint` (`eslint-config-next`). Do not reformat unrelated files.
