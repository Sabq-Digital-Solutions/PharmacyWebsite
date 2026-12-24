---
trigger: always_on
description: Al-Omran Pharmacy folder architecture and naming conventions
---

# Folder Structure

Top-level workspace (`d:\SABQ\PharmacyWebsite`):

```
PharmacyWebsite/
├── AGENTS.md                  # Root pointer to client/.agents/rules/
├── server/                    # Reserved for future Node.js + MySQL backend (do NOT modify now)
└── client/                    # Active Next.js 16 frontend
    ├── .agents/rules/         # Mandatory project rules (read before work)
    ├── components.json        # Shadcn UI config (radix-nova, RTL, cssVariables)
    ├── next.config.ts         # Next.js + next-intl plugin config
    ├── .env.example           # Env template
    ├── public/
    │   └── images/            # Downloaded Figma PNG/WebP assets (served from /images/*)
    ├── messages/
    │   ├── ar.json            # Arabic (RTL, default) translations
    │   └── en.json            # English (LTR) translations
    └── src/
        ├── auth.ts            # NextAuth v5 config (mock credentials during frontend phase)
        ├── proxy.ts           # Next.js 16 request proxy (next-intl middleware)
        ├── i18n/
        │   ├── routing.ts     # locales: ["ar", "en"], defaultLocale: "ar", localePrefix: "as-needed"
        │   ├── request.ts     # loads messages/${locale}.json
        │   └── navigation.ts  # Link, redirect, usePathname, useRouter, getPathname
        ├── app/
        │   ├── globals.css    # Tailwind v4 + @theme inline + Figma Light & derived Dark tokens
        │   ├── api/auth/[...nextauth]/route.ts
        │   └── [locale]/
        │       ├── layout.tsx # IBM Plex Sans Arabic + Inter, dir=rtl/ltr, AppProviders
        │       ├── page.tsx   # Home Page
        │       └── <route>/   # Future pages (categories, search, brands, offers, product, cart, checkout, orders, auth, account, services, branches, support)
        ├── components/
        │   ├── ui/            # Customized Shadcn UI primitives ONLY (Radix + RTL)
        │   ├── providers/     # app-providers.tsx (Session, Query, Theme, Direction, Storefront, Tooltip, Toaster)
        │   ├── layout/        # Shared shell (announcement-bar, site-header, mega-menu, mobile-drawer, mobile-bottom-nav, site-footer)
        │   ├── shared/        # Cross-feature UI (theme-toggle, locale-switcher, storefront-context)
        │   ├── home/          # Home Page sections
        │   └── design-system/ # design-system-showcase.tsx (reference)
        ├── features/<feature>/ # Recommended for upcoming multi-screen modules (routes, components, hooks, schemas, types, skeletons)
        ├── data/
        │   └── seed.ts        # Figma seed/mock data (categories, brands, products, insurance, reviews, branches, demo user)
        ├── lib/
        │   ├── utils.ts       # Shadcn cn() helper
        │   ├── query-client.ts
        │   └── validators/    # Zod schemas (index.ts or <scope>.schema.ts)
        └── types/
            └── domain.ts      # Shared domain TypeScript interfaces
```

## Rules

- `app/` holds routing files only (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `route.ts`). Keep pages thin and compose components from `components/` or `features/<x>/routes/`.
- Code used by ONE feature lives inside that feature. Code used by TWO OR MORE features moves to `src/components/shared/` or `src/lib/`.
- A feature must NOT import from another feature, and `shared/` must NEVER import from a feature.
- Files and folders: `kebab-case`. Components: `PascalCase`. Hooks: `useCamelCase` in `use-*.ts`.
- Use path alias `@/*` (mapped to `client/src/*`). Avoid deep relative imports like `../../../`.
- Use `*.types.ts` for types (not `*.d.ts`, which is for ambient declarations only).
- Do not modify `server/` during the frontend phase.
- Create only the folders that are actually needed. Do not scaffold empty ones.
