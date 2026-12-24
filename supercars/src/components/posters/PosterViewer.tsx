"use client";

import { useEffect, useRef, useState } from "react";
import { POSTER_VIEWS, type PosterColour, type PosterView } from "@/domain/poster";
import { Dialog } from "@/components/ui/Dialog";
import { IconArrow, IconArrowLeft, IconClose } from "@/components/ui/icons";
import { useI18n } from "@/i18n/use-i18n";
import { PosterViewImage } from "./PosterImage";

const roundButton = "flex size-11 flex-none items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20";

/** The pictures, full screen. Tap one to zoom in and drag around; arrows, arrow keys or a swipe move between them. */
export function PosterViewer({ open, onClose, slug, title, colour, view, onView }: {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly slug: string;
  readonly title: string;
  readonly colour: PosterColour;
  readonly view: PosterView;
  readonly onView: (v: PosterView) => void;
}) {
  const startX = useRef<number | null>(null);
  const { lang, m } = useI18n();
  const t = m.product;
  // In Arabic "next" is to the left, for the arrow keys and for a swipe.
  const forward = lang === "ar" ? -1 : 1;
  // Where the visitor tapped (0–1), while zoomed in.
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = frame.current;
    if (!el || !zoom) return;
    el.scrollLeft = zoom.x * el.scrollWidth - el.clientWidth / 2;
    el.scrollTop = zoom.y * el.scrollHeight - el.clientHeight / 2;
  }, [zoom]);
  const step = (by: number) => {
    setZoom(null);
    onView(POSTER_VIEWS[(POSTER_VIEWS.indexOf(view) + by + POSTER_VIEWS.length) % POSTER_VIEWS.length]!);
  };
  const close = () => {
    setZoom(null);
    onClose();
  };

  return (
    <Dialog open={open} onClose={close} label={t.viewerLabel(title, m.common.colour[colour])} className="dialog-viewer">
      <div
        className="flex flex-col gap-3 p-3"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(forward);
          if (e.key === "ArrowLeft") step(-forward);
        }}
        onTouchStart={(e) => (startX.current = zoom ? null : (e.touches[0]?.clientX ?? null))}
        onTouchEnd={(e) => {
          const end = e.changedTouches[0]?.clientX;
          if (startX.current !== null && end !== undefined && Math.abs(end - startX.current) > 45) step(end < startX.current ? forward : -forward);
          startX.current = null;
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 truncate ps-1 text-[0.9375rem] font-medium text-white" aria-live="polite">{title} · {m.common.view[view]}</p>
          <button type="button" onClick={close} className={roundButton} aria-label={t.closeViewer}><IconClose size={20} /></button>
        </div>
        <div ref={frame} dir="ltr" className="no-scrollbar mx-auto aspect-square w-[min(100%,calc(92dvh-9.5rem))] overflow-auto rounded-[var(--lg-radius)]">
          <button
            type="button"
            aria-label={zoom ? t.zoomOut : t.zoomIn}
            onClick={(e) => {
              const box = e.currentTarget.getBoundingClientRect();
              // A keyboard "click" has no position: zoom to the middle.
              const at = e.detail === 0 ? { x: 0.5, y: 0.5 } : { x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height };
              setZoom(zoom ? null : at);
            }}
            className={`block border-0 bg-transparent p-0 ${zoom ? "w-[250%] cursor-zoom-out" : "w-full cursor-zoom-in"}`}
          >
            <PosterViewImage key={`${colour}-${view}`} slug={slug} colour={colour} view={view} alt={t.viewerAlt(title, m.common.colour[colour], m.common.view[view])} sizes={zoom ? "1600px" : "min(100vw, 1600px)"} priority />
          </button>
        </div>
        <div className="flex items-center justify-center gap-4">
          <button type="button" onClick={() => step(-1)} className={roundButton} aria-label={t.previousPicture}><IconArrowLeft size={20} /></button>
          <span dir="ltr" className="text-[0.875rem] tabular-nums text-white/80">{POSTER_VIEWS.indexOf(view) + 1} / {POSTER_VIEWS.length}</span>
          <button type="button" onClick={() => step(1)} className={roundButton} aria-label={t.nextPicture}><IconArrow size={20} /></button>
        </div>
      </div>
    </Dialog>
  );
}
