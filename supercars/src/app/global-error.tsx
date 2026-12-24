"use client";

import { BrandLogo } from "@/components/ui/BrandLogo";
import { messages } from "@/i18n";
import { dirOf, LANG_COOKIE, toLang } from "@/i18n/config";

/* Last-resort boundary: it replaces the root layout, so it cannot rely on the app stylesheet.
 * The few rules it needs are inlined. */
const CSS = `
  :root { color-scheme: dark; }
  body { margin: 0; min-height: 100dvh; display: grid; place-items: center; padding: 2rem; text-align: center;
    background: #000; color: #f5f5f7;
    font: 400 17px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; }
  svg { width: 10rem; }
  h1 { margin: 0.5rem 0; font-size: clamp(2rem, 6vw, 3.25rem); font-weight: 650; line-height: 1.3; }
  p { margin: 0 auto; max-width: 26rem; color: #aeaeb2; }
  button { margin-top: 1.75rem; min-height: 50px; padding: 0 1.625rem; border: 0; border-radius: 999px; cursor: pointer;
    background: #e10600; color: #fff; font: 600 17px/1 inherit; font-family: inherit; }
  small { display: block; margin-top: 1.5rem; font-size: 13px; color: #aeaeb2; }
`;

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const saved = typeof document === "undefined" ? undefined : new RegExp(`(?:^|; )${LANG_COOKIE}=(\\w+)`).exec(document.cookie)?.[1];
  const lang = toLang(saved);
  const m = messages(lang);
  return (
    <html lang={lang} dir={dirOf(lang)}>
      <body>
        <style>{CSS}</style>
        <main>
          <BrandLogo label="SuperCars SY" />
          <h1>{m.system.errorTitle}</h1>
          <p>{m.system.fatalBody}</p>
          <button type="button" onClick={reset}>{m.common.tryAgain}</button>
          {error.digest && <small>{m.system.reference(error.digest)}</small>}
        </main>
      </body>
    </html>
  );
}
