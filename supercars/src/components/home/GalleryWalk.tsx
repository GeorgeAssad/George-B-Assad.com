"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { POSTER_VIEWS, type PosterColour, type PosterView } from "@/domain/poster";
import { PosterViewImage } from "@/components/posters/PosterImage";
import { Button } from "@/components/ui/Button";

const STEPS: Record<PosterView, { title: string; body: string }> = {
  front: { title: "Straight on.", body: "Your car, its name, engine, power and top speed, with its country's flag." },
  side: { title: "Come closer.", body: "Printed on a 7 mm board with a solid edge. It stands off the wall like a piece, not a sheet of paper." },
  room: { title: "Now in your room.", body: "Dark or bright, it takes over the wall. Pick black or white to match yours." },
};

/**
 * The one scroll-linked scene: the picture stays in place and changes as you read on.
 * Scrolling itself is never touched.
 */
export function GalleryWalk({ slug, title, colour }: { readonly slug: string; readonly title: string; readonly colour: PosterColour }) {
  const [on, setOn] = useState<PosterView>("front");
  const steps = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = steps.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    // A step is "current" while it crosses a thin line: mid-screen beside the picture, lower down when
    // the picture is above the text (phones and tablets).
    const beside = window.matchMedia("(min-width: 1024px)").matches;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setOn((e.target as HTMLElement).dataset.view as PosterView);
      },
      { rootMargin: beside ? "-50% 0px -49% 0px" : "-72% 0px -27% 0px" },
    );
    for (const el of root.children) io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section aria-labelledby="walk-title" className="container-x section-t pb-6">
      <h2 id="walk-title" className="h-display h-section text-center lg:text-left">Walk up to it.</h2>
      <div className="walk mt-6">
        <div className="walk-stage">
          <div className="walk-frame">
            {POSTER_VIEWS.map((v) => (
              <div key={v} className="walk-shot" data-on={v === on ? "" : undefined} aria-hidden={v === on ? undefined : true}>
                <PosterViewImage slug={slug} colour={colour} view={v} alt={`${title} poster: ${STEPS[v].title.replace(/\.$/, "").toLowerCase()}`} sizes="(min-width:1024px) 640px, 92vw" />
              </div>
            ))}
          </div>
        </div>
        <div ref={steps}>
          {POSTER_VIEWS.map((v) => (
            <div key={v} data-view={v} data-on={v === on ? "" : undefined} className="walk-step">
              <div className="text-center lg:text-left">
                <h3 className="h-display text-[1.75rem] sm:text-[2.25rem]">{STEPS[v].title}</h3>
                <p className="lead mx-auto mt-3 max-w-[34ch] lg:mx-0">{STEPS[v].body}</p>
                {v === "room" && (
                  <div className="mt-6">
                    <Button href={`/cars/${slug}`} variant="secondary">See the {title}</Button>
                    <p className="mt-3 text-[0.8125rem] text-subtle">
                      <Link href={`/cars/${slug}?color=white`} prefetch={false} className="underline underline-offset-4">Or see it in white</Link>
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
