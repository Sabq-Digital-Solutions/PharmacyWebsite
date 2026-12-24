---
trigger: glob
globs: "src/app/**,src/features/**/routes/**,src/features/**/lib/{apis,dal,services}/**,src/data/**"
description: Data fetching decision map, seed data mock phase, Suspense, and caching
---

# Data Fetching

Current phase: **Frontend-only mock/seed data** from `client/src/data/seed.ts`. Structure hooks/services cleanly so swapping to the future **`server/` Node.js + MySQL REST API** (`NEXT_PUBLIC_API_URL`) only changes the fetcher functions inside `lib/apis/` or `lib/services/`.

| Where            | When                                                   | Method                                                                                                        |
| ---------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| Server Component | initial                                                | read typed data / DAL helper directly (later: `fetch` to backend with server-side token if needed)            |
| Client Component | initial, **read-only** data                            | parent Server Component starts the fetch, passes the **Promise as a prop**, client reads with `use()` + `<Suspense>` |
| Client Component | initial, data the client will **mutate or invalidate** | prefetch into a per-request `QueryClient`, `HydrationBoundary`, then `useQuery`                               |
| Client Component | on event / conditional, needs a token or secret        | `useQuery` → **Route Handler** → backend                                                                      |
| Client Component | on event / conditional, no token                       | `useQuery` → backend directly (or simulated async promise returning seed data during mock phase)              |

- NEVER fetch with `useEffect`.
- Keep fetch functions in `lib/apis/<scope>.api.ts`, `queryOptions` in `<scope>.option.ts`, and query keys in `<scope>.key.ts` (key factory — never inline string arrays).
- Use `getQueryClient()` / per-request `QueryClient` (`React.cache` on the server so users never share cache state).
- Run independent fetches in parallel (`Promise.all`).
- Type all responses; validate untrusted/external inputs with Zod.
- Handle **loading, empty, and error states** for every data view (matching Figma's Empty / Loading / Error frames).

# Suspense

- Wrap every async Server Component and every component using `use()` in `<Suspense fallback={<XSkeleton />}>`.
- Place boundaries as close to the data consumer as possible so the static shell renders immediately.
- Use `loading.tsx` only when the whole route depends on one fetch; prefer granular `<Suspense>` boundaries for multi-section pages.

# Caching

- Installed Next.js version: **`16.5.3`**. `cacheComponents` is currently **not enabled** in `client/next.config.ts`.
- Use standard Next.js 16 App Router static/dynamic controls (`generateStaticParams`, `setRequestLocale`, `fetch` cache options / `revalidatePath` / `revalidateTag`) unless `cacheComponents: true` is deliberately turned on later.
- Never cache user-specific data (cart, orders, account, prescriptions, insurance requests) in a shared cache.
- **After every mutation (when backed by server/query cache):**
  1. Server cache: `revalidateTag` / `revalidatePath` (inside the Server Action).
  2. Client cache: `invalidateQueries` with keys from `.key.ts` (inside the mutation hook).

# Performance

- TanStack Query: default `staleTime: 60_000`, `refetchOnWindowFocus: false` (configured in `client/src/lib/query-client.ts`).
- Use `select` to limit re-renders. Reserve space with Shadcn `Skeleton` components to prevent CLS.
