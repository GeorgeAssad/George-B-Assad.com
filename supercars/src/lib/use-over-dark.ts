"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Is the dark gallery behind the floating navigation bar right now?
 * `pageKey` (the path) makes React look again after a client-side page change, when nothing has scrolled.
 */
export function useOverDark(pageKey: string): boolean {
  const subscribe = useCallback(
    (listener: () => void) => {
      window.addEventListener("scroll", listener, { passive: true });
      window.addEventListener("resize", listener);
      // The new page may render just after the path changes.
      const t = window.setTimeout(listener, pageKey ? 60 : 0);
      return () => {
        window.removeEventListener("scroll", listener);
        window.removeEventListener("resize", listener);
        window.clearTimeout(t);
      };
    },
    [pageKey],
  );
  return useSyncExternalStore(subscribe, () => (document.querySelector(".under-header")?.getBoundingClientRect().bottom ?? 0) > 56, () => false);
}
