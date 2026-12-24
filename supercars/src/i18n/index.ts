/* All the words of the site, by language. Server pages call messages(lang); browser components call useI18n(). */

import { DEFAULT_LANG, type Lang } from "./config";
import { common } from "./messages/common";
import { band, faq, gift, home, room } from "./messages/sell";
import { cars, product, studio } from "./messages/shop";
import { cart, chat, checkout, success, summary, timeline, track } from "./messages/order";
import { about, countries, how, legal, system } from "./messages/info";
import { validation } from "./messages/validation";

export const DICTIONARY = { common, home, room, band, gift, faq, cars, product, studio, cart, summary, checkout, success, timeline, track, chat, about, how, legal, system, countries, validation } as const;

export type Messages = { readonly [K in keyof typeof DICTIONARY]: (typeof DICTIONARY)[K]["en"] };

const build = (lang: Lang): Messages => Object.fromEntries(Object.entries(DICTIONARY).map(([key, value]) => [key, value[lang]])) as unknown as Messages;

const ALL: Record<Lang, Messages> = { ar: build("ar"), en: build("en") };

export const messages = (lang: Lang = DEFAULT_LANG): Messages => ALL[lang];

/** A schema's English complaint in the visitor's language. Unknown sentences come back unchanged. */
export function translateIssue(message: string, lang: Lang): string {
  if (lang === "en") return message;
  const id = (Object.keys(validation.en) as (keyof typeof validation.en)[]).find((key) => validation.en[key] === message);
  return id ? validation.ar[id] : message;
}
