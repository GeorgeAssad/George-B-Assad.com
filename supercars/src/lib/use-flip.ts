"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";

/**
 * When a filtered grid changes, cards that stay glide to their new place and new ones rise in.
 * Children are matched by `data-key`. Does nothing when motion is reduced.
 */
export function useFlip(list: RefObject<HTMLElement | null>, order: string): void {
  const places = useRef(new Map<string, { x: number; y: number }>());
  const first = useRef(true);
  useLayoutEffect(() => {
    const root = list.current;
    if (!root) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const next = new Map<string, { x: number; y: number }>();
    for (const el of root.children as HTMLCollectionOf<HTMLElement>) {
      const key = el.dataset.key;
      if (!key || !el.offsetParent) continue;
      const at = { x: el.offsetLeft, y: el.offsetTop };
      next.set(key, at);
      if (first.current || still || typeof el.animate !== "function") continue;
      const was = places.current.get(key);
      const timing = { duration: 450, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };
      if (!was) el.animate([{ opacity: 0, transform: "scale(0.92)" }, { opacity: 1, transform: "none" }], timing);
      else if (was.x !== at.x || was.y !== at.y) el.animate([{ transform: `translate(${was.x - at.x}px, ${was.y - at.y}px)` }, { transform: "none" }], timing);
    }
    places.current = next;
    first.current = false;
  }, [list, order]);
}
