"use client";

import { useState } from "react";
import type { PosterSize, SizeId } from "@/domain/catalog";
import type { PosterColour } from "@/domain/poster";
import { dirOf, ltr } from "@/i18n/config";
import { sizeText } from "@/i18n/format";
import { useI18n } from "@/i18n/use-i18n";
import { PosterFaceImage } from "./PosterImage";
import { ColourSwitch } from "./ColourSwitch";

/* THE ROOM PHOTO, in centimetres. The picture (scripts/process-room.mjs) shows 400 × 225 cm of wall, which makes its
 * sofa 219 cm wide. Everything placed on it is given in centimetres, so sizes are always true to each other. */
const ROOM = { width: 400, height: 225, middle: 200, hangAt: 128, gap: 12 } as const;
/** ISO 7810 ID-1: every bank card in the world. */
const CARD = { width: 8.56, height: 5.4, gap: 5 } as const;

const pct = (n: number, of: number) => `${(n / of) * 100}%`;

/** Where to stand: how many cm of wall fill the picture, and what is in its middle. `narrow` is a square phone view. */
function camera(shown: readonly PosterSize[], total: number) {
  const tallest = Math.max(...shown.map((s) => s.heightCm));
  if (shown.length === 1) {
    const cy = ROOM.hangAt - tallest / 2 + 3;
    return { wide: (tallest + 26) * (16 / 9), narrow: tallest + 30, cy, cyNarrow: cy, cx: ROOM.middle + (CARD.width + CARD.gap) / 2 };
  }
  return { wide: Math.max(235, total + 80), narrow: Math.max(150, total + 22), cy: 112, cyNarrow: 108, cx: ROOM.middle };
}

/** The posters hung above the sofa at their real size. One alone is seen from close by, next to a bank card. */
function Room({ slug, colour, shown }: { readonly slug: string; readonly colour: PosterColour; readonly shown: readonly PosterSize[] }) {
  const total = shown.reduce((sum, s) => sum + s.widthCm, 0) + ROOM.gap * (shown.length - 1);
  const placed = shown.map((size, i) => ({
    size,
    left: ROOM.middle - total / 2 + shown.slice(0, i).reduce((x, s) => x + s.widthCm + ROOM.gap, 0),
  }));
  const view = camera(shown, total);
  const alone = shown.length === 1 ? placed[0]! : null;
  const card = alone ? { left: alone.left + alone.size.widthCm + CARD.gap, top: ROOM.hangAt - CARD.height } : null;
  const { lang, m } = useI18n();
  const names = shown.map((s) => sizeText(s.label, lang)).join(lang === "ar" ? "، " : ", ");
  const label = (key: string, text: string, x: number, y: number) => (
    <span key={key} dir={dirOf(lang)} className="room-label" style={{ ["--x" as string]: x, ["--y" as string]: y }}>{text}</span>
  );

  return (
    <div
      className="room"
      role="img"
      aria-label={alone ? m.room.oneLabel(names) : m.room.manyLabel(names)}
      style={{ ["--wide" as string]: view.wide, ["--narrow" as string]: view.narrow, ["--cx" as string]: view.cx, ["--cy-wide" as string]: view.cy, ["--cy-narrow" as string]: view.cyNarrow }}
    >
      <div className="room-scene" aria-hidden="true">
        <picture>
          <source type="image/avif" srcSet="/room/living-room-800.avif 800w, /room/living-room-1600.avif 1600w, /room/living-room-2800.avif 2800w" sizes="(min-width:640px) 1900px, 220vw" />
          <img src="/room/living-room-1600.webp" alt="" width={1600} height={900} loading="lazy" decoding="async" className="room-photo" />
        </picture>
        {placed.map(({ size, left }) => (
          <div key={size.id} className="room-poster" data-colour={colour} style={{ left: pct(left, ROOM.width), top: pct(ROOM.hangAt - size.heightCm, ROOM.height), width: pct(size.widthCm, ROOM.width), height: pct(size.heightCm, ROOM.height) }}>
            {/* The picture is the 40 × 60 print; a stretched copy fills the sides of a board that is wider than 2:3. */}
            <PosterFaceImage slug={slug} colour={colour} alt="" sizes="(min-width:640px) 420px, 50vw" className="object-fill" />
            <PosterFaceImage slug={slug} colour={colour} alt="" sizes="(min-width:640px) 420px, 50vw" className="object-contain" />
          </div>
        ))}
        {card && (
          <div key={alone!.size.id} className="bank-card" style={{ left: pct(card.left, ROOM.width), top: pct(card.top, ROOM.height), width: pct(CARD.width, ROOM.width), height: pct(CARD.height, ROOM.height) }}>
            <svg viewBox="0 0 856 540"><rect x="78" y="190" width="130" height="100" rx="18" fill="#e3c27a" /><path d="M78 240h130M143 190v100" stroke="#a8874a" strokeWidth="7" /><g fill="none" stroke="#fff" strokeWidth="15" strokeLinecap="round" opacity=".85"><path d="M262 208q28 32 0 64M296 188q46 52 0 104" /></g><rect x="78" y="400" width="330" height="26" rx="13" fill="#fff" opacity=".5" /><circle cx="700" cy="418" r="52" fill="#fff" opacity=".35" /><circle cx="752" cy="418" r="52" fill="#fff" opacity=".22" /></svg>
          </div>
        )}
      </div>
      <div className="room-labels" aria-hidden="true" key={names}>
        {placed.map(({ size, left }) => label(size.id, shown.length > 2 ? (lang === "ar" ? ltr(size.label.replace(" cm", "")) : size.label.replace(" cm", "")) : sizeText(size.label, lang), left + size.widthCm / 2, ROOM.hangAt))}
        {card && label("card", m.room.bankCard, card.left + CARD.width / 2, ROOM.hangAt)}
      </div>
    </div>
  );
}

