"use client";

import { POSTER_COLOURS, type PosterColour } from "@/domain/poster";
import { useI18n } from "@/i18n/use-i18n";

/** Black or white background: a two-part switch. */
export function ColourSwitch({ value, onChange, className = "" }: { readonly value: PosterColour; readonly onChange: (c: PosterColour) => void; readonly className?: string }) {
  const { m } = useI18n();
  return (
    <div role="group" aria-label={m.common.colourGroup} className={`inline-flex gap-1 rounded-full bg-fill p-1 ${className}`}>
      {POSTER_COLOURS.map((c) => (
        <button
          key={c}
          type="button"
          aria-pressed={value === c}
          onClick={() => onChange(c)}
          className={`tap inline-flex min-h-9 flex-1 items-center justify-center gap-2 rounded-full px-4 text-[0.875rem] font-medium transition-colors ${value === c ? "bg-surface text-fg shadow-[var(--lg-lift-1)]" : "text-muted hover:text-fg"}`}
        >
          <span aria-hidden="true" className={`size-3.5 rounded-full shadow-[inset_0_0_0_1px_rgb(128_128_128/0.6)] ${c === "black" ? "bg-[#0d0d0f]" : "bg-white"}`} />
          {m.common.colour[c]}
        </button>
      ))}
    </div>
  );
}
