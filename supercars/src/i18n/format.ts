/* Dates and sizes in words. Written out by hand so the server and every browser say exactly the same thing
 * (their built-in Arabic data differs), with the month names used in Syria. */

import type { Money } from "@/domain/money";
import { formatMoney, formatPrice } from "@/lib/format";
import { ltr, type Lang } from "./config";

const AR_MONTHS = ["كانون الثاني", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين الأول", "تشرين الثاني", "كانون الأول"];
const AR_DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const EN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const EN_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** "Tue 25 Nov" / "الثلاثاء 25 تشرين الثاني" (UTC). */
export function dayName(date: Date, lang: Lang): string {
  const names = lang === "ar" ? { d: AR_DAYS, m: AR_MONTHS } : { d: EN_DAYS, m: EN_MONTHS };
  return `${names.d[date.getUTCDay()]} ${date.getUTCDate()} ${names.m[date.getUTCMonth()]}`;
}

/** "25 Nov 2026" / "25 تشرين الثاني 2026" (UTC). Text that is not a date comes back unchanged. */
export function dateText(iso: string, lang: Lang): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.getUTCDate()} ${(lang === "ar" ? AR_MONTHS : EN_MONTHS)[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export function dateRangeText(from: string, to: string, lang: Lang): string {
  return lang === "ar" ? `من ${dateText(from, lang)} لـ ${dateText(to, lang)}` : `${dateText(from, lang)} – ${dateText(to, lang)}`;
}

/** Money as shown on the page. In Arabic the "€" must stay on its usual side of the number. */
export const priceText = (value: Money, lang: Lang): string => (lang === "ar" ? ltr(formatPrice(value)) : formatPrice(value));
export const moneyText = (value: Money, lang: Lang): string => (lang === "ar" ? ltr(formatMoney(value)) : formatMoney(value));

/** The size as written on the page: "40 × 60 cm" / "40 × 60 سم". */
export function sizeText(label: string, lang: Lang): string {
  return lang === "ar" ? `${ltr(label.replace(/\s*cm$/, ""))} سم` : label;
}
