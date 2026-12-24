export interface NavLink<Id extends string = string> { readonly id: Id; readonly href: string }

/**
 * The only site navigation. It lives in the header (and the phone menu, which is the same list) and nowhere else,
 * so no destination is ever offered twice on one screen. The words for each id are in i18n/messages/common.
 */
export const primaryNav: readonly NavLink<"cars" | "ownCar" | "how" | "about" | "track">[] = [
  { id: "cars", href: "/cars" },
  { id: "ownCar", href: "/your-car" },
  { id: "how", href: "/how-it-works" },
  { id: "about", href: "/about" },
  { id: "track", href: "/track" },
];

/** One-line footer: legal and policy pages only. */
export const footerLinks: readonly NavLink<"shipping" | "privacy" | "terms" | "legal">[] = [
  { id: "shipping", href: "/shipping" },
  { id: "privacy", href: "/privacy" },
  { id: "terms", href: "/terms" },
  { id: "legal", href: "/legal" },
];
