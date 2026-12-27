---
trigger: glob
globs: "**/*.{tsx,css}"
description: Al-Omran Pharmacy Figma Design System, Shadcn UI rules, Light/Dark tokens, Tailwind v4 canonical classes, and skeletons
---

# Design System and UI (Al-Omran Pharmacy)

Source of truth: Figma file **`Al-Omran Pharmacy Website`** (`bYw9YXoWyTiAsoh4cyFLa4` — `Website` desktop `1440px` + `Mobile` `390px` pages) and `client/src/app/globals.css`.

- **UI library: Shadcn UI ONLY (`client/src/components/ui/`).**
  - Configured with **`radix-nova`**, **`rtl: true`**, **`cssVariables: true`**, **`lucide` icons**.
  - Installed primitives: `button`, `input`, `label`, `textarea`, `field`, `card`, `badge`, `alert`, `dialog`, `sheet`, `dropdown-menu`, `select`, `checkbox`, `radio-group`, `switch`, `tabs`, `avatar`, `separator`, `skeleton`, `tooltip`, `sonner`, `popover`, `accordion`, `scroll-area`, `breadcrumb`, `pagination`, `table`, `direction`.
  - **ZERO raw native interactive/form HTML elements** (`<button>`, `<input>`, `<select>`, `<textarea>`). Always use the customized Shadcn components. Add missing primitives via `npx.cmd shadcn@latest add <name>`.
- **Semantic Color Tokens ONLY:** NEVER hard-code hex/rgb/hsl utilities (`bg-[#...]`, `text-[#...]`) inside components. Always use tokens defined in `client/src/app/globals.css`. If a token is missing, add both Light and Dark values to `globals.css` first.

# Al-Omran Pharmacy Brand Palette (Light from Figma / Dark Derived)

| Token (`globals.css`) | Light Mode (Figma) | Dark Mode (Derived `.dark`) | Usage |
| --- | --- | --- | --- |
| `--background` | `#F7FAFC` | `#0B1420` | Soft ice-blue page canvas |
| `--card` / `--popover` | `#FFFFFF` | `#111D2E` / `#162438` | Cards, inputs, modals, drawers |
| `--foreground` | `#1A1C1F` | `#F1F5F9` | Primary headings & body copy |
| `--muted-foreground` | `#43474F` | `#9DB0C7` | Secondary text |
| `--subtle-foreground` | `#6B7280` | `#7E94AE` | Captions & placeholders |
| `--primary` (Navy) | `#123B70` | `#4C8FD1` | Primary brand, CTAs, headings |
| `--primary-hover` | `#003256` | `#6AA5DE` | Primary button hover |
| `--brand-navy` | `#123B70` | `#123B70` | Always-navy promo/CTA cards (white text) |
| `--accent` (Orange) | `#F28C28` | `#F59E42` | High-priority CTA (`اطلب بالروشتة`, `تسوق الآن`), cart badge, stars |
| `--accent-hover` | `#D97706` | `#FBBF77` | Accent hover |
| `--secondary` / `--muted` | `#EAF2F8` | `#182B43` | Soft brand tint surfaces (prescription card, CTA band, icon boxes) |
| `--info` (Ocean Blue) | `#2878B9` | `#5AA3DF` | Links, insurance CTAs, prescription-required badges |
| `--info-soft` / `--info-border` | `#EAF2F8` / `#D6E3FF` | `#122A45` / `#21456D` | Info alerts, badges, focus accents |
| `--success` / `-soft` | `#1B7A43` / `#E6F4EC` | `#34C271` / `#0E2E1D` | In-stock, approved, verified reviews |
| `--warning` / `-soft` | `#B45309` / `#FEF3C7` | `#F5B342` / `#33230A` | Pharmacy review required, pending |
| `--destructive` / `-soft` | `#BA1A1A` / `#FFDAD6` | `#F06565` / `#3B1214` | Errors, rejected, prescription-only alerts |
| `--border` / `--input` | `#D5DFEB` | `#22354F` / `#283F5E` | Hairline borders & inputs |
| `--ring` / `--ring-glow` | `#2878B9` / `#EAF2F8` | `#5AA3DF` / `#183454` | Focus ring & glow |
| `--header-bg` | `#123B70` | `#08101B` | Top announcement bar |
| `--footer-bg` / `--footer-foreground` | `#0C2648` / `#D6E3FF` | `#060D16` / `#B8CDE8` | Footer |

# Typography, Radii & Shadows

