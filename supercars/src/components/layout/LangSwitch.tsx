"use client";

import { LANG_COOKIE } from "@/i18n/config";
import { useI18n } from "@/i18n/use-i18n";

/** Arabic ⇄ English. The choice is kept in a cookie and the page is loaded again in that language. */
export function LangSwitch({ className = "" }: { readonly className?: string }) {
  const { lang, m } = useI18n();
  const other = m.common.switchTo;
  const change = () => {
    document.cookie = `${LANG_COOKIE}=${lang === "ar" ? "en" : "ar"}; path=/; max-age=31536000; samesite=lax`;
    window.location.reload();
  };
  return (
    <button type="button" onClick={change} className={`lg-icon-button text-[0.8125rem] font-semibold ${className}`} aria-label={other.name}>
      <span lang={other.lang} aria-hidden="true">{other.label}</span>
    </button>
  );
}
