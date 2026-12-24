/* THE SITE'S TWO LANGUAGES. Arabic (Syrian, light) is what every new visitor sees; English is a choice.
 *
 * Every page is built twice, under /ar and /en. Visitors never see those prefixes: next.config rewrites
 * the normal address to one of them according to the language cookie. */

export type Lang = "ar" | "en";

export const LANGS: readonly Lang[] = ["ar", "en"];
export const DEFAULT_LANG: Lang = "ar";
export const LANG_COOKIE = "sc-lang";

export const isLang = (value: unknown): value is Lang => value === "ar" || value === "en";
export const toLang = (value: unknown): Lang => (isLang(value) ? value : DEFAULT_LANG);
export const dirOf = (lang: Lang): "rtl" | "ltr" => (lang === "ar" ? "rtl" : "ltr");

/** The address without the internal language prefix, the same during the server render and in the browser. */
export const appPath = (pathname: string): string => pathname.replace(/^\/(?:ar|en)(?=\/|$)/, "") || "/";

/** Keeps "20 × 30", "7–10" or "−€5" in their own left-to-right order inside an Arabic sentence. */
export const ltr = (text: string | number): string => `\u2066${text}\u2069`;