- **Fonts:** `IBM Plex Sans Arabic` (primary for Arabic & Latin UI, weights 400/500/600/700) + `Inter` (secondary for Latin numbers/codes). Loaded via `next/font/google` in `src/app/[locale]/layout.tsx`.
- **Scale:**
  - Micro / Mobile nav: `11px` (`leading-4`)
  - Caption / Badge: `12px` (`leading-4`)
  - Body default: `14px` (`leading-5` or `leading-5.5`)
  - Card title / Lead: `16px` (`leading-6`)
  - Section title: `24px` (`leading-8`)
  - Display / Hero: `32px` (`leading-10`) to `40px` (`leading-12` on desktop hero)
- **Radii:** `rounded-sm` (`4px` badges), `rounded-md` (`8px` buttons/inputs), `rounded-lg` (`12px` cards), `rounded-xl` (`16px` hero/banners), `rounded-full` (`9999px` pills/avatars).
- **Shadows:** `--shadow-focus` (`0 0 0 2px var(--ring-glow)`) and `--shadow-elevated` (`0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)`).
- **Container width:** `max-w-330` (`1320px`) inside `1440px` desktop layout with `px-4 sm:px-8`.

# Surface Hierarchy & Responsive Fidelity

- Soft ice-blue canvas (`bg-background`) hosts white bordered cards (`bg-card border-border`).
- Soft brand-tinted panels (`bg-secondary`, `bg-info-soft`) and always-navy surfaces (`bg-brand-navy text-white`) match Figma's prescription card, promotional banner, bottom CTA strip, and icon boxes — always verify WCAG AA contrast in both Light and Dark modes.
- On **desktop (`lg:` ≥ 1024px)**: match the Figma `Website` page layout 1:1.
- On **mobile (`< lg`)**: match the Figma `Mobile` page layout (`mobile_home.png`, sticky compact header + search, horizontal category pills, swipeable product carousel, fixed 5-tab bottom navigation, slide-over `Sheet` drawer), ensuring `scrollWidth <= innerWidth` and ≥ `40–44px` tap targets.

# Tailwind CSS v4 Canonical Classes (Zero IntelliSense Warnings)

Always write Tailwind v4 canonical utilities so VS Code IntelliSense (`tailwindcss(suggestCanonicalClasses)`) reports zero warnings:

- **Logical positioning (RTL/LTR):** Use **`inset-s-*` / `inset-e-*`** (and **`-inset-s-*` / `-inset-e-*`**) — NEVER `start-*` / `end-*` (`end-2` → `inset-e-2`, `start-1/2` → `inset-s-1/2`, `-end-1` → `-inset-e-1`).
- **Line-height:** Use scale utilities instead of `leading-[Npx]` whenever divisible by `4px` (or `2px` half-steps):
  - `leading-[16px]` → `leading-4`
  - `leading-[20px]` → `leading-5`
  - `leading-[22px]` → `leading-5.5`
  - `leading-[24px]` → `leading-6`
  - `leading-[32px]` → `leading-8`
  - `leading-[40px]` → `leading-10`
- **Spacing / offsets / aspect ratios:** Use scale utilities like `-bottom-1.25` instead of `bottom-[-5px]`, `max-w-330` instead of `max-w-[1320px]`, `aspect-4/3` instead of `aspect-[4/3]`, and **`aspect-video`** instead of `aspect-16/9`.
- **Gradients & strokes:** `bg-linear-to-*` (not `bg-gradient-to-*`), `stroke-1` / `stroke-2` (not `stroke-[1]`).
- **Logical spacing/alignment:** Use `ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start` instead of `ml-*`, `mr-*`, `pl-*`, `pr-*`, `text-left`.
- **Hidden scrollbars:** Use **`no-scrollbar`** (provided by `@import "shadcn/tailwind.css"`, handles both `scrollbar-width: none` and `&::-webkit-scrollbar`) — NEVER `[scrollbar-width:none] [&::-webkit-scrollbar]:hidden`.
- **Shadcn `<Card>` default flex direction:** `card.tsx` includes `flex flex-col` by default. Whenever a `<Card>` is used as a horizontal row or filter bar, ALWAYS pass **`flex-row`** explicitly (e.g., `flex-row flex-wrap items-center gap-3`) — NEVER write `flex flex-wrap items-center` alone without `flex-row`, otherwise `flex-col` persists and stacks/centers children vertically.

# Loading UI & Empty/Error States (mandatory)

- Every new route and async section must include matching Shadcn `Skeleton` components (`skeletons/<name>.skeleton.tsx`) and/or `loading.tsx`.
- Match Figma's **Empty**, **Loading**, **Error**, and **Validation Error** states for every flow (Search, Brands, Offers, Cart, Checkout, Orders, Prescription, Insurance, Chatbot, Account).
