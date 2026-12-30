import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { auth } from "./auth";
import { routing } from "./i18n/routing";
import { isStaffRole } from "./lib/admin-access";
import {
  ADMIN_LOGIN_PATH,
  isAdminPathname,
  splitLocalePrefix,
} from "./lib/admin-return-path";

const intlProxy = createMiddleware(routing);

// Optimistic check only: every admin page also checks the session itself.
const adminProxy = auth((request) => {
  const response = intlProxy(request);
  const isLocaleRedirect = response.headers.has("location");
  if (isLocaleRedirect || isStaffRole(request.auth?.user.role)) return response;

  const { prefix, pathname } = splitLocalePrefix(request.nextUrl.pathname, routing.locales);
  const signInUrl = new URL(`${prefix}${ADMIN_LOGIN_PATH}`, request.url);
  signInUrl.searchParams.set("callbackUrl", `${pathname}${request.nextUrl.search}`);
  return NextResponse.redirect(signInUrl);
});

export default function proxy(request: NextRequest) {
  const { pathname } = splitLocalePrefix(request.nextUrl.pathname, routing.locales);
  return isAdminPathname(pathname) ? adminProxy(request, { params: Promise.resolve({}) }) : intlProxy(request);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
