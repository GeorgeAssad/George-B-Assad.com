/* Which questions are shown on which page. The questions and answers are in i18n/messages/sell. */

import type { FaqId } from "@/i18n/messages/sell";

export const HOME_FAQ: readonly FaqId[] = ["sizes", "ownCar", "howLong", "gift", "realStore"];
/** For a ready-made poster's page. */
export const POSTER_FAQ: readonly FaqId[] = ["material", "sizes", "howLong", "gift"];
export const OWN_CAR_FAQ: readonly FaqId[] = ["figures", "material", "howLong", "realStore"];
export const HOW_FAQ: readonly FaqId[] = ["material", "ownCar", "track", "gift", "realStore"];
