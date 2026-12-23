/** Routes that render their own sticky bottom action bar. */
const STICKY_PREFIXES = ["/checkout"];

export function hasStickyBar(pathname: string): boolean {
  return STICKY_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/**
 * Every page offers exactly one visible generic "Choose your car" button. On Home it is the page's own primary
 * action, and the header's button only appears once that one has scrolled out of view ("after-hero"); on the
 * information pages it sits in the navigation bar ("always"). It steps aside where the visitor is already choosing
 * or buying: the car pages, the own-car page, checkout and the confirmation ("never").
 */
export type HeaderCreateMode = "always" | "after-hero" | "never";

export function headerCreateMode(pathname: string): HeaderCreateMode {
  if (pathname === "/") return "after-hero";
  const busy = hasStickyBar(pathname) || pathname.startsWith("/order/") || pathname === "/your-car" || pathname === "/cars" || pathname.startsWith("/cars/");
  return busy ? "never" : "always";
}

/** True where the header shows its button from the start. */
export function showsHeaderCreate(pathname: string): boolean {
  return headerCreateMode(pathname) === "always";
}
