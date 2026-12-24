import { messages } from "@/i18n";
import type { Lang } from "@/i18n/config";
import type { FaqId } from "@/i18n/messages/sell";

/** Short questions and answers as native disclosure widgets (keyboard and screen-reader friendly, no script). */
export function Faq({ lang, items, id = "faq-title", className = "" }: { lang: Lang; items: readonly FaqId[]; id?: string; className?: string }) {
  const t = messages(lang).faq;
  return (
    <section aria-labelledby={id} className={`container-x section-t grid gap-5 lg:grid-cols-[0.6fr_1.4fr] lg:gap-12 ${className}`}>
      <div>
        <h2 id={id} className="h-display h-section">{t.title}</h2>
        <p className="mt-3 max-w-[28ch] text-[0.9375rem] text-muted">{t.more}</p>
      </div>
      <div className="card divide-y-[0.5px] divide-line px-5 sm:px-6">
        {items.map((key) => {
          const { q, a } = t.items[key];
          return (
          <details key={key} className="group py-4">
            <summary className="flex min-h-7 cursor-pointer list-none items-center justify-between gap-4 rounded font-semibold [&::-webkit-details-marker]:hidden">
              {q}<span aria-hidden="true" className="text-xl font-normal text-subtle transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-2 max-w-2xl text-[0.9375rem] text-muted">{a}</p>
          </details>
          );
        })}
      </div>
    </section>
  );
}
