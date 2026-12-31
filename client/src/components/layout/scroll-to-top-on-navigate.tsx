"use client";

import * as React from "react";
import { usePathname } from "@/i18n/navigation";

/**
 * The storefront shell stays mounted between pages, so Next.js would keep the
 * old scroll offset. Start every new page at the top, but leave back/forward
 * (scroll restoration) and #hash links alone.
 */
export function ScrollToTopOnNavigate() {
  const pathname = usePathname();
  const previousPathname = React.useRef(pathname);
  const poppedPath = React.useRef<string | null>(null);

  React.useEffect(() => {
    const onPopState = () => {
      poppedPath.current = window.location.pathname;
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  React.useLayoutEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;

    const isHistoryMove = poppedPath.current === window.location.pathname;
    poppedPath.current = null;
    if (!isHistoryMove && !window.location.hash) {
      // "instant" overrides the CSS smooth scrolling.
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [pathname]);

  return null;
}
