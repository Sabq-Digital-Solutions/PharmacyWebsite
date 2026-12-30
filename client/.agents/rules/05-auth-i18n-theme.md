---
trigger: model_decision
description: Use when working on authentication (NextAuth), translations (next-intl), or dark mode (next-themes)
---

# Auth (NextAuth v5)

- Config in `client/src/auth.ts`. Route handler at `client/src/app/api/auth/[...nextauth]/route.ts`.
- Currently configured with `Credentials` provider using `SEED_DEMO_USER` (`demo@alomranpharmacy.com` + any password ≥ 8 chars) for frontend UI development. Replace `authorize()` with a real call to the `/server` Node.js + MySQL API once implemented.
- `client/src/proxy.ts` handles `next-intl` routing and optimistic checks only — never treat it as the security boundary.
- Admin access: every page under `app/[locale]/admin/` wraps its view in `AdminModuleGuard`; module rules live in `src/lib/admin-access.ts` and read `ADMIN_SEED_ROLES`. Signed-out visitors are sent to `/admin-auth/login` (staff only: it never creates a customer session). New data lists inside the dashboard must be filtered by role. Mock staff accounts (one per role) are in `src/data/staff-seed.ts`. This is a frontend mock: real enforcement must live in the `/server` backend.
- When backend/DAL is added, every protected DAL function (`server-only`), Server Action, and Route Handler must call `auth()` and verify authorization directly.
- Never store tokens or secrets in client state, `localStorage`, or `NEXT_PUBLIC_*`.

# i18n (next-intl)

- Config in `client/src/i18n/` (`routing.ts`, `request.ts`, `navigation.ts`).
- Messages in **`client/messages/ar.json`** and **`client/messages/en.json`**.
- Locales: **`["ar", "en"]`**, default **`"ar"`** (RTL), `localePrefix: "as-needed"`.
- No hard-coded user-facing strings. Add every new key to **both `ar.json` and `en.json`** in the same change.
- Call `setRequestLocale(locale)` in static layouts/pages.
- Server: `getTranslations`. Client: `useTranslations`.
- Always import `Link`, `redirect`, `useRouter`, `usePathname`, `getPathname` from **`@/i18n/navigation`**, NOT from `next/link` or `next/navigation`.
- RTL: `<html lang={locale} dir={dir}>` set in `client/src/app/[locale]/layout.tsx`. Mirror directional icons cleanly with `ltr:rotate-180` / `rtl:rotate-180`.
- Format prices in `ج.م` (`ar`) / `EGP` (`en`) with consistent decimals (e.g., `265.00 ج.م`). Localize page metadata via `generateMetadata`.

# Dark mode (next-themes)

- `ThemeProvider` configured in `client/src/components/providers/app-providers.tsx` with `attribute="class"`, **`defaultTheme="light"`** (matches Figma Light Mode as default), `enableSystem`, `disableTransitionOnChange`.
- Keep `suppressHydrationWarning` on `<html>`.
- Colors come strictly from tokens in `client/src/app/globals.css` defining both `:root` (Light) and `.dark` (Dark).
- Any component reading `useTheme` must be a small client leaf using `React.useSyncExternalStore` for hydration-safe mounted checks (never `setState` inside `useEffect`).
- Always ensure logos (`logo-header.png`, `logo-footer.png`) remain sharp and legible on dark surfaces (e.g. crisp light pill backing in dark mode).
