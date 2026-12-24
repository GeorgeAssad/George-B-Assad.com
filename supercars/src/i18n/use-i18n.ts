"use client";

import { useParams, usePathname } from "next/navigation";
import { messages, type Messages } from ".";
import { appPath, toLang, type Lang } from "./config";

/** The language of the page being shown (it is part of the internal route, see config.ts). */
export function useLang(): Lang {
  return toLang(useParams()?.["lang"]);
}

export function useI18n(): { readonly lang: Lang; readonly m: Messages } {
  const lang = useLang();
  return { lang, m: messages(lang) };
}

/** The current address as the visitor sees it, without the internal language prefix. */
export function useAppPath(): string {
  return appPath(usePathname());
}