/** The room with its size switches: any one, two, three or all four sizes next to each other. */
export function RoomCompare({ slug, colour, sizes, start }: { readonly slug: string; readonly colour: PosterColour; readonly sizes: readonly PosterSize[]; readonly start: readonly SizeId[] }) {
  const [on, setOn] = useState<readonly SizeId[]>(start);
  const shown = sizes.filter((s) => on.includes(s.id));
  const all = shown.length === sizes.length;
  const { lang, m } = useI18n();
  // The last one stays: an empty wall helps nobody.
  const toggle = (id: SizeId) => setOn(on.includes(id) ? (on.length > 1 ? on.filter((x) => x !== id) : on) : [...on, id]);
  const chip = (pressed: boolean) =>
    `tap inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-3 text-[0.875rem] font-medium tabular-nums transition-colors sm:px-4 ${pressed ? "bg-[var(--fg)] text-[var(--lg-bg)]" : "bg-fill text-muted hover:text-fg"}`;
  return (
    <div>
      <div role="group" aria-label={m.room.group} className="mb-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {sizes.map((s) => (
          <button key={s.id} type="button" aria-pressed={on.includes(s.id)} onClick={() => toggle(s.id)} className={chip(on.includes(s.id))}>{sizeText(s.label, lang)}</button>
        ))}
        <button type="button" onClick={() => setOn(all ? ["40x60"] : sizes.map((s) => s.id))} className="tap inline-flex min-h-11 items-center justify-center rounded-full px-4 text-[0.875rem] font-medium text-tint-ink underline-offset-4 hover:underline max-sm:col-span-2">
          {all ? m.room.onlyOne : m.room.all}
        </button>
      </div>
      <Room slug={slug} colour={colour} shown={shown} />
      <p className="mt-3 text-[0.8125rem] text-subtle">{shown.length === 1 ? m.room.oneNote : m.room.manyNote}</p>
    </div>
  );
}

/** Home: the room with its own black/white switch. */
export function RoomSection({ slug, title, sizes }: { readonly slug: string; readonly title: string; readonly sizes: readonly PosterSize[] }) {
  const [colour, setColour] = useState<PosterColour>("black");
  const { m } = useI18n();
  return (
    <section aria-labelledby="size-title" className="container-x section-t">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div>
          <h2 id="size-title" className="h-display h-section">{m.home.sizeTitle}</h2>
          <p className="lead mt-3 max-w-[40rem]">{m.home.sizeLead(title)}</p>
        </div>
        <ColourSwitch value={colour} onChange={setColour} />
      </div>
      <div className="mt-6"><RoomCompare slug={slug} colour={colour} sizes={sizes} start={sizes.map((s) => s.id)} /></div>
    </section>
  );
}
