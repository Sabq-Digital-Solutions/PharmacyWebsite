---
trigger: glob
globs: "**/*.tsx"
description: Image optimization and accessibility rules for Al-Omran Pharmacy UI code
---

# Images

- Use `next/image`. No raw `<img>` unless justified in a comment.
- All Figma static assets MUST be downloaded locally into **`client/public/images/`** (served as `/images/<name>`). Use Figma's `download_assets` tool with `defaultFormat: "png"` and `defaultScale: 4` for crisp `4x` exports — AND check `rawImages` whenever an `export` bakes an opaque frame background or rounded-corner white triangles into the PNG. NEVER settle for low-res `1x` previews and NEVER leave temporary `figma.com/api/mcp/asset/...` URLs in code.
- **Background & Transparency Check:** Always inspect downloaded logos/cutouts visually and check their alpha channel before placing them in UI:
  - Never wrap a transparent logo (`logo-header.png`, `logo-footer.png`) in an opaque white box unless explicitly intended by the design.
  - Pair **`logo-header.png`** (navy + orange) with Light surfaces and **`logo-footer.png`** (white + orange) with Dark/Navy surfaces (`dark:hidden` / `hidden dark:block`).
  - For images exported from Figma that still carry unwanted solid/flat backgrounds on non-matching surfaces, remove/clean the background or match the container surface cleanly (`object-cover` vs `object-contain`) and verify contrast in both Light and Dark modes.
- Current `next.config.ts` sets `images: { unoptimized: true }`. When switching to optimized remote images from the `/server` backend, whitelist exact hosts in `images.remotePatterns` (no wildcards) and prefer WebP/AVIF.
- Set explicit `width`/`height` preserving original aspect ratio (e.g. `175×96` for `logo-header.png` / `logo-footer.png`), or `fill` inside a sized aspect-ratio parent with `sizes` specified.
- Meaningful `alt` text (empty `alt=""` only for decorative imagery).
- Convert downloaded images to optimized **`.webp`** via `sharp` (lossless for transparent logos, `q=88–90` for photos/products, max width `1920px` for hero banners) so LCP stays fast without losing `4x` sharpness.
- Mark ONLY the above-the-fold LCP hero image (`hero-pharmacy.webp`) with `priority`. Leave below-the-fold images lazy.
- Fonts via `next/font/google` only: **`IBM Plex Sans Arabic`** + **`Inter`** with `display: "swap"`. No external font `<link>`.
- Icons: `lucide-react` per-icon imports for UI icons. Keep custom brand assets intact (no path redrawing).

# Accessibility

- Semantic HTML first: `header`, `nav`, `main`, `section`, `article`, `footer`, ordered headings, one `h1` per page.
- `Button` / `button` (via Shadcn) for actions, `Link` (from `@/i18n/navigation`) for navigation. Never a clickable `div`.
- Everything keyboard-operable with visible focus rings (`--ring` + `--ring-glow`).
- Icon-only buttons MUST have `aria-label` (localized via `next-intl`). Every input needs a `FieldLabel` / `Label`. Errors linked with `aria-invalid` and `aria-describedby`.
- Meet WCAG AA contrast in both Light and Dark themes. Respect `prefers-reduced-motion`.
- Keep Shadcn/Radix focus trapping intact for `Dialog`, `Sheet`, `Popover`, and `DropdownMenu`.
- Announce async updates (cart additions, wishlist toggles, validation errors, review requests) with Sonner toasts or `aria-live`.
