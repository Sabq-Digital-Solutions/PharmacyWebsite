// Pure URL rules shared by the proxy, the server guard and the staff portal.

export const ADMIN_LOGIN_PATH = "/admin-auth/login";

const ADMIN_ROOT = "/admin";
const PARSE_BASE = "http://internal.invalid";

export function isAdminPathname(pathname: string): boolean {
  return pathname === ADMIN_ROOT || pathname.startsWith(`${ADMIN_ROOT}/`);
}

export function splitLocalePrefix(pathname: string, locales: readonly string[]) {
  const locale = locales.find(
    (candidate) => pathname === `/${candidate}` || pathname.startsWith(`/${candidate}/`),
  );
  if (!locale) return { prefix: "", pathname };

  const prefix = `/${locale}`;
  return { prefix, pathname: pathname.slice(prefix.length) || "/" };
}

/** Only internal dashboard paths may be used as a post-sign-in destination (no open redirects). */
export function getAdminReturnPath(value: string | string[] | undefined): string | null {
  if (typeof value !== "string" || !value.startsWith("/")) return null;

  const url = new URL(value, PARSE_BASE);
  if (url.origin !== PARSE_BASE || !isAdminPathname(url.pathname)) return null;

  return `${url.pathname}${url.search}`;
}
